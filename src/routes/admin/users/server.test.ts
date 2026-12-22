import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ActionFailure } from '@sveltejs/kit';
import { render } from 'svelte/server';

const { mockGetUser, mockGetUserList, mockUpdateUserMetadata, mockRequireAdmin, mockLogger } = vi.hoisted(() => ({
	mockGetUser: vi.fn(),
	mockGetUserList: vi.fn(),
	mockUpdateUserMetadata: vi.fn(),
	mockRequireAdmin: vi.fn(),
	mockLogger: {
		info: vi.fn(),
		warn: vi.fn(),
		error: vi.fn()
	}
}));

vi.mock('#lib/server/auth.ts', () => ({
	requireAdmin: mockRequireAdmin
}));

vi.mock('#lib/server/clerk.ts', () => ({
	getClerkClient: vi.fn(() => ({
		users: {
			getUser: mockGetUser,
			getUserList: mockGetUserList,
			updateUserMetadata: mockUpdateUserMetadata
		}
	}))
}));

vi.mock('#lib/server/logger.ts', () => ({
	logger: mockLogger
}));

import { actions, load } from './+page.server';
import AdminUsers from './+page.svelte';

const ADMIN_USER_ID = 'admin_1';

function createLocals(userId = ADMIN_USER_ID): App.Locals {
	return {
		requestId: 'req-1',
		db: {} as App.Locals['db'],
		auth: {
			userId,
			sessionId: 'sess_1',
			user: null,
			role: 'admin'
		}
	};
}

const pageUrl = (search = '') => new URL(`https://luiz.dk/admin/users${search}`);

describe('admin users page server', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		mockGetUser.mockResolvedValue({ publicMetadata: { role: 'admin' } });
	});

	it('maps clerk users with normalized roles', async () => {
		mockGetUserList.mockResolvedValue({
			data: [
				{
					id: 'user_1',
					firstName: 'Luiz',
					lastName: 'Kowalski',
					primaryEmailAddressId: 'email_1',
					emailAddresses: [{ id: 'email_1', emailAddress: 'luiz@example.com' }],
					publicMetadata: { role: 'admin' },
					createdAt: 123
				},
				{
					id: 'user_2',
					firstName: 'Other',
					lastName: 'User',
					primaryEmailAddressId: 'email_2',
					emailAddresses: [{ id: 'email_2', emailAddress: 'other@example.com' }],
					publicMetadata: { role: 'unexpected' },
					createdAt: 456
				}
			],
			totalCount: 2
		});

		const result = await load({
			locals: createLocals(),
			url: pageUrl()
		});

		expect(result.users).toEqual([
			expect.objectContaining({ id: 'user_1', role: 'admin' }),
			expect.objectContaining({ id: 'user_2', role: 'user' })
		]);
		expect(mockRequireAdmin).toHaveBeenCalled();
	});

	it('loads the requested page and the total', async () => {
		mockGetUserList.mockResolvedValueOnce({ data: [], totalCount: 230 });

		const result = await load({ locals: createLocals(), url: pageUrl('?page=2') });

		expect(mockGetUserList).toHaveBeenCalledWith({ limit: 100, offset: 100 });
		expect(result).toMatchObject({ total: 230, page: 2, totalPages: 3 });
	});

	it.each(['', '?page=0', '?page=-1', '?page=1.5', '?page=abc'])('loads the first page for "%s"', async (search) => {
		mockGetUserList.mockResolvedValueOnce({ data: [], totalCount: 0 });

		const result = await load({ locals: createLocals(), url: pageUrl(search) });

		expect(mockGetUserList).toHaveBeenCalledWith({ limit: 100, offset: 0 });
		expect(result.page).toBe(1);
	});

	it.each([
		{ page: 1, links: ['?page=2'], action: '?/setRole' },
		{ page: 2, links: ['?page=1', '?page=3'], action: '?/setRole&amp;page=2' },
		{ page: 3, links: ['?page=2'], action: '?/setRole&amp;page=3' },
		{ page: 9, links: ['?page=3'], action: '?/setRole&amp;page=9' }
	])('links page $page to its neighbours and keeps it after a role change', async ({ page, links, action }) => {
		mockGetUserList.mockResolvedValueOnce({
			data: ['admin', 'user'].map((role) => ({
				id: `other_${role}`,
				emailAddresses: [],
				publicMetadata: { role },
				createdAt: 123
			})),
			totalCount: 230
		});

		const data = await load({ locals: createLocals(), url: pageUrl(`?page=${page}`) });
		const { body } = render(AdminUsers, {
			props: {
				params: {},
				data: { ...data, clerkPublishableKey: '', clerkFrontendApi: '', mayBeSignedIn: false },
				form: null
			}
		});

		expect(body).toContain('230 users');
		expect(body).toContain(`Page ${page} of 3`);
		expect([...body.matchAll(/href="(\?page=\d+)"/g)].map(([, href]) => href)).toEqual(links);
		expect([...body.matchAll(/action="([^"]+)"/g)].map(([, formAction]) => formAction)).toEqual([action, action]);
	});

	it('links back to the first page when a later page has no users', async () => {
		mockGetUserList.mockResolvedValueOnce({ data: [], totalCount: 100 });

		const data = await load({ locals: createLocals(), url: pageUrl('?page=2') });
		const { body } = render(AdminUsers, {
			props: {
				params: {},
				data: { ...data, clerkPublishableKey: '', clerkFrontendApi: '', mayBeSignedIn: false },
				form: null
			}
		});

		expect(body).toContain('href="?page=1"');
	});

	it('rejects invalid role updates before calling clerk', async () => {
		const response = (await actions.setRole({
			request: new Request('https://luiz.dk/admin/users', {
				method: 'POST',
				body: new URLSearchParams({ userId: '', role: 'owner' })
			}),
			locals: createLocals()
		})) as ActionFailure<{ success: boolean; error: string }>;

		expect(response.status).toBe(400);
		expect(response.data).toEqual({
			success: false,
			error: 'Invalid role update request'
		});
		expect(mockUpdateUserMetadata).not.toHaveBeenCalled();
	});

	it('updates a validated role', async () => {
		mockUpdateUserMetadata.mockResolvedValue(undefined);

		const response = await actions.setRole({
			request: new Request('https://luiz.dk/admin/users', {
				method: 'POST',
				body: new URLSearchParams({ userId: 'user_1', role: 'admin' })
			}),
			locals: createLocals()
		});

		expect(response).toEqual({ success: true });
		expect(mockUpdateUserMetadata).toHaveBeenCalledWith('user_1', {
			publicMetadata: { role: 'admin' }
		});
	});

	it.each(['setRole', 'removeRole'] as const)('%s rejects self-removal before calling Clerk', async (action) => {
		await expect(
			actions[action]({
				request: new Request(`https://luiz.dk/admin/users?/${action}`, {
					method: 'POST',
					body: new URLSearchParams({ userId: ADMIN_USER_ID, role: 'user' })
				}),
				locals: createLocals()
			})
		).resolves.toMatchObject({
			status: 403,
			data: { success: false, error: 'You cannot remove your own admin access.' }
		});
		expect(mockUpdateUserMetadata).not.toHaveBeenCalled();
	});

	it.each(['setRole', 'removeRole'] as const)('%s removes admin access from another user', async (action) => {
		mockUpdateUserMetadata.mockResolvedValueOnce(undefined);

		await expect(
			actions[action]({
				request: new Request(`https://luiz.dk/admin/users?/${action}`, {
					method: 'POST',
					body: new URLSearchParams({ userId: 'admin_2', role: 'user' })
				}),
				locals: createLocals()
			})
		).resolves.toEqual({ success: true });
		expect(mockUpdateUserMetadata).toHaveBeenCalledWith('admin_2', {
			publicMetadata: { role: 'user' }
		});
	});

	describe.each(['setRole', 'removeRole'] as const)('%s keeps at least one admin', (action) => {
		let roles: Record<string, string>;

		beforeEach(() => {
			roles = { admin_1: 'admin', admin_2: 'admin', user_1: 'user' };
			mockGetUser.mockImplementation(async (id: string) => ({ publicMetadata: { role: roles[id] } }));
			mockUpdateUserMetadata.mockImplementation(
				async (id: string, { publicMetadata }: { publicMetadata: { role: string } }) => {
					roles[id] = publicMetadata.role;
				}
			);
		});

		const removeAdmin = (caller: string, target: string) =>
			actions[action]({
				request: new Request(`https://luiz.dk/admin/users?/${action}`, {
					method: 'POST',
					body: new URLSearchParams({ userId: target, role: 'user' })
				}),
				locals: createLocals(caller)
			});

		it('when two admins remove each other at the same time', async () => {
			await Promise.all([removeAdmin('admin_1', 'admin_2'), removeAdmin('admin_2', 'admin_1')]);

			expect(Object.values(roles)).toContain('admin');
		});

		it('by undoing the change when the caller has just lost admin access', async () => {
			roles.admin_1 = 'user';

			await expect(removeAdmin('admin_1', 'admin_2')).resolves.toMatchObject({
				status: 409,
				data: { success: false, error: 'Nothing was changed, because your own admin access could not be confirmed.' }
			});
			expect(roles.admin_2).toBe('admin');
		});

		it('by undoing the change when the caller cannot be checked', async () => {
			mockGetUser.mockImplementation(async (id: string) => {
				if (id === 'admin_1') throw new Error('clerk down');
				return { publicMetadata: { role: roles[id] } };
			});

			await expect(removeAdmin('admin_1', 'admin_2')).resolves.toMatchObject({ status: 409 });
			expect(roles.admin_2).toBe('admin');
		});

		it('without ever making a normal user an admin', async () => {
			roles.admin_1 = 'user';

			await removeAdmin('admin_1', 'user_1');

			expect(roles.user_1).toBe('user');
		});
	});

	it('shows Remove Admin only on the other admin’s row', async () => {
		mockGetUserList.mockResolvedValueOnce({
			data: [ADMIN_USER_ID, 'admin_2'].map((id) => ({
				id,
				firstName: null,
				lastName: null,
				emailAddresses: [],
				publicMetadata: { role: 'admin' },
				createdAt: 123
			})),
			totalCount: 2
		});

		const data = await load({ locals: createLocals(), url: pageUrl() });
		const { body } = render(AdminUsers, {
			props: {
				params: {},
				data: { ...data, clerkPublishableKey: '', clerkFrontendApi: '', mayBeSignedIn: false },
				form: null
			}
		});

		expect(body.match(/Remove Admin/g)).toHaveLength(1);
		expect(body).toContain('name="userId" value="admin_2"');
		expect(body).not.toContain(`name="userId" value="${ADMIN_USER_ID}"`);
	});

	it('displays role update errors on the users page', () => {
		const { body } = render(AdminUsers, {
			props: {
				params: {},
				data: {
					users: [],
					total: 0,
					page: 1,
					totalPages: 1,
					clerkPublishableKey: '',
					clerkFrontendApi: '',
					mayBeSignedIn: false
				},
				form: { success: false, error: 'You cannot remove your own admin access.' }
			}
		});

		expect(body).toContain('role="alert"');
		expect(body).toContain('You cannot remove your own admin access.');
	});

	it('rejects invalid role removal requests before calling clerk', async () => {
		const response = (await actions.removeRole({
			request: new Request('https://luiz.dk/admin/users', {
				method: 'POST',
				body: new URLSearchParams()
			}),
			locals: createLocals()
		})) as ActionFailure<{ success: boolean; error: string }>;

		expect(response.status).toBe(400);
		expect(response.data).toEqual({
			success: false,
			error: 'Invalid role removal request'
		});
		expect(mockUpdateUserMetadata).not.toHaveBeenCalled();
	});

	it.each([
		['setRole', 'Failed to update role'],
		['removeRole', 'Failed to remove role']
	] as const)('%s returns a 500 failure when Clerk throws', async (action, error) => {
		mockUpdateUserMetadata.mockRejectedValueOnce(new Error('clerk down'));

		await expect(
			actions[action]({
				request: new Request(`https://luiz.dk/admin/users?/${action}`, {
					method: 'POST',
					body: new URLSearchParams({ userId: 'user_1', role: 'user' })
				}),
				locals: createLocals()
			})
		).resolves.toMatchObject({ status: 500, data: { success: false, error } });
	});
});
