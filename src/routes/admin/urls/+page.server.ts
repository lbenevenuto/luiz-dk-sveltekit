import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { getCacheAdapter } from '#lib/adapters/factory.ts';
import { requireAdmin } from '#lib/server/auth.ts';
import { getOwners } from '#lib/server/clerk.ts';
import { deleteUrlById, searchUrls } from '#lib/server/db/queries/urls.ts';
import { logger } from '#lib/server/logger.ts';
import { pageSizeSchema } from '#lib/server/validation-schemas.ts';
import { DEFAULT_PAGE_SIZE, SHORT_CODE_REGEX } from '#lib/utils/constants.ts';
import { getErrorMessage } from '#lib/utils/validation.ts';
import { z } from 'zod';

const searchParamsSchema = z.object({
	q: z.string().optional(),
	userId: z.string().optional(),
	anonymous: z.enum(['true']).optional(),
	page: z.coerce.number().int().positive().optional(),
	pageSize: pageSizeSchema.optional()
});

// Long enough for a visit in progress to finish, and within the 30 seconds waitUntil allows.
const SECOND_CACHE_CLEAR_MS = 5000;

const deleteSchema = z.object({
	id: z.coerce.number().int().positive(),
	shortCode: z.string().regex(SHORT_CODE_REGEX)
});

interface DeleteFailure {
	error: string;
	retry?: z.infer<typeof deleteSchema>;
}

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
		if (!parsed.success) return fail<DeleteFailure>(400, { error: 'Invalid delete request.' });
		const { id, shortCode } = parsed.data;

		try {
			await deleteUrlById(locals.db, id, shortCode);
		} catch (error) {
			logger.error('admin.urls.delete_failed', { shortCode, error: getErrorMessage(error) });
			return fail<DeleteFailure>(500, { error: `Failed to delete /s/${shortCode}.` });
		}

		const clearCache = async () => {
			const cacheAdapter = await getCacheAdapter(platform);
			await cacheAdapter?.delete(`redirect:${shortCode}`);
		};
		const logCacheError = (error: unknown) =>
			logger.error('admin.urls.cache_delete_failed', { shortCode, error: getErrorMessage(error) });

		// Row first: a visit after the cache delete would otherwise read the row and cache it again.
		try {
			await clearCache();
		} catch (error) {
			logCacheError(error);
			return fail<DeleteFailure>(500, {
				error: `/s/${shortCode} is deleted but still cached, so it may still redirect.`,
				retry: { id, shortCode }
			});
		}

		// A visit that read the row just before it was deleted can still write the redirect back, so clear it twice.
		platform?.ctx.waitUntil(
			new Promise((resolve) => setTimeout(resolve, SECOND_CACHE_CLEAR_MS)).then(clearCache).catch(logCacheError)
		);

		logger.info('admin.urls.deleted', { shortCode, adminId: locals.auth.userId });
		return { success: true };
	}
} satisfies Actions;
