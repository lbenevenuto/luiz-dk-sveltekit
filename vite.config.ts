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
			experimental: {
				instrumentation: { server: true },
				tracing: { server: true }
			},
			adapter: adapter({
				routes: {
					include: ['/*'],
					exclude: ['<all>']
				}
			})
		})
	],

	ssr: {
		noExternal: ['zod']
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
