import { requireAdmin } from '#lib/server/auth.ts';
import { getClerkClient } from '#lib/server/clerk.ts';
import { fail } from '@sveltejs/kit';
import { logger } from '#lib/server/logger.ts';
import { getErrorMessage } from '#lib/utils/validation.ts';
import { z } from 'zod';

const userRoleSchema = z.enum(['admin', 'user']);
const SELF_REMOVAL_ERROR = 'You cannot remove your own admin access.';

const setRoleSchema = z.object({
	userId: z.string().min(1),
	role: userRoleSchema
});

const removeRoleSchema = z.object({
	userId: z.string().min(1)
});

export const load = async ({ locals }: { locals: App.Locals }) => {
	requireAdmin(locals);

	const clerkClient = getClerkClient();

	try {
		const users = (await clerkClient.users.getUserList({ limit: 100 })).data;

		return {
			users: users.map((user) => ({
				id: user.id,
				isCurrentUser: user.id === locals.auth.userId,
				firstName: user.firstName,
				lastName: user.lastName,
				email: user.emailAddresses.find((e) => e.id === user.primaryEmailAddressId)?.emailAddress,
				role: user.publicMetadata?.role === 'admin' ? 'admin' : 'user',
				createdAt: user.createdAt
			}))
		};
	} catch (error) {
		logger.error('admin.users.fetch_failed', {
			error: getErrorMessage(error)
		});
		return { users: [], error: 'Failed to fetch users' };
	}
};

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
			const clerkClient = getClerkClient();
			await clerkClient.users.updateUserMetadata(userId, {
				publicMetadata: { role }
			});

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
			const clerkClient = getClerkClient();
			await clerkClient.users.updateUserMetadata(userId, {
				publicMetadata: { role: 'user' } // Default to 'user'
			});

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
