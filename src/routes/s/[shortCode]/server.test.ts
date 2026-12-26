import { describe, it, expect, vi, beforeEach } from 'vitest';
import { GET } from './+server';
import type { DrizzleClient } from '#lib/server/db/client.ts';

const { waitUntil } = vi.hoisted(() => ({ waitUntil: vi.fn() }));
vi.mock('cloudflare:workers', () => ({ waitUntil }));

vi.mock('#lib/server/logger.ts', () => ({
	logger: {
		info: vi.fn(),
		warn: vi.fn(),
		error: vi.fn()
	}
}));

vi.mock('#lib/server/db/queries/urls.ts', () => ({
	getUrlByShortCode: vi.fn(),
	deleteUrlById: vi.fn()
}));

vi.mock('#lib/adapters/factory.ts', () => ({
	getCacheAdapter: vi.fn(),
	getAnalyticsAdapter: vi.fn()
}));

import { logger } from '#lib/server/logger.ts';
import { deleteUrlById, getUrlByShortCode } from '#lib/server/db/queries/urls.ts';
import { getCacheAdapter, getAnalyticsAdapter } from '#lib/adapters/factory.ts';

describe('GET /s/[shortCode]', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(getCacheAdapter).mockResolvedValue({
			get: vi.fn().mockResolvedValue(null),
			set: vi.fn(),
			delete: vi.fn()
		});
		vi.mocked(getAnalyticsAdapter).mockReturnValue({ trackRedirect: vi.fn().mockResolvedValue(undefined) });
	});

	it('sanitizes logged redirect target by removing query and hash', async () => {
		vi.mocked(getUrlByShortCode).mockResolvedValue({
			id: 1,
			shortCode: 'abc',
			originalUrl: 'https://example.com/path?token=secret#frag',
			createdAt: new Date(),
			updatedAt: new Date(),
			expiresAt: null,
			userId: null
		});

		const event = {
			params: { shortCode: 'abc' },
			request: new Request('http://localhost/s/abc'),
			locals: { db: {} as DrizzleClient }
		} as Parameters<typeof GET>[0];

		await expect(GET(event)).rejects.toMatchObject({
			status: 302,
			location: 'https://example.com/path?token=secret#frag'
		});

		expect(logger.info).toHaveBeenCalledWith(
			'redirect.found',
			expect.objectContaining({
				shortCode: 'abc',
				target: 'https://example.com/path'
			})
		);
	});

	it('writes permanent links back to the cache after a DB hit', async () => {
		const refill = Promise.resolve();
		const mockCache = {
			get: vi.fn().mockResolvedValue(null),
			set: vi.fn().mockReturnValue(refill),
			delete: vi.fn()
		};
		vi.mocked(getCacheAdapter).mockResolvedValue(mockCache);
		vi.mocked(getUrlByShortCode).mockResolvedValue({
			id: 2,
			shortCode: 'perm',
			originalUrl: 'https://example.com',
			createdAt: new Date(),
			updatedAt: new Date(),
			expiresAt: null,
			userId: null
		});
		const event = {
			params: { shortCode: 'perm' },
			request: new Request('http://localhost/s/perm'),
			locals: { db: {} as DrizzleClient }
		} as unknown as Parameters<typeof GET>[0];

		await expect(GET(event)).rejects.toMatchObject({ status: 302 });

		expect(mockCache.set).toHaveBeenCalledWith('redirect:perm', 'https://example.com', 604800);
		// Analytics also calls waitUntil, so check the refill promise itself is the one kept alive.
		expect(waitUntil).toHaveBeenCalledWith(refill);
	});

	it('returns 410 Gone for an expired link and keeps the row, so later visits get it too', async () => {
		const mockCache = {
			get: vi.fn().mockResolvedValue(null),
			set: vi.fn(),
			delete: vi.fn()
		};
		vi.mocked(getCacheAdapter).mockResolvedValue(mockCache);
		vi.mocked(getUrlByShortCode).mockResolvedValue({
			id: 1,
			shortCode: 'abc',
			originalUrl: 'https://example.com/expired',
			createdAt: new Date(),
			updatedAt: new Date(),
			expiresAt: new Date(Date.now() - 10000), // 10 seconds ago
			userId: null
		});

		const event = {
			params: { shortCode: 'abc' },
			request: new Request('http://localhost/s/abc'),
			locals: { db: {} as DrizzleClient }
		} as Parameters<typeof GET>[0];

		const response = await GET(event);
		expect(response.status).toBe(410);
		expect(await response.text()).toBe('This link has expired.');

		expect(deleteUrlById).not.toHaveBeenCalled();
		expect(logger.warn).toHaveBeenCalledWith('redirect.expired', { shortCode: 'abc' });
	});

	it('redirects to fallback for a non-existent shortcode', async () => {
		vi.mocked(getUrlByShortCode).mockResolvedValue(undefined);

		const event = {
			params: { shortCode: 'nope' },
			request: new Request('http://localhost/s/nope'),
			locals: { db: {} as DrizzleClient }
		} as Parameters<typeof GET>[0];

		await expect(GET(event)).rejects.toMatchObject({
			status: 302,
			location: 'https://luiz.dk'
		});

		expect(logger.warn).toHaveBeenCalledWith('redirect.not_found', { shortCode: 'nope' });
	});

	it('calls analytics platform if configured', async () => {
		vi.mocked(getUrlByShortCode).mockResolvedValue({
			id: 1,
			shortCode: 'trackme',
			originalUrl: 'https://example.com/track',
			createdAt: new Date(),
			updatedAt: new Date(),
			expiresAt: null,
			userId: null
		});

		const mockTrackRedirect = vi.fn().mockResolvedValue(undefined);
		vi.mocked(getAnalyticsAdapter).mockReturnValue({ trackRedirect: mockTrackRedirect });

		const event = {
			params: { shortCode: 'trackme' },
			request: Object.assign(new Request('http://localhost/s/trackme'), { cf: { country: 'JP', colo: 'NRT' } }),
			locals: { db: {} as DrizzleClient }
		} as unknown as Parameters<typeof GET>[0];

		await expect(GET(event)).rejects.toMatchObject({
			status: 302,
			location: 'https://example.com/track'
		});

		expect(mockTrackRedirect).toHaveBeenCalledWith(
			'trackme',
			expect.objectContaining({ country: 'JP', ipHash: 'NRT' })
		);
		expect(waitUntil.mock.calls.flat()).toContain(mockTrackRedirect.mock.results[0].value);
	});

	it('serves from cache without querying DB for permanent URLs', async () => {
		const mockCache = {
			get: vi.fn().mockResolvedValue('https://example.com/cached'),
			set: vi.fn(),
			delete: vi.fn()
		};
		vi.mocked(getCacheAdapter).mockResolvedValue(mockCache);

		const event = {
			params: { shortCode: 'cached' },
			request: new Request('http://localhost/s/cached'),
			locals: { db: {} as DrizzleClient }
		} as Parameters<typeof GET>[0];

		await expect(GET(event)).rejects.toMatchObject({
			status: 302,
			location: 'https://example.com/cached'
		});

		expect(mockCache.get).toHaveBeenCalledWith('redirect:cached');
		expect(getUrlByShortCode).not.toHaveBeenCalled();
		expect(logger.info).toHaveBeenCalledWith('redirect.cache_hit', expect.objectContaining({ shortCode: 'cached' }));
	});
});
