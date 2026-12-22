import { requireAdmin } from '#lib/server/auth.ts';
import { getClerkClient } from '#lib/server/clerk.ts';
import { fail } from '@sveltejs/kit';
import { logger } from '#lib/server/logger.ts';
import { getErrorMessage } from '#lib/utils/validation.ts';
import { z } from 'zod';

const USERS_PER_PAGE = 100;
const pageSchema = z.coerce.number().int().positive().catch(1);
const userRoleSchema = z.enum(['admin', 'user']);
const SELF_REMOVAL_ERROR = 'You cannot remove your own admin access.';
const REMOVAL_UNDONE_ERROR = 'Nothing was changed, because your own admin access could not be confirmed.';

const setRoleSchema = z.object({
	userId: z.string().min(1),
	role: userRoleSchema
});

const removeRoleSchema = z.object({
	userId: z.string().min(1)
});

export const load = async ({ locals, url }: { locals: App.Locals; url: URL }) => {
	requireAdmin(locals);

	const page = pageSchema.parse(url.searchParams.get('page'));

	const clerkClient = getClerkClient();

	try {
		const { data: users, totalCount } = await clerkClient.users.getUserList({
			limit: USERS_PER_PAGE,
			offset: (page - 1) * USERS_PER_PAGE
		});

		return {
			users: users.map((user) => ({
				id: user.id,
				isCurrentUser: user.id === locals.auth.userId,
				firstName: user.firstName,
				lastName: user.lastName,
				email: user.emailAddresses.find((e) => e.id === user.primaryEmailAddressId)?.emailAddress,
				role: user.publicMetadata?.role === 'admin' ? 'admin' : 'user',
				createdAt: user.createdAt
			})),
			total: totalCount,
			page,
			totalPages: Math.max(1, Math.ceil(totalCount / USERS_PER_PAGE))
		};
	} catch (error) {
		logger.error('admin.users.fetch_failed', {
			error: getErrorMessage(error)
		});
		return { users: [], total: 0, page, totalPages: 1, error: 'Failed to fetch users' };
	}
};

/**
 * Admins cannot remove themselves, so one admin always remains as long as the caller still is one.
 * That is checked after the change: two admins who remove each other at the same time would both pass a check before it.
 * @returns false when the change was undone
 */
async function removeAdmin(userId: string, callerId: string): Promise<boolean> {
	const { users } = getClerkClient();
	const target = await users.getUser(userId);
	if (target.publicMetadata.role !== 'admin') return true;

	await users.updateUserMetadata(userId, { publicMetadata: { role: 'user' } });

	const caller = await users.getUser(callerId).catch((error: unknown) => {
		logger.error('admin.users.confirm_admin_failed', { userId: callerId, error: getErrorMessage(error) });
		return null;
	});
	if (caller?.publicMetadata.role === 'admin') return true;

	await users.updateUserMetadata(userId, { publicMetadata: { role: 'admin' } });
	return false;
}

export const actions = {
	setRole: async ({ request, locals }: { request: Request; locals: App.Locals }) => {
		requireAdmin(locals);

		const formData = await request.formData();
		const parsed = setRoleSchema.safeParse({
			userId: formData.get('userId'),
			role: formData.get('role')
		});
		if (!parsed.success) {
			return fail(400, {
				success: false,
				error: 'Invalid role update request'
			});
		}

		const { userId, role } = parsed.data;
		if (role === 'user' && userId === locals.auth.userId) {
			return fail(403, { success: false, error: SELF_REMOVAL_ERROR });
		}

		try {
			if (role === 'user') {
				if (!(await removeAdmin(userId, locals.auth.userId))) {
					return fail(409, { success: false, error: REMOVAL_UNDONE_ERROR });
				}
			} else {
				await getClerkClient().users.updateUserMetadata(userId, { publicMetadata: { role } });
			}

			return { success: true };
		} catch (error) {
			logger.error('admin.users.update_role_failed', {
				userId,
				role,
				error: getErrorMessage(error)
			});
			return fail(500, { success: false, error: 'Failed to update role' });
		}
	},

	removeRole: async ({ request, locals }: { request: Request; locals: App.Locals }) => {
		requireAdmin(locals);

		const formData = await request.formData();
		const parsed = removeRoleSchema.safeParse({
			userId: formData.get('userId')
		});
		if (!parsed.success) {
			return fail(400, {
				success: false,
				error: 'Invalid role removal request'
			});
		}

		const { userId } = parsed.data;
		if (userId === locals.auth.userId) {
			return fail(403, { success: false, error: SELF_REMOVAL_ERROR });
		}

		try {
			if (!(await removeAdmin(userId, locals.auth.userId))) {
				return fail(409, { success: false, error: REMOVAL_UNDONE_ERROR });
			}

			return { success: true };
		} catch (error) {
			logger.error('admin.users.remove_role_failed', {
				userId,
				error: getErrorMessage(error)
			});
			return fail(500, { success: false, error: 'Failed to remove role' });
		}
	}
};
