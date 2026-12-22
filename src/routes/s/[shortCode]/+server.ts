import { redirect } from '@sveltejs/kit';
import { waitUntil } from 'cloudflare:workers';
import type { RequestHandler } from './$types';
import { getAnalyticsAdapter, getCacheAdapter } from '#lib/adapters/factory.ts';
import { getUrlByShortCode } from '#lib/server/db/queries/urls.ts';
import { logger } from '#lib/server/logger.ts';
import { getErrorMessage, sanitizeUrlForLog } from '#lib/utils/validation.ts';

function trackAnalytics(request: Request, shortCode: string): void {
	try {
		const analytics = getAnalyticsAdapter();
		if (analytics) {
			const userAgent = request.headers.get('user-agent') || 'unknown';
			const referrer = request.headers.get('referer') || 'direct';
			const cf = request.cf as IncomingRequestCfProperties | undefined;
			const country = cf?.country || 'unknown';
			const ipHash = cf?.colo || 'unknown'; // Using colo as proxy for IP hash for privacy

			waitUntil(
				analytics.trackRedirect(shortCode, {
					ipHash,
					userAgent,
					referrer,
					country
				})
			);
		}
	} catch (err) {
		logger.error('redirect.analytics_error', { shortCode, error: getErrorMessage(err) });
	}
}

export const GET: RequestHandler = async ({ params, request, locals }) => {
	const { shortCode } = params;

	// Check cache first for permanent URLs (avoids D1 query)
	const cacheAdapter = await getCacheAdapter();
	const cachedUrl = cacheAdapter ? await cacheAdapter.get(`redirect:${shortCode}`) : null;
	if (cachedUrl) {
		trackAnalytics(request, shortCode);
		logger.info('redirect.cache_hit', { shortCode, target: sanitizeUrlForLog(cachedUrl) });
		throw redirect(302, cachedUrl, { external: true });
	}

	const res = await getUrlByShortCode(locals.db, shortCode);
	if (res) {
		const expiresAtMs = res.expiresAt ? res.expiresAt.getTime() : null;
		if (expiresAtMs && expiresAtMs <= Date.now()) {
			logger.warn('redirect.expired', { shortCode });
			return new Response('This link has expired.', { status: 410 });
		}

		if (cacheAdapter && !expiresAtMs) {
			// Refill KV so permanent links stop hitting D1 once the 7-day TTL lapses.
			waitUntil(cacheAdapter.set(`redirect:${shortCode}`, res.originalUrl, 604800));
		}

		trackAnalytics(request, shortCode);
		logger.info('redirect.found', { shortCode, target: sanitizeUrlForLog(res.originalUrl) });
		throw redirect(302, res.originalUrl, { external: true });
	}

	logger.warn('redirect.not_found', { shortCode });
	throw redirect(302, 'https://luiz.dk', { external: true });
};
