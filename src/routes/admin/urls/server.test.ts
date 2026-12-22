import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'svelte/server';

const { mockSearchUrls, mockGetOwners, mockDeleteUrlById, mockCacheDelete } = vi.hoisted(() => ({
	mockSearchUrls: vi.fn(),
	mockGetOwners: vi.fn(),
	mockDeleteUrlById: vi.fn(),
	mockCacheDelete: vi.fn()
}));

vi.mock('$lib/server/db/queries/urls', () => ({ searchUrls: mockSearchUrls, deleteUrlById: mockDeleteUrlById }));
vi.mock('$lib/server/clerk', () => ({ getOwners: mockGetOwners }));
vi.mock('$lib/adapters/factory', () => ({ getCacheAdapter: async () => ({ delete: mockCacheDelete }) }));
vi.mock('$lib/server/logger', () => ({ logger: { info: vi.fn(), error: vi.fn() } }));

import { actions, load } from './+page.server';
import AdminUrls from './+page.svelte';

const runLoad = (search: string, role: 'admin' | 'user' = 'admin', platform?: unknown) =>
	load({
		platform,
		url: new URL(`https://luiz.dk/admin/urls${search}`),
		locals: { db: {}, auth: { userId: 'u1', role } }
	} as unknown as Parameters<typeof load>[0]);

describe('admin urls load', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		mockSearchUrls.mockResolvedValue({ urls: [], total: 0, page: 1, pageSize: 10, totalPages: 0 });
	});

	it('rejects non-admins', async () => {
		await expect(runLoad('', 'user')).rejects.toMatchObject({ status: 403 });
	});

	it('maps search params onto the query', async () => {
		await runLoad('?q=foo&anonymous=true&page=2&pageSize=50');
		expect(mockSearchUrls).toHaveBeenCalledWith({}, { query: 'foo', userId: null, page: 2, pageSize: 50 });
	});

	it('falls back to defaults for a page size outside the allowed set', async () => {
		await runLoad('?pageSize=7');
		expect(mockSearchUrls).toHaveBeenCalledWith({}, expect.objectContaining({ page: 1, pageSize: 10 }));
	});

	it('resolves the distinct owners on the page plus the filtered user', async () => {
		mockSearchUrls.mockResolvedValue({ urls: [{ userId: 'u_a' }, { userId: 'u_a' }, { userId: null }] });
		mockGetOwners.mockResolvedValue({ u_a: { name: 'Luiz B' } });

		const result = (await runLoad('?userId=u_f', 'admin', { env: {} })) as { owners: unknown };

		expect(mockGetOwners).toHaveBeenCalledWith({ env: {} }, ['u_a', 'u_f']);
		expect(result.owners).toEqual({ u_a: { name: 'Luiz B' } });
	});
});

describe('admin urls delete action', () => {
	const waitUntil = vi.fn();
	const runDelete = (body: Record<string, string>, role: 'admin' | 'user' = 'admin') =>
		actions.delete({
			request: new Request('https://luiz.dk/admin/urls?/delete', { method: 'POST', body: new URLSearchParams(body) }),
			platform: { env: {}, ctx: { waitUntil } },
			locals: { db: {}, auth: { userId: 'u1', role } }
		} as unknown as Parameters<typeof actions.delete>[0]);

	beforeEach(() => {
		vi.resetAllMocks();
		vi.useFakeTimers();
	});

	afterEach(() => vi.useRealTimers());

	it('rejects non-admins before deleting anything', async () => {
		await expect(runDelete({ id: '5', shortCode: 'phish' }, 'user')).rejects.toMatchObject({ status: 403 });
		expect(mockDeleteUrlById).not.toHaveBeenCalled();
		expect(mockCacheDelete).not.toHaveBeenCalled();
	});

	it.each([
		{ id: '', shortCode: 'phish' },
		{ id: '5', shortCode: 'not a code' }
	])('rejects an invalid request: %o', async (body) => {
		await expect(runDelete(body)).resolves.toMatchObject({ status: 400 });
		expect(mockDeleteUrlById).not.toHaveBeenCalled();
	});

	it('deletes the row first, then the cached redirect', async () => {
		await expect(runDelete({ id: '5', shortCode: 'phish' })).resolves.toEqual({ success: true });

		expect(mockDeleteUrlById).toHaveBeenCalledWith({}, 5, 'phish');
		expect(mockCacheDelete).toHaveBeenCalledWith('redirect:phish');
		expect(mockDeleteUrlById.mock.invocationCallOrder[0]).toBeLessThan(mockCacheDelete.mock.invocationCallOrder[0]);
	});

	it('clears the cache again later, in case a visit in progress wrote the redirect back', async () => {
		await runDelete({ id: '5', shortCode: 'phish' });
		expect(mockCacheDelete).toHaveBeenCalledTimes(1);

		mockCacheDelete.mockRejectedValueOnce(new Error('kv down'));
		await vi.advanceTimersByTimeAsync(5000);

		expect(mockCacheDelete.mock.calls).toEqual([['redirect:phish'], ['redirect:phish']]);
		// A rejection here would surface as an unhandled error in the Worker.
		await expect(waitUntil.mock.calls[0][0]).resolves.toBeUndefined();
	});

	it('keeps the cache untouched when the database delete fails', async () => {
		mockDeleteUrlById.mockRejectedValue(new Error('d1 down'));

		await expect(runDelete({ id: '5', shortCode: 'phish' })).resolves.toMatchObject({
			status: 500,
			data: { error: 'Failed to delete /s/phish.' }
		});
		expect(mockCacheDelete).not.toHaveBeenCalled();
	});

	it('says the link is still cached when only the cache delete fails', async () => {
		mockCacheDelete.mockRejectedValue(new Error('kv down'));

		await expect(runDelete({ id: '5', shortCode: 'phish' })).resolves.toMatchObject({
			status: 500,
			data: { error: expect.stringContaining('may still redirect'), retry: { id: 5, shortCode: 'phish' } }
		});
	});

	it('offers a retry in the error itself, since the deleted row is no longer listed', () => {
		const { body } = render(AdminUrls, {
			props: {
				params: {},
				data: {
					urls: [],
					total: 0,
					page: 1,
					pageSize: 10,
					totalPages: 0,
					owners: {},
					q: '',
					userIdFilter: '',
					anonymous: false,
					clerkPublishableKey: '',
					clerkFrontendApi: ''
				},
				form: { error: '/s/phish may still redirect.', retry: { id: 5, shortCode: 'phish' } }
			}
		});

		expect(body).toMatch(/role="alert"[\s\S]*action="\?\/delete"[\s\S]*Retry/);
		expect(body).toContain('name="id" value="5"');
		expect(body).toContain('name="shortCode" value="phish"');
	});

	it('renders a two-step delete per link and shows action errors', () => {
		const { body } = render(AdminUrls, {
			props: {
				params: {},
				data: {
					urls: [
						{
							id: 5,
							shortCode: 'phish',
							originalUrl: 'https://example.com',
							createdAt: new Date(),
							updatedAt: new Date(),
							expiresAt: null,
							userId: null
						}
					],
					total: 1,
					page: 1,
					pageSize: 10,
					totalPages: 1,
					owners: {},
					q: '',
					userIdFilter: '',
					anonymous: false,
					clerkPublishableKey: '',
					clerkFrontendApi: ''
				},
				form: { error: 'Failed to delete /s/phish.' }
			}
		});

		expect(body).toMatch(/<details>[\s\S]*<summary[\s\S]*<\/summary>[\s\S]*action="\?\/delete"[\s\S]*<\/details>/);
		expect(body).toContain('name="id" value="5"');
		expect(body).toContain('aria-label="Delete /s/phish"');
		expect(body).toMatch(/role="alert"[\s\S]*Failed to delete \/s\/phish\./);
	});
});
