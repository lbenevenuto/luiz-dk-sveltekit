import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { DrizzleClient } from '../client';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import { createSQLiteClient } from '../client';
import {
	getShortCodeOwners,
	getUserUrls,
	getUrlByShortCode,
	deleteUrlById,
	insertUrl,
	findExistingUrl,
	renewExpiredUrl,
	searchUrls
} from './urls';

function createChainableMock(resolvedValue?: unknown) {
	const chain = {
		select: vi.fn().mockReturnThis(),
		from: vi.fn().mockReturnThis(),
		where: vi.fn().mockResolvedValue(resolvedValue ?? []),
		limit: vi.fn().mockReturnThis(),
		offset: vi.fn().mockResolvedValue(resolvedValue ?? []),
		orderBy: vi.fn().mockReturnThis(),
		delete: vi.fn().mockReturnThis(),
		insert: vi.fn().mockReturnThis(),
		values: vi.fn().mockResolvedValue(resolvedValue ?? [])
	};
	return chain;
}

function createSearchMock(urls: unknown[] = [], count = 0) {
	let callCount = 0;
	const chain = {
		select: vi.fn().mockReturnThis(),
		from: vi.fn().mockReturnThis(),
		where: vi.fn().mockImplementation(function (this: typeof chain) {
			callCount++;
			if (callCount === 2) {
				// count query resolves directly from where
				return Promise.resolve([{ count }]);
			}
			return this;
		}),
		orderBy: vi.fn().mockReturnThis(),
		limit: vi.fn().mockReturnThis(),
		offset: vi.fn().mockResolvedValue(urls)
	};
	return chain;
}

describe('URL Queries DAL', () => {
	let mockChain: ReturnType<typeof createChainableMock>;
	let mockDb: DrizzleClient;

	beforeEach(() => {
		vi.resetAllMocks();
		mockChain = createChainableMock();
		mockDb = mockChain as unknown as DrizzleClient;
	});

	it('getUserUrls queries with user ID', async () => {
		mockChain.where.mockResolvedValueOnce([{ id: 1 }]);
		const result = await getUserUrls(mockDb, 'user123');

		expect(mockChain.select).toHaveBeenCalled();
		expect(mockChain.from).toHaveBeenCalled();
		expect(mockChain.where).toHaveBeenCalled();
		expect(result).toEqual([{ id: 1 }]);
		expect(Object.keys(mockChain.select.mock.calls[0][0])).toEqual(['shortCode']);
	});

	it('getUrlByShortCode returns first result', async () => {
		mockChain.where.mockResolvedValueOnce([{ id: 1, shortCode: 'abc' }]);
		const result = await getUrlByShortCode(mockDb, 'abc');

		expect(mockChain.select).toHaveBeenCalled();
		expect(mockChain.from).toHaveBeenCalled();
		expect(mockChain.where).toHaveBeenCalled();
		expect(result).toEqual({ id: 1, shortCode: 'abc' });
	});

	it('getUrlByShortCode returns undefined when not found', async () => {
		mockChain.where.mockResolvedValueOnce([]);
		const result = await getUrlByShortCode(mockDb, 'nope');

		expect(result).toBeUndefined();
	});

	it('deleteUrlById deletes by ID', async () => {
		mockChain.where.mockResolvedValueOnce(undefined);
		await deleteUrlById(mockDb, 1, 'test');

		expect(mockChain.delete).toHaveBeenCalled();
		expect(mockChain.where).toHaveBeenCalled();
	});

	it('insertUrl inserts values', async () => {
		const newUrl = { shortCode: 'test', originalUrl: 'https://test.com', userId: null, expiresAt: null };
		mockChain.values.mockResolvedValueOnce([{ id: 1, ...newUrl }]);

		const result = await insertUrl(mockDb, newUrl);

		expect(mockChain.insert).toHaveBeenCalled();
		expect(mockChain.values).toHaveBeenCalledWith(newUrl);
		expect(result).toEqual([{ id: 1, ...newUrl }]);
	});

	it.each([
		['user + permanent', { userId: 'user1', expiring: false }],
		['user + expiring', { userId: 'user1', expiring: true }],
		['global + permanent', { expiring: false }],
		['global + expiring', { expiring: true }]
	])('findExistingUrl queries for %s', async (_label, options) => {
		mockChain.where.mockResolvedValueOnce([{ id: 1 }]);
		const result = await findExistingUrl(mockDb, 'https://test.com', options);

		expect(mockChain.select).toHaveBeenCalled();
		expect(mockChain.where).toHaveBeenCalled();
		expect(result).toEqual({ id: 1 });
	});

	describe('searchUrls', () => {
		it('returns paginated results with defaults', async () => {
			const mockUrls = [{ id: 1, shortCode: 'abc' }];
			const searchMock = createSearchMock(mockUrls, 1);
			const db = searchMock as unknown as DrizzleClient;

			const result = await searchUrls(db, {});

			expect(result.urls).toEqual(mockUrls);
			expect(result.total).toBe(1);
			expect(result.page).toBe(1);
			expect(result.pageSize).toBe(10);
			expect(result.totalPages).toBe(1);
		});

		it('calculates totalPages correctly', async () => {
			const searchMock = createSearchMock([], 75);
			const db = searchMock as unknown as DrizzleClient;

			const result = await searchUrls(db, { page: 1 });

			expect(result.totalPages).toBe(8);
			expect(result.total).toBe(75);
		});

		it('passes query parameter for search', async () => {
			const searchMock = createSearchMock([], 0);
			const db = searchMock as unknown as DrizzleClient;

			await searchUrls(db, { query: 'test' });

			expect(searchMock.where).toHaveBeenCalled();
			expect(searchMock.select).toHaveBeenCalledTimes(2);
		});

		it('passes userId filter', async () => {
			const searchMock = createSearchMock([], 0);
			const db = searchMock as unknown as DrizzleClient;

			await searchUrls(db, { userId: 'user123' });

			expect(searchMock.where).toHaveBeenCalled();
		});

		it('passes null userId for anonymous filter', async () => {
			const searchMock = createSearchMock([], 0);
			const db = searchMock as unknown as DrizzleClient;

			await searchUrls(db, { userId: null });

			expect(searchMock.where).toHaveBeenCalled();
		});

		it('applies pagination offset correctly', async () => {
			const searchMock = createSearchMock([], 50);
			const db = searchMock as unknown as DrizzleClient;

			await searchUrls(db, { page: 2, pageSize: 10 });

			expect(searchMock.limit).toHaveBeenCalledWith(10);
			expect(searchMock.offset).toHaveBeenCalledWith(10);
		});

		it('returns empty results when no matches', async () => {
			const searchMock = createSearchMock([], 0);
			const db = searchMock as unknown as DrizzleClient;

			const result = await searchUrls(db, { query: 'nonexistent' });

			expect(result.urls).toEqual([]);
			expect(result.total).toBe(0);
			expect(result.totalPages).toBe(0);
		});
	});
});

describe('url queries against SQLite', () => {
	let db: DrizzleClient;

	beforeEach(async () => {
		db = await createSQLiteClient(':memory:');
		migrate(db as Parameters<typeof migrate>[0], { migrationsFolder: 'migrations' });
		const future = new Date(Date.now() + 86_400_000);
		for (const [shortCode, userId, expiresAt] of [
			['anon1', null, null],
			['mine1', 'u1', null],
			['mine2', 'u1', future],
			['other', 'u2', null],
			['exp3', 'u3', future]
		] as const) {
			await insertUrl(db, { shortCode, originalUrl: 'https://example.com', userId, expiresAt });
		}
	});

	it('findExistingUrl matches owner and expiry exactly', async () => {
		const find = (userId: string | undefined, expiring: boolean) =>
			findExistingUrl(db, 'https://example.com', { userId, expiring }).then((row) => row?.shortCode);

		expect(await find(undefined, false)).toBe('anon1');
		expect(await find('u1', false)).toBe('mine1');
		expect(await find('u1', true)).toBe('mine2');
		// Negative cases: first-match semantics would hide a missing owner or expiry predicate.
		expect(await find(undefined, true)).toBeUndefined();
		expect(await find('u3', false)).toBeUndefined();
	});

	it('searchUrls filters by owner and query, and paginates', async () => {
		expect((await searchUrls(db, { userId: null })).urls.map((u) => u.shortCode)).toEqual(['anon1']);
		const mine = await searchUrls(db, { userId: 'u1' });
		expect(mine.urls.map((u) => u.shortCode).sort()).toEqual(['mine1', 'mine2']);
		expect((await searchUrls(db, { userId: 'u1', query: 'other' })).total).toBe(0);

		const page = await searchUrls(db, { page: 2, pageSize: 3 });
		expect(page).toMatchObject({ total: 5, totalPages: 2 });
		expect(page.urls).toHaveLength(2);
	});

	it('searchUrls finds a pasted link of any length, ignoring case and treating wildcards as text', async () => {
		const originalUrl = 'https://example.com/Articles/how-to-shorten-links?utm_source=newsletter&utm_medium=email';
		await insertUrl(db, { shortCode: 'my_link', originalUrl, userId: null, expiresAt: null });
		await insertUrl(db, { shortCode: 'my-link', originalUrl: 'https://example.org', userId: null, expiresAt: null });
		const search = async (query: string) => (await searchUrls(db, { query })).urls.map((u) => u.shortCode);

		expect(await search(originalUrl)).toEqual(['my_link']);
		expect(await search('ARTICLES/HOW-TO')).toEqual(['my_link']);
		// LIKE fails above 50 bytes on D1, but only above 50,000 on the SQLite used here.
		expect(await search(originalUrl + 'x'.repeat(50_000))).toEqual([]);
		expect(await search('my_link')).toEqual(['my_link']);
	});

	it('deleteUrlById deletes nothing when the ID and short code belong to different links', async () => {
		const mine = await getUrlByShortCode(db, 'mine1');
		if (!mine) throw new Error('mine1 was not seeded');

		await deleteUrlById(db, mine.id, 'other');
		expect((await searchUrls(db, {})).total).toBe(5);

		await deleteUrlById(db, mine.id, 'mine1');
		expect(await getUrlByShortCode(db, 'mine1')).toBeUndefined();
		expect((await searchUrls(db, {})).total).toBe(4);
	});

	it('renewExpiredUrl replaces only an expired link of the same owner', async () => {
		const past = new Date(Date.now() - 86_400_000);
		for (const [shortCode, userId] of [
			['sale', 'u1'],
			['anonsale', null]
		] as const) {
			await insertUrl(db, { shortCode, originalUrl: 'https://example.com/old', userId, expiresAt: past });
		}
		const renew = (shortCode: string, userId: string) =>
			renewExpiredUrl(db, { shortCode, userId, originalUrl: 'https://example.com/new', expiresAt: null });

		expect(await renew('sale', 'u2')).toBe(false);
		expect(await renew('anonsale', 'u1')).toBe(false);
		expect(await renew('mine1', 'u1')).toBe(false);
		expect(await renew('mine2', 'u1')).toBe(false);
		expect((await getUrlByShortCode(db, 'sale'))?.originalUrl).toBe('https://example.com/old');

		expect(await renew('sale', 'u1')).toBe(true);
		expect(await getUrlByShortCode(db, 'sale')).toMatchObject({
			originalUrl: 'https://example.com/new',
			userId: 'u1',
			expiresAt: null
		});
		// Already renewed, so a second concurrent request must not overwrite it.
		expect(await renew('sale', 'u1')).toBe(false);
	});

	it('getShortCodeOwners maps each code to its owner, null for anonymous', async () => {
		const owners = await getShortCodeOwners(db, ['anon1', 'mine1', 'missing']);
		expect(owners).toEqual(
			new Map([
				['anon1', null],
				['mine1', 'u1']
			])
		);
		expect(await getShortCodeOwners(db, [])).toEqual(new Map());
	});
});
