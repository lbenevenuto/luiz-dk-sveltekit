import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRawSnippet, flushSync, mount, unmount } from 'svelte';

vi.mock('$app/env', () => ({ browser: true }));
vi.mock('$app/paths', () => ({ resolve: (path: string) => path }));
vi.mock('$app/state', () => ({ page: { url: new URL('https://luiz.dk/') } }));

import Layout from './+layout.svelte';

const children = createRawSnippet(() => ({ render: () => '<p>page</p>' }));
const header = () => document.querySelector('header')?.textContent ?? '';

describe('root layout header', () => {
	let component: ReturnType<typeof mount>;

	function mountLayout(mayBeSignedIn: boolean) {
		const data = { clerkPublishableKey: 'pk_test', clerkFrontendApi: 'clerk.luiz.dk', mayBeSignedIn };
		component = mount(Layout, { target: document.body, props: { data, children } });
		flushSync();
	}

	beforeEach(() => {
		vi.useFakeTimers();
	});

	afterEach(async () => {
		await unmount(component);
		vi.useRealTimers();
		vi.unstubAllGlobals();
	});

	it('shows Sign In at once to a visitor without a session', async () => {
		mountLayout(false);
		expect(header()).toContain('Sign In');
		await vi.advanceTimersByTimeAsync(11_000);
	});

	it('loads the Clerk components before Clerk itself', async () => {
		mountLayout(false);
		await vi.advanceTimersByTimeAsync(11_000);
		const scripts = [...document.querySelectorAll<HTMLScriptElement>('script[src*="/npm/@clerk/"]')];
		expect(scripts.map(({ src, defer }) => ({ src, defer }))).toEqual([
			{ src: 'https://clerk.luiz.dk/npm/@clerk/ui@1/dist/ui.browser.js', defer: true },
			{ src: 'https://clerk.luiz.dk/npm/@clerk/clerk-js@6/dist/clerk.browser.js', defer: true }
		]);
	});

	it('shows Sign In when Clerk fails to load', async () => {
		mountLayout(true);
		await vi.advanceTimersByTimeAsync(11_000);
		expect(header()).toContain('Sign In');
	});

	it('loads the home page when signing out fails, so the header shows the real state', async () => {
		const location = { href: '/about' };
		vi.stubGlobal('location', location);
		const signOut = vi.fn().mockRejectedValue({ status: 500, errors: [{ code: 'internal_clerk_error' }] });
		vi.stubGlobal('Clerk', { client: {}, user: { firstName: 'Ada' }, signOut, addListener: () => () => undefined });
		mountLayout(true);
		await vi.advanceTimersByTimeAsync(0);

		[...document.querySelectorAll('button')].find((b) => b.textContent === 'Sign Out')?.click();
		await vi.advanceTimersByTimeAsync(0);

		expect(signOut).toHaveBeenCalledOnce();
		expect(location.href).toBe('/');
	});

	it('follows Clerk when the user changes, for example after a sign-out in another tab', async () => {
		type Listener = (state: { user: { firstName: string } | null }) => void;
		let notify: Listener = () => undefined;
		const addListener = (listener: Listener) => {
			notify = listener;
			return () => undefined;
		};
		vi.stubGlobal('Clerk', { client: {}, user: { firstName: 'Ada' }, addListener });
		mountLayout(true);
		await vi.advanceTimersByTimeAsync(0);
		expect(header()).toContain('Ada');

		notify({ user: { firstName: 'Grace' } });
		flushSync();
		expect(header()).toContain('Grace');

		notify({ user: null });
		flushSync();
		expect(header()).toContain('Sign In');
	});

	// Clerk's buttons set their own `--accent` to colorPrimary, so `var(--accent)` would refer to itself.
	it('does not give Clerk a color that its buttons redefine', async () => {
		const load = vi.fn().mockRejectedValue(new Error('stop before the module keeps this load'));
		vi.stubGlobal('Clerk', { load });
		mountLayout(false);
		await vi.advanceTimersByTimeAsync(0);

		expect(load).toHaveBeenCalledOnce();
		const { variables } = load.mock.calls[0][0].appearance;
		expect(variables).toHaveProperty('colorPrimary');
		expect(Object.values(variables)).not.toContain('var(--accent)');
	});

	// Last, because the Clerk module keeps a successful load for the tests that follow.
	it('holds Sign In back until Clerk has loaded the user', async () => {
		mountLayout(true);
		expect(header()).not.toContain('Sign In');

		const user = { firstName: 'Ada' };
		vi.stubGlobal('Clerk', { client: {}, user, addListener: () => () => undefined });
		await vi.advanceTimersByTimeAsync(200);
		expect(header()).toContain('Ada');
		expect(header()).not.toContain('Sign In');
	});
});
