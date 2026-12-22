import { describe, expect, it, vi } from 'vitest';

const { env } = vi.hoisted(() => ({
	env: {
		CACHE: {},
		DB: {},
		ANALYTICS: { writeDataPoint: vi.fn() } as unknown,
		GLOBAL_COUNTER_DO: { idFromName: vi.fn(() => 'id'), get: vi.fn(() => ({ nextValue: vi.fn() })) }
	}
}));
vi.mock('cloudflare:workers', () => ({ env }));
vi.mock('$app/env', () => ({ dev: false }));
vi.mock('#lib/server/db/client.ts', () => ({
	createD1Client: vi.fn(async () => 'd1-client'),
	createSQLiteClient: vi.fn()
}));

import { getAnalyticsAdapter, getCacheAdapter, getDatabaseAdapter, getIdGeneratorAdapter } from './factory';
import { KVAdapter } from './cache';
import { CloudflareAnalyticsAdapter, ConsoleAnalyticsAdapter } from './analytics';
import { DurableObjectIdGenerator } from './id-generator';
import type { DrizzleClient } from '#lib/server/db/client.ts';

describe('adapter factory (production)', () => {
	it('returns the Cloudflare-backed adapters', async () => {
		expect(await getCacheAdapter()).toBeInstanceOf(KVAdapter);
		expect(await getDatabaseAdapter()).toBe('d1-client');
		expect(await getIdGeneratorAdapter({} as DrizzleClient)).toBeInstanceOf(DurableObjectIdGenerator);
		expect(getAnalyticsAdapter()).toBeInstanceOf(CloudflareAnalyticsAdapter);
	});

	it('falls back to console analytics when the binding is missing', () => {
		env.ANALYTICS = undefined;
		expect(getAnalyticsAdapter()).toBeInstanceOf(ConsoleAnalyticsAdapter);
	});
});
