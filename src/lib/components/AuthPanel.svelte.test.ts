import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRawSnippet, mount, unmount } from 'svelte';

const { page } = vi.hoisted(() => ({ page: { data: {} } }));
vi.mock('$app/state', () => ({ page }));

import AuthPanel from './AuthPanel.svelte';

const configured = { clerkPublishableKey: 'pk_test', clerkFrontendApi: 'clerk.luiz.dk' };
const children = createRawSnippet(() => ({ render: () => '<form></form>' }));
const onSignedIn = vi.fn();
const form = () => document.querySelector('form');
const alertText = () => document.querySelector('[role="alert"]')?.textContent ?? '';

describe('AuthPanel', () => {
	let component: ReturnType<typeof mount>;

	async function mountPanel(data: typeof configured) {
		page.data = data;
		component = mount(AuthPanel, { target: document.body, props: { onSignedIn, children } });
		await vi.advanceTimersByTimeAsync(0);
	}

	beforeEach(() => {
		vi.clearAllMocks();
		vi.useFakeTimers();
	});

	afterEach(async () => {
		await unmount(component);
		vi.useRealTimers();
		vi.unstubAllGlobals();
	});

	it('shows the form when Clerk is ready', async () => {
		await mountPanel(configured);
		expect(document.body.textContent).toContain('Loading authentication...');
		expect(form()).toBeNull();

		vi.stubGlobal('Clerk', { client: {}, user: null });
		await vi.advanceTimersByTimeAsync(50);
		expect(document.body.textContent).not.toContain('Loading authentication...');
		expect(form()).not.toBeNull();
		expect(onSignedIn).not.toHaveBeenCalled();
	});

	it('tells the page when the visitor is already signed in', async () => {
		vi.stubGlobal('Clerk', { client: {}, user: { id: 'user_1' } });
		await mountPanel(configured);
		expect(onSignedIn).toHaveBeenCalledOnce();
	});

	it('shows an error instead of the form when Clerk does not load', async () => {
		await mountPanel(configured);
		await vi.advanceTimersByTimeAsync(10_000);
		expect(alertText()).toContain('Authentication failed to initialize.');
		expect(form()).toBeNull();
	});

	it.each(['clerkPublishableKey', 'clerkFrontendApi'])('shows an error when %s is not set', async (key) => {
		vi.stubGlobal('Clerk', { client: {}, user: null });
		await mountPanel({ ...configured, [key]: '' });
		expect(alertText()).toBe('Authentication is not configured for this environment.');
		expect(form()).toBeNull();
	});
});
