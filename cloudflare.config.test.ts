import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import config from './cloudflare.config.ts';

let envFile: string;

vi.mock('node:fs', () => ({ existsSync: () => true, readFileSync: () => envFile }));

const workerFor = (mode: string) => config({ mode, isPreview: false }).worker;

describe('cloudflare.config', () => {
	beforeEach(() => {
		envFile = 'BASE_URL=http://localhost:5173\nCLERK_PUBLISHABLE_KEY=pk_test_local\nSALT=local-salt\n';
	});

	afterEach(() => {
		vi.unstubAllEnvs();
	});

	it('never puts local values in a live build', () => {
		for (const name of Object.keys(workerFor('production').env)) vi.stubEnv(name, 'local-value');

		const worker = workerFor('production');

		expect(worker.name).toBe('luiz-dk');
		expect(JSON.stringify(worker.env)).not.toContain('local-value');
		expect(worker.env.BASE_URL.value).toBe('https://luiz.dk');
		expect(worker.env.CLERK_PUBLISHABLE_KEY.value).toMatch(/^pk_live_/);
	});

	it('uses .env in development, under a name that is not the live Worker', () => {
		const worker = workerFor('development');

		expect(worker.name).toBe('luiz-dk-local');
		expect(worker.env.BASE_URL.value).toBe('http://localhost:5173');
		expect(worker.env.CLERK_PUBLISHABLE_KEY.value).toBe('pk_test_local');
		expect(process.env.SALT).toBe('local-salt');
	});

	it('leaves a value that .env does not have empty, instead of using the live one', () => {
		vi.stubEnv('CLERK_FRONTEND_API', undefined);
		vi.stubEnv('SENTRY_DSN', undefined);

		const { env } = workerFor('development');

		expect(env.CLERK_FRONTEND_API.value).toBe('');
		expect(env.SENTRY_DSN.value).toBe('');
	});

	it('picks up a changed .env when the dev server restarts', () => {
		workerFor('development');
		envFile = 'BASE_URL=http://localhost:4173\nSALT=new-salt\n';

		expect(workerFor('development').env.BASE_URL.value).toBe('http://localhost:4173');
		expect(process.env.SALT).toBe('new-salt');
	});
});
