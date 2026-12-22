/**
 * Adapter Factory
 * Creates appropriate adapters based on environment
 */

import { env } from 'cloudflare:workers';
import { max } from 'drizzle-orm';
import { createD1Client, createSQLiteClient, type DrizzleClient } from '#lib/server/db/client.ts';
import { urls } from '#lib/server/db/schemas/index.ts';
import { DurableObjectIdGenerator, SqliteIdGenerator, type IdGeneratorAdapter } from './id-generator';
import { InMemoryCacheAdapter, type CacheAdapter, KVAdapter } from './cache';
import { type AnalyticsAdapter, CloudflareAnalyticsAdapter, ConsoleAnalyticsAdapter } from './analytics';
import { dev } from '$app/env';

let devCacheAdapter: CacheAdapter | null = null;
let devDatabaseAdapterPromise: ReturnType<typeof createSQLiteClient> | null = null;

/**
 * Get ID generator adapter
 */
export async function getIdGeneratorAdapter(db: DrizzleClient): Promise<IdGeneratorAdapter> {
	if (dev) {
		return new SqliteIdGenerator(async () => {
			const [row] = await db.select({ maxId: max(urls.id) }).from(urls);
			return row?.maxId ?? null;
		});
	}

	// Production: Use Durable Object
	const id = env.GLOBAL_COUNTER_DO.idFromName('global_counter');
	const stub = env.GLOBAL_COUNTER_DO.get(id);
	return new DurableObjectIdGenerator(stub);
}

/**
 * Get database adapter with Drizzle ORM
 */
export async function getDatabaseAdapter() {
	if (dev) {
		if (!devDatabaseAdapterPromise) {
			devDatabaseAdapterPromise = createSQLiteClient('./data/local.db');
		}

		return devDatabaseAdapterPromise;
	}

	// Production: Use D1 with Drizzle
	return createD1Client(env.DB);
}

/**
 * Get cache adapter
 */
export async function getCacheAdapter(): Promise<CacheAdapter | null> {
	if (dev) {
		devCacheAdapter ??= new InMemoryCacheAdapter();
		return devCacheAdapter;
	}

	return new KVAdapter(env.CACHE);
}

/**
 * Get analytics adapter
 */
export function getAnalyticsAdapter(): AnalyticsAdapter {
	if (dev) {
		// Local: Use console
		return new ConsoleAnalyticsAdapter();
	}

	// Production: Use Cloudflare Analytics Engine
	if (env.ANALYTICS) {
		return new CloudflareAnalyticsAdapter(env.ANALYTICS);
	}

	// Fallback if analytics binding is missing
	return new ConsoleAnalyticsAdapter();
}
