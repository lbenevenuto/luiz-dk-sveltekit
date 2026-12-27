import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';

const { goto } = vi.hoisted(() => ({ goto: vi.fn() }));
vi.mock('$app/env', () => ({ browser: true }));
vi.mock('$app/navigation', () => ({ goto }));
vi.mock('$app/paths', () => ({ resolve: (path: string) => path }));
vi.mock('$app/state', () => ({
	page: {
		url: new URL('https://luiz.dk/register'),
		data: { clerkPublishableKey: 'pk_test', clerkFrontendApi: 'clerk.luiz.dk' }
	}
}));

import Register from './+page.svelte';

const setActive = vi.fn();
const assign = vi.fn();

async function submit(values: Record<string, string>) {
	for (const [selector, value] of Object.entries(values)) {
		for (const input of document.querySelectorAll<HTMLInputElement>(selector)) {
			input.value = value;
			input.dispatchEvent(new Event('input', { bubbles: true }));
		}
	}
	flushSync();
	document.querySelector('form')?.requestSubmit();
	await vi.advanceTimersByTimeAsync(0);
}

describe('register page', () => {
	let component: ReturnType<typeof mount>;

	beforeEach(async () => {
		vi.resetAllMocks();
		vi.useFakeTimers();
		const signUp = {
			prepareEmailAddressVerification: async () => undefined,
			attemptEmailAddressVerification: async () => ({ status: 'complete', createdSessionId: 'sess_1' })
		};
		vi.stubGlobal('location', { assign });
		vi.stubGlobal('Clerk', { client: { signUp: { create: async () => signUp } }, user: null, setActive });
		component = mount(Register, { target: document.body });
		await vi.advanceTimersByTimeAsync(0);
		await submit({ 'input[type="email"]': 'ada@example.com', 'input[type="password"]': 'correct horse battery' });
	});

	afterEach(async () => {
		await unmount(component);
		vi.useRealTimers();
		vi.unstubAllGlobals();
	});

	it('sends a visitor who is already signed in home', async () => {
		await unmount(component);
		vi.stubGlobal('Clerk', { client: {}, user: { id: 'user_1' } });
		component = mount(Register, { target: document.body });
		await vi.advanceTimersByTimeAsync(0);
		expect(goto).toHaveBeenCalledExactlyOnceWith('/');
	});

	it('signs in and goes home after the email is verified', async () => {
		await submit({ 'input[type="text"]': '123456' });
		expect(setActive).toHaveBeenCalledWith({ session: 'sess_1' });
		expect(goto).toHaveBeenCalledWith('/');
		expect(assign).not.toHaveBeenCalled();
	});

	it('loads the home page when Clerk cannot activate the new session', async () => {
		setActive.mockRejectedValue({ status: 500, errors: [{ code: 'internal_clerk_error', message: 'Oops' }] });
		await submit({ 'input[type="text"]': '123456' });
		expect(assign).toHaveBeenCalledWith('/');
		expect(goto).not.toHaveBeenCalled();
		expect(document.querySelector('[role="alert"]')).toBeNull();
	});
});
