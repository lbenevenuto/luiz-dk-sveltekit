import { createHash } from 'node:crypto';
import { dev } from '$app/env';
import { env } from 'cloudflare:workers';
import { lte, sql } from 'drizzle-orm';
import type { DrizzleClient } from '#lib/server/db/client.ts';
import { rateLimits } from '#lib/server/db/schemas/index.ts';
import { logger } from '#lib/server/logger.ts';
import { getErrorMessage } from '#lib/utils/validation.ts';

/**
 * Limit anonymous users to a number of requests per window, which starts at their first request.
 * Counted in the database because it can add and read in one step. With KV, simultaneous requests all read the old count.
 * @param identifier - What identifies the visitor, such as the IP address. Only a hash of it is stored.
 */
export async function checkAnonymousRateLimit(identifier: string, db: DrizzleClient): Promise<{ success: boolean }> {
	if (dev) return { success: true };

	const maxRequests = parseInt(env.RATE_LIMIT_MAX_REQUESTS || '10');
	const windowSeconds = parseInt(env.RATE_LIMIT_WINDOW_SECONDS || '3600');
	const now = Math.floor(Date.now() / 1000);
	const ipHash = createHash('sha256').update(`${env.SALT}:${identifier}`).digest('hex');

	try {
		await db.delete(rateLimits).where(lte(rateLimits.windowStart, now - windowSeconds));
		const [visitor] = await db
			.insert(rateLimits)
			.values({ ipHash, requests: 1, windowStart: now })
			.onConflictDoUpdate({ target: rateLimits.ipHash, set: { requests: sql`${rateLimits.requests} + 1` } })
			.returning({ requests: rateLimits.requests });

		return { success: !visitor || visitor.requests <= maxRequests };
	} catch (error) {
		logger.error('rate_limit.check_failed', {
			error: getErrorMessage(error)
		});
		// Fail open: allow the request if rate limiter fails
		return { success: true };
	}
}
