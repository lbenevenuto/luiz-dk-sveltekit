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
			authToken: process.env.SENTRY_AUTH_TOKEN,
			// Sentry looks in the output folder of older adapter versions.
			sourcemaps: { assets: ['.cloudflare/output/**'] }
		}),
		tailwindcss(),
		sveltekit({
			preprocess: vitePreprocess(),
			tracing: { server: true },
			adapter: adapter()
		})
	],

	environments: {
		ssr: {
			// A native Node module, used only by the local database, cannot be bundled. The adapter ignores `resolve.external`.
			resolve: { builtins: ['better-sqlite3'] }
		}
	},

	test: {
		expect: { requireAssertions: true },
		coverage: {
			provider: 'v8',
			// Coverage tracks .ts only; .svelte files are excluded even when rendered in tests.
			include: ['src/**/*.ts'],
			exclude: ['src/**/*.test.ts', 'src/**/*.d.ts'],
			// About one point below the current numbers: ratchet up as coverage grows, never down.
			thresholds: { statements: 89, branches: 82, functions: 89, lines: 90 }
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
					include: ['src/**/*.{test,spec}.{js,ts}', '*.config.test.{js,ts}'],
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
