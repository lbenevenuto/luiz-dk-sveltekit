import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';
import * as Sentry from '@sentry/sveltekit';
import { buildCspDirectives, requestIdHook, resolveSentryDsn, securityHeadersHandle } from './hooks.server';
import { sentryInitHandle } from './hooks.server';
import { requestContext } from '#lib/server/logger.ts';

const { env } = vi.hoisted(() => ({ env: {} as Record<string, unknown> }));
vi.mock('cloudflare:workers', () => ({ env }));
vi.mock('$app/env', () => ({ dev: false }));
vi.mock('@sentry/sveltekit', async (importOriginal) => ({
	...(await importOriginal<typeof import('@sentry/sveltekit')>()),
	initCloudflareSentryHandle: vi.fn(() => vi.fn(({ event, resolve }) => resolve(event)))
}));

describe('hooks security helpers', () => {
	const originalSentryDsn = process.env.SENTRY_DSN;

	beforeEach(() => {
		(process.env as unknown as Record<string, string | undefined>).SENTRY_DSN = originalSentryDsn;
	});

	afterEach(() => {
		(process.env as unknown as Record<string, string | undefined>).SENTRY_DSN = originalSentryDsn;
	});

	it('builds CSP with valid Clerk domain and no malformed connect host', () => {
		const directives = buildCspDirectives({
			clerkFrontendApi: 'just-spider-44.clerk.accounts.dev',
			sentryDsn: 'https://abc@example.ingest.us.sentry.io/123'
		});

		const connectSrc = directives.find((value) => value.startsWith('connect-src'));
		expect(connectSrc).toBeDefined();
		expect(connectSrc).toContain('https://just-spider-44.clerk.accounts.dev');
		expect(connectSrc).not.toContain('https://clerk.just-spider-44.clerk.accounts.dev');
		expect(connectSrc).toContain('https://example.ingest.us.sentry.io');
	});

	it('falls back to wildcard Clerk host when frontend api is missing', () => {
		const directives = buildCspDirectives({});
		const scriptSrc = directives.find((value) => value.startsWith('script-src'));
		const frameSrc = directives.find((value) => value.startsWith('frame-src'));

		expect(scriptSrc).toContain('https://*.clerk.accounts.dev');
		expect(frameSrc).toContain('https://*.clerk.accounts.dev');
	});

	it('allows the blob worker Clerk uses to refresh the session', () => {
		expect(buildCspDirectives({})).toContain("worker-src 'self' blob:");
	});

	it('omits sentry host when DSN is invalid', () => {
		const directives = buildCspDirectives({
			clerkFrontendApi: 'just-spider-44.clerk.accounts.dev',
			sentryDsn: 'invalid-dsn'
		});

		const connectSrc = directives.find((value) => value.startsWith('connect-src'));
		expect(connectSrc).toBeDefined();
		expect(connectSrc).not.toContain('invalid-dsn');
	});

	it('prefers platform SENTRY_DSN over process env fallback', () => {
		(process.env as unknown as Record<string, string>).SENTRY_DSN = 'https://fallback@fallback.ingest.sentry.io/1';

		const resolved = resolveSentryDsn({
			SENTRY_DSN: 'https://platform@platform.ingest.sentry.io/2'
		});

		expect(resolved).toBe('https://platform@platform.ingest.sentry.io/2');
	});

	it('falls back to process env when platform env is missing', () => {
		(process.env as unknown as Record<string, string>).SENTRY_DSN = 'https://fallback@fallback.ingest.sentry.io/1';
		expect(resolveSentryDsn(undefined)).toBe('https://fallback@fallback.ingest.sentry.io/1');
	});

	it('adds a request id header and exposes it through async local storage', async () => {
		const response = await requestIdHook({
			event: {
				locals: {} as App.Locals
			} as Parameters<typeof requestIdHook>[0]['event'],
			resolve: async () => {
				const store = requestContext.getStore();
				return new Response(store?.requestId ?? 'missing');
			}
		});

		expect(response.headers.get('X-Request-Id')).toBeTruthy();
		expect(await response.text()).toBe(response.headers.get('X-Request-Id'));
	});

	it('applies expected security headers', async () => {
		Object.assign(env, {
			CLERK_FRONTEND_API: 'frontend.clerk.accounts.dev',
			SENTRY_DSN: 'https://platform@platform.ingest.sentry.io/2'
		});
		const response = await securityHeadersHandle({
			event: {} as Parameters<typeof securityHeadersHandle>[0]['event'],
			resolve: async () => new Response('ok')
		});

		expect(response.headers.get('X-Frame-Options')).toBe('DENY');
		expect(response.headers.get('Strict-Transport-Security')).toContain('max-age=31536000');
		expect(response.headers.get('Content-Security-Policy')).toContain('frontend.clerk.accounts.dev');
		expect(response.headers.get('Content-Security-Policy')).toContain('platform.ingest.sentry.io');
	});

	it('bundles the Workers build of Sentry, since its Node build crashes cold Workers', () => {
		// Only the Node build exports this.
		expect(Object.keys(Sentry)).not.toContain('httpIntegration');
	});

	it('runs the Cloudflare Sentry handle on every request, building it once', async () => {
		env.SENTRY_DSN = 'https://k@o1.ingest.sentry.io/1';
		const input = {
			event: {},
			resolve: async () => new Response('ok')
		} as unknown as Parameters<typeof sentryInitHandle>[0];

		await sentryInitHandle(input);
		const response = await sentryInitHandle(input);

		expect(await response.text()).toBe('ok');
		expect(Sentry.initCloudflareSentryHandle).toHaveBeenCalledTimes(1);
		expect(Sentry.initCloudflareSentryHandle).toHaveBeenCalledWith(
			expect.objectContaining({ dsn: 'https://k@o1.ingest.sentry.io/1' })
		);
		const cfHandle = vi.mocked(Sentry.initCloudflareSentryHandle).mock.results[0].value;
		expect(cfHandle).toHaveBeenCalledTimes(2);
	});

	it('runs the same handle in dev, since the Workers build of Sentry has no init()', async () => {
		vi.resetModules();
		vi.doMock('$app/env', () => ({ dev: true }));
		env.SENTRY_DSN = 'https://k@o1.ingest.sentry.io/1';
		const { sentryInitHandle: devHandle } = await import('./hooks.server');

		const response = await devHandle({
			event: {},
			resolve: async () => new Response('ok')
		} as unknown as Parameters<typeof devHandle>[0]);

		expect(await response.text()).toBe('ok');
	});

	it('sends the release of the build to Sentry', async () => {
		vi.resetModules();
		vi.stubGlobal('SENTRY_RELEASE', { id: '0a6bab0' });
		env.SENTRY_DSN = 'https://k@o1.ingest.sentry.io/1';
		const { sentryInitHandle: handle } = await import('./hooks.server');
		const { initCloudflareSentryHandle } = await import('@sentry/sveltekit');

		await handle({
			event: {},
			resolve: async () => new Response('ok')
		} as unknown as Parameters<typeof handle>[0]);
		vi.unstubAllGlobals();

		expect(initCloudflareSentryHandle).toHaveBeenLastCalledWith(expect.objectContaining({ release: '0a6bab0' }));
	});
});
