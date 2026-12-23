import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';

const { env, app } = vi.hoisted(() => ({ env: {} as Record<string, unknown>, app: { dev: false } }));
vi.mock('cloudflare:workers', () => ({ env }));
vi.mock('$app/env', () => app);

import { createSQLiteClient, type DrizzleClient } from '#lib/server/db/client.ts';
import { rateLimits } from '#lib/server/db/schemas/index.ts';
import { checkAnonymousRateLimit } from './rate-limit';

describe('checkAnonymousRateLimit', () => {
	let db: DrizzleClient;

	beforeEach(async () => {
		vi.useFakeTimers({ now: new Date('2026-12-22T12:00:00Z') });
		app.dev = false;
		Object.assign(env, { SALT: 'salt', RATE_LIMIT_MAX_REQUESTS: '3', RATE_LIMIT_WINDOW_SECONDS: '60' });
		db = await createSQLiteClient(':memory:');
		migrate(db as Parameters<typeof migrate>[0], { migrationsFolder: 'migrations' });
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	async function countAllowed(ip: string, requests: number) {
		const results = await Promise.all(Array.from({ length: requests }, () => checkAnonymousRateLimit(ip, db)));
		return results.filter((result) => result.success).length;
	}

	it('never lets a burst of simultaneous requests pass the limit', async () => {
		expect(await countAllowed('203.0.113.7', 20)).toBe(3);
	});

	it('counts every visitor separately', async () => {
		await countAllowed('203.0.113.7', 3);
		expect(await countAllowed('203.0.113.8', 3)).toBe(3);
	});

	it('allows requests again when the window has passed', async () => {
		await countAllowed('203.0.113.7', 4);
		vi.advanceTimersByTime(59_000);
		expect(await countAllowed('203.0.113.7', 1)).toBe(0);
		vi.advanceTimersByTime(1_000);
		expect(await countAllowed('203.0.113.7', 4)).toBe(3);
	});

	it('stores no IP address and removes expired visitors', async () => {
		await countAllowed('203.0.113.7', 1);
		const [first] = await db.select().from(rateLimits);
		expect(JSON.stringify(first)).not.toContain('203.0.113.7');

		vi.advanceTimersByTime(60_000);
		await countAllowed('203.0.113.8', 1);
		const rows = await db.select().from(rateLimits);
		expect(rows).toHaveLength(1);
		expect(rows[0]?.ipHash).not.toBe(first?.ipHash);
	});

	it('uses 10 requests per minute when nothing is configured', async () => {
		delete env.RATE_LIMIT_MAX_REQUESTS;
		delete env.RATE_LIMIT_WINDOW_SECONDS;
		expect(await countAllowed('203.0.113.7', 12)).toBe(10);
		vi.advanceTimersByTime(59_000);
		expect(await countAllowed('203.0.113.7', 1)).toBe(0);
		vi.advanceTimersByTime(1_000);
		expect(await countAllowed('203.0.113.7', 1)).toBe(1);
	});

	it('allows the request when the database fails', async () => {
		const broken = await createSQLiteClient(':memory:');
		expect(await checkAnonymousRateLimit('203.0.113.7', broken)).toEqual({ success: true });
	});

	it('does not limit the dev server', async () => {
		app.dev = true;
		expect(await countAllowed('127.0.0.1', 20)).toBe(20);
	});
});
