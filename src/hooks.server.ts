import { dev } from '$app/env';
import { sequence, type Handle, type HandleServerError } from '@sveltejs/kit/hooks';
import { env } from 'cloudflare:workers';
import * as Sentry from '@sentry/sveltekit';
import { authHandle } from '#lib/server/auth-handle.ts';
import { logger, requestContext } from '#lib/server/logger.ts';
import { getDatabaseAdapter } from '#lib/adapters/factory.ts';

let envValidated = false;

function validateEnv() {
	if (envValidated) return;

	const missing = [];
	if (!env.SALT) missing.push('SALT');
	if (!env.BASE_URL) missing.push('BASE_URL');

	if (missing.length) {
		const message = `[config] Missing required env vars: ${missing.join(', ')}`;
		if (dev) {
			logger.warn(message);
		} else {
			throw new Error(message);
		}
	}
	envValidated = true;
}

const myErrorHandler: HandleServerError = ({ kind, error, event }) => {
	// SvelteKit also passes expected errors here: missing pages, and everything thrown with error().
	if (kind !== 'unknown' && error.status < 500) return;

	logger.error('server.error', {
		error:
			error instanceof Error
				? {
						message: error.message,
						name: error.name
					}
				: kind === 'unknown'
					? String(error)
					: error.message,
		event: {
			path: event.url.pathname,
			route: event.route.id,
			method: event.request.method
		}
	});
};

export const handleError = Sentry.handleErrorWithSentry(myErrorHandler);

function normalizeHost(input?: string): string | undefined {
	if (!input) return undefined;
	const trimmed = input.trim();
	if (!trimmed) return undefined;

	try {
		const normalized = trimmed.includes('://') ? new URL(trimmed) : new URL(`https://${trimmed}`);
		return normalized.hostname || undefined;
	} catch {
		return undefined;
	}
}

export function resolveSentryDsn(env?: { SENTRY_DSN?: string }): string | undefined {
	return env?.SENTRY_DSN || process.env.SENTRY_DSN || undefined;
}

function getSentryHostFromDsn(dsn?: string): string | undefined {
	if (!dsn) return undefined;

	try {
		return new URL(dsn).hostname;
	} catch {
		return undefined;
	}
}

export function buildCspDirectives(input: { clerkFrontendApi?: string; sentryDsn?: string }): string[] {
	const clerkHost = normalizeHost(input.clerkFrontendApi) || '*.clerk.accounts.dev';
	const sentryHost = getSentryHostFromDsn(input.sentryDsn);

	const clerkSource = `https://${clerkHost}`;
	const connectSources = ["'self'", clerkSource];
	if (sentryHost) {
		connectSources.push(`https://${sentryHost}`);
	}

	return [
		"default-src 'self'",
		`script-src 'self' ${clerkSource} https://challenges.cloudflare.com 'unsafe-inline'`,
		"style-src 'self' 'unsafe-inline'",
		"img-src 'self' data: https://img.clerk.com https://*.clerk.com",
		`connect-src ${connectSources.join(' ')}`,
		"font-src 'self'",
		`frame-src ${clerkSource} https://challenges.cloudflare.com`,
		"worker-src 'self' blob:",
		"object-src 'none'",
		"base-uri 'self'",
		"form-action 'self'",
		"frame-ancestors 'none'",
		'upgrade-insecure-requests'
	];
}

export const requestIdHook: Handle = async ({ event, resolve }) => {
	event.locals.requestId = crypto.randomUUID();
	return requestContext.run({ requestId: event.locals.requestId }, async () => {
		const response = await resolve(event);
		response.headers.set('X-Request-Id', event.locals.requestId);
		return response;
	});
};

export const initialHook: Handle = async ({ event, resolve }) => {
	if (!envValidated) {
		validateEnv();
	}
	return resolve(event);
};

export const dbHandle: Handle = async ({ event, resolve }) => {
	event.locals.db = await getDatabaseAdapter();
	return resolve(event);
};

let sentryCloudflareHandle: Handle | undefined;

export const sentryInitHandle: Handle = async ({ event, resolve }) => {
	const dsn = resolveSentryDsn(env);
	if (!dsn) return resolve(event);
	// initCloudflareSentryHandle only returns a Handle; it must run on every request to set up the SDK.
	// The Sentry Vite plugin sets the release in the build, but the SvelteKit handle does not read it by itself.
	sentryCloudflareHandle ??= Sentry.initCloudflareSentryHandle({
		dsn,
		release: globalThis.SENTRY_RELEASE?.id,
		tracesSampleRate: 0.1
	});
	return sentryCloudflareHandle({ event, resolve });
};

export const securityHeadersHandle: Handle = async ({ event, resolve }) => {
	const response = await resolve(event);

	// Security headers
	response.headers.set('X-Frame-Options', 'DENY');
	response.headers.set('X-Content-Type-Options', 'nosniff');
	response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
	response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
	response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');

	const cspDirectives = buildCspDirectives({
		clerkFrontendApi: env.CLERK_FRONTEND_API,
		sentryDsn: resolveSentryDsn(env)
	});

	response.headers.set('Content-Security-Policy', cspDirectives.join('; '));

	return response;
};

export const handle: Handle = sequence(
	requestIdHook,
	initialHook,
	sentryInitHandle,
	Sentry.sentryHandle(),
	dbHandle,
	authHandle,
	securityHeadersHandle
);
