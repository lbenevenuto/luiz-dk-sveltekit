import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';

const { goto } = vi.hoisted(() => ({ goto: vi.fn() }));
vi.mock('$app/env', () => ({ browser: true }));
vi.mock('$app/navigation', () => ({ goto }));
vi.mock('$app/paths', () => ({ resolve: (path: string) => path }));
vi.mock('$app/state', () => ({
	page: {
		url: new URL('https://luiz.dk/forgot-password'),
		data: { clerkPublishableKey: 'pk_test', clerkFrontendApi: 'clerk.luiz.dk' }
	}
}));

import ForgotPassword from './+page.svelte';

const prepareFirstFactor = vi.fn();
const attemptFirstFactor = vi.fn();
const setActive = vi.fn();
const text = () => document.body.textContent ?? '';

function fill(selector: string, value: string) {
	for (const input of document.querySelectorAll<HTMLInputElement>(selector)) {
		input.value = value;
		input.dispatchEvent(new Event('input', { bubbles: true }));
	}
	flushSync();
}

async function submit() {
	document.querySelector('form')?.requestSubmit();
	await vi.advanceTimersByTimeAsync(0);
}

describe('forgot password page', () => {
	let component: ReturnType<typeof mount>;

	beforeEach(async () => {
		vi.resetAllMocks();
		vi.useFakeTimers();
		const supportedFirstFactors = [{ strategy: 'reset_password_email_code', emailAddressId: 'idn_1' }];
		const create = async () => ({ supportedFirstFactors, prepareFirstFactor, attemptFirstFactor });
		vi.stubGlobal('Clerk', { client: { signIn: { create } }, user: null, setActive });
		component = mount(ForgotPassword, { target: document.body });
		await vi.advanceTimersByTimeAsync(0);
		fill('input[type="email"]', 'ada@example.com');
		await submit();
	});

	afterEach(async () => {
		await unmount(component);
		vi.useRealTimers();
		vi.unstubAllGlobals();
	});

	async function resend() {
		[...document.querySelectorAll('button')].find((b) => b.textContent?.includes('Resend'))?.click();
		await vi.advanceTimersByTimeAsync(0);
	}

	async function setNewPassword() {
		fill('input[type="text"]', '123456');
		await submit();
		fill('input[type="password"]', 'correct horse battery');
		await submit();
	}

	it('sends a visitor who is already signed in home', async () => {
		await unmount(component);
		vi.stubGlobal('Clerk', { client: {}, user: { id: 'user_1' } });
		component = mount(ForgotPassword, { target: document.body });
		await vi.advanceTimersByTimeAsync(0);
		expect(goto).toHaveBeenCalledExactlyOnceWith('/');
	});

	it('confirms that the code was sent again', async () => {
		await resend();
		expect(prepareFirstFactor).toHaveBeenCalledTimes(2);
		expect(document.querySelector('[role="status"]')?.textContent).toContain('We sent a new code');
	});

	it('does not confirm when sending the code again fails', async () => {
		prepareFirstFactor.mockRejectedValue({ errors: [{ message: 'Too many requests.' }] });
		await resend();
		expect(text()).toContain('Too many requests.');
		expect(text()).not.toContain('We sent a new code');
	});

	it('signs in and goes home after the reset', async () => {
		attemptFirstFactor.mockResolvedValue({ status: 'complete', createdSessionId: 'sess_1' });
		await setNewPassword();
		await vi.advanceTimersByTimeAsync(2000);
		expect(setActive).toHaveBeenCalledWith({ session: 'sess_1' });
		expect(goto).toHaveBeenCalledWith('/');
	});

	it('loads the home page when activation fails after the reset', async () => {
		const assign = vi.fn();
		vi.stubGlobal('location', { assign });
		setActive.mockRejectedValue({ status: 500, errors: [{ code: 'internal_clerk_error', message: 'Oops' }] });
		attemptFirstFactor.mockResolvedValue({ status: 'complete', createdSessionId: 'sess_1' });
		await setNewPassword();
		expect(assign).toHaveBeenCalledWith('/');
		expect(document.querySelector('[role="alert"]')).toBeNull();
	});

	it('goes to login when Clerk wants another check after the reset', async () => {
		attemptFirstFactor.mockResolvedValue({ status: 'needs_second_factor' });
		await setNewPassword();
		expect(text()).toContain('Sign in with your new password');
		await vi.advanceTimersByTimeAsync(2000);
		expect(goto).toHaveBeenCalledWith('/login');
	});

	it('lets the visitor correct a wrong code', async () => {
		attemptFirstFactor
			.mockRejectedValueOnce({ errors: [{ code: 'form_code_incorrect', message: 'is incorrect' }] })
			.mockResolvedValue({ status: 'complete', createdSessionId: 'sess_1' });
		await setNewPassword();
		expect(text()).toContain('Incorrect reset code. Please try again.');
		fill('input[type="text"]', '654321');
		await submit();
		expect(attemptFirstFactor).toHaveBeenLastCalledWith(expect.objectContaining({ code: '654321' }));
		expect(text()).toContain('Password Reset Complete');
	});

	it('drops the note about the new code when a later attempt fails', async () => {
		attemptFirstFactor.mockRejectedValue({ errors: [{ code: 'verification_expired', message: 'expired' }] });
		await resend();
		await setNewPassword();
		expect(document.querySelector('[role="alert"]')?.textContent).toContain('expired');
		expect(text()).not.toContain('We sent a new code');
	});
});
