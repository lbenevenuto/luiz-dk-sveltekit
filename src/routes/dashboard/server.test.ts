import { beforeEach, describe, expect, it, vi } from 'vitest';

const { mockGetUserUrls, mockFetchChartAnalytics } = vi.hoisted(() => ({
	mockGetUserUrls: vi.fn(),
	mockFetchChartAnalytics: vi.fn()
}));

vi.mock('#lib/server/analytics.ts', () => ({ fetchChartAnalytics: mockFetchChartAnalytics }));
vi.mock('#lib/server/db/queries/urls.ts', () => ({ getUserUrls: mockGetUserUrls }));
vi.mock('#lib/server/logger.ts', () => ({ logger: { error: vi.fn() } }));

import { load } from './+page.server';

const runLoad = (userId: string | null, path = '/dashboard') =>
	load({
		url: new URL(path, 'https://luiz.dk'),
		locals: { db: {}, auth: { userId } }
	} as unknown as Parameters<typeof load>[0]) as Promise<{ streamed: { charts: Promise<unknown> } }>;

describe('dashboard load', () => {
	beforeEach(() => vi.clearAllMocks());

	it('redirects anonymous visitors to login and back', async () => {
		await expect(runLoad(null, '/dashboard?days=30')).rejects.toMatchObject({
			status: 302,
			location: '/login?redirect_url=%2Fdashboard%3Fdays%3D30'
		});
	});

	it('scopes analytics to the signed-in user', async () => {
		mockGetUserUrls.mockResolvedValue([{ shortCode: 'abc' }]);
		await runLoad('user_1');
		expect(mockFetchChartAnalytics).toHaveBeenCalledWith(expect.objectContaining({ shortCodes: ['abc'] }));
	});

	it('pins the client-side activity log to the signed-in user', async () => {
		mockGetUserUrls.mockResolvedValue([]);
		expect(await runLoad('user_1')).toMatchObject({ filterUser: { id: 'user_1' } });
	});

	it('returns an error when the user links cannot be loaded', async () => {
		mockGetUserUrls.mockRejectedValue(new Error('d1 down'));
		const result = await runLoad('user_1');
		expect(await result.streamed.charts).toEqual({ charts: undefined, error: expect.any(String) });
	});
});
