import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vitest/config';
import adapter from '@sveltejs/adapter-cloudflare';
import { sveltekit } from '@sveltejs/kit/vite';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { sentrySvelteKit } from '@sentry/sveltekit/vite';

export default defineConfig({
	plugins: [
		sentrySvelteKit({
			adapter: 'cloudflare',
			telemetry: false,
			org: 'luiz-personal',
			project: 'luiz-dk',
			// store your auth token in an environment variable
			authToken: process.env.SENTRY_AUTH_TOKEN
		}),
		tailwindcss(),
		sveltekit({
			preprocess: vitePreprocess(),
			tracing: { server: true },
			adapter: adapter({
				routes: {
					include: ['/*'],
					exclude: ['<all>']
				}
			})
		})
	],

	environments: {
		ssr: {
			// A native Node module, used only by the local database, cannot be bundled.
			resolve: { external: ['better-sqlite3'] },
			optimizeDeps: {
				// The dev server pre-bundles server packages, which would load a second SvelteKit and fail every request.
				exclude: ['@sveltejs/kit'],
				// Found up front, because a package discovered during the first request makes that request fail.
				entries: ['src/**/*.{ts,svelte}', '!src/**/*.test.ts']
			}
		}
	},

	test: {
		expect: { requireAssertions: true },
		coverage: {
			provider: 'v8',
			// Coverage tracks .ts only; .svelte files are excluded even when rendered in tests.
			include: ['src/**/*.ts'],
			exclude: ['src/**/*.test.ts', 'src/**/*.d.ts'],
			// Floor of the current numbers: ratchet up as coverage grows, never down.
			thresholds: { statements: 81, branches: 73, functions: 75, lines: 82 }
		},

		projects: [
			{
				extends: './vite.config.ts',
				plugins: [
					{
						// The adapter resolves this import to an external stub that `vi.mock` cannot replace.
						name: 'mockable-cloudflare-workers',
						enforce: 'pre',
						resolveId: (id) => (id === 'cloudflare:workers' ? id : undefined)
					}
				],

				test: {
					name: 'server',
					environment: 'node',
					include: ['src/**/*.{test,spec}.{js,ts}', 'release.config.test.js'],
					exclude: ['src/**/*.svelte.{test,spec}.{js,ts}']
				}
			},
			{
				extends: './vite.config.ts',
				// Without this Svelte resolves to its server build, which cannot mount components.
				resolve: { conditions: ['browser'] },

				test: {
					name: 'client',
					environment: 'jsdom',
					include: ['src/**/*.svelte.{test,spec}.{js,ts}']
				}
			}
		]
	}
});
