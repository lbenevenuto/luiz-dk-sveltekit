import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { getCacheAdapter } from '$lib/adapters/factory';
import { requireAdmin } from '$lib/server/auth';
import { getOwners } from '$lib/server/clerk';
import { deleteUrlById, searchUrls } from '$lib/server/db/queries/urls';
import { logger } from '$lib/server/logger';
import { pageSizeSchema } from '$lib/server/validation-schemas';
import { DEFAULT_PAGE_SIZE, SHORT_CODE_REGEX } from '$lib/utils/constants';
import { getErrorMessage } from '$lib/utils/validation';
import { z } from 'zod';

const searchParamsSchema = z.object({
	q: z.string().optional(),
	userId: z.string().optional(),
	anonymous: z.enum(['true']).optional(),
	page: z.coerce.number().int().positive().optional(),
	pageSize: pageSizeSchema.optional()
});

const deleteSchema = z.object({
	id: z.coerce.number().int().positive(),
	shortCode: z.string().regex(SHORT_CODE_REGEX)
});

export const load: PageServerLoad = async ({ url, locals, platform }) => {
	requireAdmin(locals);

	const parsed = searchParamsSchema.safeParse({
		q: url.searchParams.get('q') || undefined,
		userId: url.searchParams.get('userId') || undefined,
		anonymous: url.searchParams.get('anonymous') || undefined,
		page: url.searchParams.get('page') || undefined,
		pageSize: url.searchParams.get('pageSize') || undefined
	});

	const params = parsed.success ? parsed.data : {};

	let userIdFilter: string | null | undefined;
	if (params.anonymous === 'true') {
		userIdFilter = null;
	} else if (params.userId) {
		userIdFilter = params.userId;
	}

	const pageSize = params.pageSize ?? DEFAULT_PAGE_SIZE;

	const result = await searchUrls(locals.db, {
		query: params.q,
		userId: userIdFilter,
		page: params.page ?? 1,
		pageSize
	});

	const ownerIds = new Set(result.urls.flatMap((u) => (u.userId ? [u.userId] : [])));
	if (params.userId) ownerIds.add(params.userId);

	return {
		...result,
		owners: await getOwners(platform, [...ownerIds]),
		q: params.q ?? '',
		userIdFilter: params.userId ?? '',
		anonymous: params.anonymous === 'true'
	};
};

export const actions = {
	delete: async ({ request, platform, locals }) => {
		requireAdmin(locals);

		const parsed = deleteSchema.safeParse(Object.fromEntries(await request.formData()));
		if (!parsed.success) return fail(400, { error: 'Invalid delete request.' });
		const { id, shortCode } = parsed.data;

		try {
			await deleteUrlById(locals.db, id);
		} catch (error) {
			logger.error('admin.urls.delete_failed', { shortCode, error: getErrorMessage(error) });
			return fail(500, { error: `Failed to delete /s/${shortCode}.` });
		}

		// Row first: a visit after the cache delete would otherwise read the row and cache it again.
		try {
			const cacheAdapter = await getCacheAdapter(platform);
			await cacheAdapter?.delete(`redirect:${shortCode}`);
		} catch (error) {
			logger.error('admin.urls.cache_delete_failed', { shortCode, error: getErrorMessage(error) });
			return fail(500, {
				error: `/s/${shortCode} is deleted but still cached, so it may still redirect. Click Delete again to retry.`
			});
		}

		logger.info('admin.urls.deleted', { shortCode, adminId: locals.auth.userId });
		return { success: true };
	}
} satisfies Actions;
