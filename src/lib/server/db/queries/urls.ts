import { eq, and, inArray, isNull, isNotNull, lte, desc, sql } from 'drizzle-orm';
import { urls } from '../schemas';
import type { Url } from '../schemas';
import type { DrizzleClient } from '../client';

interface SearchUrlsParams {
	query?: string;
	userId?: string | null;
	page?: number;
	pageSize?: number;
}

interface SearchUrlsResult {
	urls: Url[];
	total: number;
	page: number;
	pageSize: number;
	totalPages: number;
}

export async function searchUrls(db: DrizzleClient, params: SearchUrlsParams): Promise<SearchUrlsResult> {
	const page = params.page ?? 1;
	const pageSize = params.pageSize ?? 10;
	const offset = (page - 1) * pageSize;

	const conditions = [];

	if (params.query) {
		// Not LIKE: D1 rejects patterns over 50 bytes, so searching for a pasted link would fail.
		const query = sql`lower(${params.query})`;
		conditions.push(sql`(instr(lower(${urls.shortCode}), ${query}) OR instr(lower(${urls.originalUrl}), ${query}))`);
	}

	if (params.userId === null) {
		conditions.push(isNull(urls.userId));
	} else if (params.userId) {
		conditions.push(eq(urls.userId, params.userId));
	}

	const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

	const [results, countResult] = await Promise.all([
		db.select().from(urls).where(whereClause).orderBy(desc(urls.createdAt)).limit(pageSize).offset(offset),
		db
			.select({ count: sql<number>`count(*)` })
			.from(urls)
			.where(whereClause)
	]);

	const total = countResult[0]?.count ?? 0;

	return {
		urls: results,
		total,
		page,
		pageSize,
		totalPages: Math.ceil(total / pageSize)
	};
}

// Callers only need the codes (to filter analytics), so don't pull whole rows.
export async function getUserUrls(db: DrizzleClient, userId: string): Promise<Pick<Url, 'shortCode'>[]> {
	return db.select({ shortCode: urls.shortCode }).from(urls).where(eq(urls.userId, userId));
}

/** Owner (Clerk user id, or null for anonymous) of each given short code. */
export async function getShortCodeOwners(db: DrizzleClient, shortCodes: string[]): Promise<Map<string, string | null>> {
	if (shortCodes.length === 0) return new Map();
	const rows = await db
		.select({ shortCode: urls.shortCode, userId: urls.userId })
		.from(urls)
		.where(inArray(urls.shortCode, shortCodes));
	return new Map(rows.map((row) => [row.shortCode, row.userId]));
}

export async function getUrlByShortCode(db: DrizzleClient, shortCode: string): Promise<Url | undefined> {
	const res = await db.select().from(urls).where(eq(urls.shortCode, shortCode));
	return res[0] ?? undefined;
}

// Both must match: the caller clears the cache by code, so a mismatched pair would leave the deleted link cached.
export async function deleteUrlById(db: DrizzleClient, id: number, shortCode: string) {
	return db.delete(urls).where(and(eq(urls.id, id), eq(urls.shortCode, shortCode)));
}

export async function insertUrl(
	db: DrizzleClient,
	values: { shortCode: string; originalUrl: string; userId: string | null; expiresAt: Date | null }
) {
	return db.insert(urls).values(values);
}

/**
 * Point an expired link at a new target, keeping its code reserved for the same owner.
 * One conditional update: freeing the code first would let another user claim it and its click analytics.
 */
export async function renewExpiredUrl(
	db: DrizzleClient,
	values: { shortCode: string; originalUrl: string; userId: string; expiresAt: Date | null }
): Promise<boolean> {
	const now = new Date();
	const renewed = await db
		.update(urls)
		.set({ originalUrl: values.originalUrl, expiresAt: values.expiresAt, createdAt: now, updatedAt: now })
		.where(and(eq(urls.shortCode, values.shortCode), eq(urls.userId, values.userId), lte(urls.expiresAt, now)))
		.returning({ id: urls.id });
	return renewed.length > 0;
}

export async function findExistingUrl(
	db: DrizzleClient,
	originalUrl: string,
	options: { userId?: string; expiring: boolean }
): Promise<Url | undefined> {
	const res = await db
		.select()
		.from(urls)
		.where(
			and(
				eq(urls.originalUrl, originalUrl),
				options.expiring ? isNotNull(urls.expiresAt) : isNull(urls.expiresAt),
				options.userId ? eq(urls.userId, options.userId) : isNull(urls.userId)
			)
		);
	return res[0] ?? undefined;
}
