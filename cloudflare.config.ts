import { existsSync, readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';
import { bindings, defineConfig } from 'cf/config';

const accountId = 'a45f184e872199b343e927925cbf57b5';

export default defineConfig(({ mode }) => {
	const local = mode === 'development';

	// The adapter does not pass .env on to the Worker, so local values are loaded here. A live build never reads them.
	if (local && existsSync('.env')) Object.assign(process.env, parseEnv(readFileSync('.env', 'utf8')));
	const setting = (name: string, live: string) => bindings.text(local ? (process.env[name] ?? '') : live);

	return {
		accountId,
		worker: {
			// A different name, so that a local build can never replace the live Worker.
			name: local ? 'luiz-dk-local' : 'luiz-dk',
			compatibilityDate: '2026-12-17',
			compatibilityFlags: ['nodejs_als', 'nodejs_compat'],
			// The Worker has no address of its own: visitors must come through luiz.dk.
			workersDev: false,
			previewUrls: false,
			observability: { enabled: true, redactQueryString: true },
			env: {
				BASE_URL: setting('BASE_URL', 'https://luiz.dk'),
				CLERK_FRONTEND_API: setting('CLERK_FRONTEND_API', 'clerk.luiz.dk'),
				CLERK_PUBLISHABLE_KEY: setting('CLERK_PUBLISHABLE_KEY', 'pk_live_Y2xlcmsubHVpei5kayQ'),
				CLOUDFLARE_ACCOUNT_ID: setting('CLOUDFLARE_ACCOUNT_ID', accountId),
				RATE_LIMIT_MAX_REQUESTS: setting('RATE_LIMIT_MAX_REQUESTS', '10'),
				RATE_LIMIT_WINDOW_SECONDS: setting('RATE_LIMIT_WINDOW_SECONDS', '60'),
				SENTRY_DSN: setting(
					'SENTRY_DSN',
					'https://5852440bce4280c4f682558c65a35bb4@o4505868707495936.ingest.us.sentry.io/4510782741807104'
				),

				CLERK_SECRET_KEY: bindings.secret(),
				CLERK_WEBHOOK_SECRET: bindings.secret(),
				CLOUDFLARE_API_TOKEN_ANALYTICS: bindings.secret(),
				SALT: bindings.secret(),

				ANALYTICS: bindings.analyticsEngineDataset({ name: 'luiz_dk_analytics' }),
				CACHE: bindings.kv({ id: '6f8d5d94a48a49559128d83a18022d30' }),
				// Without the name (luiz_dk): `cf` would see it as a conflict and stop a release after a change in the dashboard.
				DB: bindings.d1({ id: 'f3811db7-7a47-4476-af34-8bb5d8ad7358' }),
				GLOBAL_COUNTER_DO: bindings.durableObject({
					worker: 'durable-object-global-counter',
					exportName: 'GlobalCounterDurableObject'
				})
			}
		}
	};
});
