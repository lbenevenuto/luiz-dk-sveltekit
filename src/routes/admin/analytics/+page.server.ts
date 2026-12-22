import type { PageServerLoad } from './$types';
import { requireAdmin } from '#lib/server/auth.ts';
import { getClerkClient } from '#lib/server/clerk.ts';
import { fetchChartAnalytics } from '#lib/server/analytics.ts';
import { getUserUrls } from '#lib/server/db/queries/urls.ts';
import { logger } from '#lib/server/logger.ts';
import { getErrorMessage } from '#lib/utils/validation.ts';
import { lenientDaysSchema } from '#lib/server/validation-schemas.ts';

export const load: PageServerLoad = async ({ url, locals }) => {
	requireAdmin(locals);
	const days = lenientDaysSchema.parse(url.searchParams.get('days'));

	const userId = url.searchParams.get('userId');
	let filterUser = null;
	let userShortCodes: string[] | undefined = undefined;
	let filterError: string | undefined;

	if (userId) {
		try {
			const clerkClient = getClerkClient();
			filterUser = await clerkClient.users.getUser(userId);

			const userUrls = await getUserUrls(locals.db, userId);
			userShortCodes = userUrls.map((u) => u.shortCode);
		} catch (error) {
			logger.error('admin.analytics.user_filter_fetch_error', {
				error: getErrorMessage(error),
				userId
			});
			// Never fall back to unfiltered (all users') analytics when the filter can't be resolved.
			filterError = 'Failed to load analytics for the selected user';
		}
	}

	return {
		streamed: {
			charts: filterError
				? Promise.resolve({ charts: undefined, error: filterError })
				: fetchChartAnalytics({ days, shortCodes: userShortCodes })
		},
		days,
		// The activity log is fetched client-side with this id, so keep it even when the user can't be loaded.
		filterUser: userId
			? {
					id: userId,
					firstName: filterUser?.firstName,
					lastName: filterUser?.lastName,
					emailAddresses: filterUser?.emailAddresses.map((email) => ({
						emailAddress: email.emailAddress
					}))
				}
			: null
	};
};
