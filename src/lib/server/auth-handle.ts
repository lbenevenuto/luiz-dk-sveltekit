import { redirect } from '@sveltejs/kit';
import type { Handle } from '@sveltejs/kit/hooks';
import { env } from 'cloudflare:workers';
import { getClerkClient } from '#lib/server/clerk.ts';
import { isPublicRoute } from '#lib/routes/public.ts';
import type { UserRole } from '../../app';
import { logger } from '#lib/server/logger.ts';
import { getErrorMessage } from '#lib/utils/validation.ts';

/** Clerk authorized parties: dev, preview, and the deployed base URL. */
function getAuthorizedParties(baseUrl?: string): string[] {
	const parties = ['http://localhost:5173', 'http://localhost:4173'];
	if (baseUrl) parties.push(baseUrl);
	return parties;
}

export const authHandle: Handle = async ({ event, resolve }) => {
	const { url } = event;

	// Initialize default auth state
	event.locals.auth = {
		userId: null,
		sessionId: null,
		user: null,
		role: null
	};

	// Redirects never read auth state, so skip the Clerk round trips on the hottest path.
	if (url.pathname.startsWith('/s/')) return resolve(event);

	const publicRoute = isPublicRoute(url.pathname);

	const clerkClient = getClerkClient();

	const requestState = await clerkClient.authenticateRequest(event.request, {
		authorizedParties: getAuthorizedParties(env.BASE_URL)
	});

	if (requestState.isSignedIn) {
		const authData = requestState.toAuth();
		// Public routes read only the user id, so they skip the user lookup.
		// A Clerk API failure must not take the page down: degrade to a non-admin session.
		const user = publicRoute
			? null
			: await clerkClient.users.getUser(authData.userId).catch((error: unknown) => {
					logger.error('auth.get_user_failed', { userId: authData.userId, error: getErrorMessage(error) });
					return null;
				});
		// Keep the default request-local so it cannot overwrite a concurrent admin grant.
		const role: UserRole = user?.publicMetadata?.role === 'admin' ? 'admin' : 'user';
		event.locals.auth = {
			userId: authData.userId,
			sessionId: authData.sessionId,
			user,
			role
		};
	}

	if (publicRoute) {
		const response = await resolve(event);

		if (requestState.headers) {
			requestState.headers.forEach((value, key) => {
				response.headers.append(key, value);
			});
		}

		return response;
	}

	if (requestState.headers) {
		const locationHeader = requestState.headers.get('location');
		if (locationHeader) {
			return new Response(null, {
				status: 307,
				headers: requestState.headers
			});
		}
	}

	if (requestState.status === 'handshake') {
		logger.info('auth.handshake_required', { path: url.pathname });
		return new Response(null, {
			status: 401,
			headers: requestState.headers
		});
	}

	// Protect admin routes
	// Note: We might want to move this protection logic to a separate function or simpler middleware
	// but keeping it here for now to maintain behavior parity
	if (url.pathname.startsWith('/admin')) {
		if (!event.locals.auth.userId) {
			logger.warn('auth.admin.redirect_login', { path: url.pathname });
			return redirect(307, `/login?redirect_url=${encodeURIComponent(url.pathname + url.search)}`);
		}

		if (event.locals.auth.role !== 'admin') {
			logger.warn('auth.admin.forbidden', { userId: event.locals.auth.userId, path: url.pathname });
			// Redirect to 403 page with attempted URL
			return redirect(307, `/403?url=${encodeURIComponent(url.pathname)}`);
		}
	}

	const response = await resolve(event);

	// Forward any observability or session maintenance headers from Clerk
	if (requestState.headers) {
		requestState.headers.forEach((value, key) => {
			response.headers.append(key, value);
		});
	}

	return response;
};
