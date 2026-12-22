import { beforeEach, describe, expect, it, vi } from 'vitest';

const { mockGetUser, mockFetchChartAnalytics } = vi.hoisted(() => ({
	mockGetUser: vi.fn(),
	mockFetchChartAnalytics: vi.fn()
}));

vi.mock('#lib/server/auth.ts', () => ({ requireAdmin: vi.fn() }));
vi.mock('#lib/server/clerk.ts', () => ({ getClerkClient: vi.fn(() => ({ users: { getUser: mockGetUser } })) }));
vi.mock('#lib/server/analytics.ts', () => ({ fetchChartAnalytics: mockFetchChartAnalytics }));
vi.mock('#lib/server/db/queries/urls.ts', () => ({ getUserUrls: vi.fn().mockResolvedValue([]) }));
vi.mock('#lib/server/logger.ts', () => ({ logger: { error: vi.fn() } }));

import { load } from './+page.server';

const runLoad = (search: string) =>
	load({
		url: new URL(`https://luiz.dk/admin/analytics${search}`),
		locals: { db: {} }
	} as unknown as Parameters<typeof load>[0]) as Promise<{ streamed: { charts: Promise<unknown> } }>;

describe('admin analytics load', () => {
	beforeEach(() => vi.clearAllMocks());

	it('returns an error instead of all-user analytics when the user filter fails', async () => {
		mockGetUser.mockRejectedValue(new Error('clerk down'));

		const result = await runLoad('?userId=user_1');

		expect(await result.streamed.charts).toEqual({ charts: undefined, error: expect.any(String) });
		expect(mockFetchChartAnalytics).not.toHaveBeenCalled();
	});

	it('keeps the client-side activity log on the selected user when the user filter fails', async () => {
		mockGetUser.mockRejectedValue(new Error('clerk down'));

		expect(await runLoad('?userId=user_1')).toMatchObject({ filterUser: { id: 'user_1' } });
	});
});
