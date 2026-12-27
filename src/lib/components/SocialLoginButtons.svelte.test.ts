import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';

vi.mock('$app/env', () => ({ browser: true }));

import SocialLoginButtons from './SocialLoginButtons.svelte';

const signUp = vi.fn();
const signIn = vi.fn();
const alertText = () => document.querySelector('[role="alert"]')?.textContent ?? '';

function clickGoogle() {
	const button = [...document.querySelectorAll('button')].find((b) => b.textContent?.includes('Google'));
	button?.click();
}

describe('SocialLoginButtons', () => {
	let component: ReturnType<typeof mount>;

	beforeEach(() => {
		vi.clearAllMocks();
		window.location.hash = '';
		vi.stubGlobal('Clerk', { client: { signUp: { create: signUp }, signIn: { create: signIn } } });
		component = mount(SocialLoginButtons, { target: document.body });
	});

	afterEach(async () => {
		await unmount(component);
		vi.unstubAllGlobals();
	});

	it('shows why the sign-in could not start', async () => {
		signUp.mockRejectedValue({ errors: [{ code: 'too_many_requests', message: 'Too many requests.' }] });
		clickGoogle();
		await vi.waitFor(() => expect(alertText()).toContain('Too many requests.'));
	});

	it('shows why an existing user could not sign in', async () => {
		signUp.mockRejectedValue({ errors: [{ code: 'external_account_exists' }] });
		signIn.mockRejectedValue({ errors: [{ code: 'user_locked', message: 'Your account is locked.' }] });
		clickGoogle();
		await vi.waitFor(() => expect(alertText()).toContain('Your account is locked.'));
	});

	it('tells Clerk which page the provider has to return to', async () => {
		await unmount(component);
		component = mount(SocialLoginButtons, { target: document.body, props: { redirectTo: '/dashboard?days=30' } });
		signUp.mockRejectedValue({ errors: [{ code: 'external_account_exists' }] });
		signIn.mockResolvedValue({
			firstFactorVerification: { externalVerificationRedirectURL: new URL('#google', window.location.href) }
		});
		clickGoogle();
		await vi.waitFor(() => expect(window.location.hash).toBe('#google'));

		const redirectUrl = `${window.location.origin}/sso-callback?redirect_url=%2Fdashboard%3Fdays%3D30`;
		expect(signUp).toHaveBeenCalledExactlyOnceWith({ strategy: 'oauth_google', redirectUrl });
		expect(signIn).toHaveBeenCalledExactlyOnceWith({ strategy: 'oauth_google', redirectUrl });
	});

	it('shows an error when Clerk gives no provider address', async () => {
		signUp.mockResolvedValue({ verifications: { externalAccount: { externalVerificationRedirectURL: null } } });
		clickGoogle();
		await vi.waitFor(() => expect(alertText()).toContain('An error occurred'));
	});

	it('names the chosen provider as connecting and locks both buttons', async () => {
		signUp.mockReturnValue(new Promise(() => undefined));
		clickGoogle();
		flushSync();
		const buttons = [...document.querySelectorAll('button')];
		expect(buttons.map((b) => b.textContent?.trim())).toEqual(['Continue with GitHub', 'Connecting…']);
		expect(buttons.map((b) => b.disabled)).toEqual([true, true]);
	});

	it('asks Clerk for GitHub and unlocks both buttons when that fails', async () => {
		signUp.mockRejectedValue({ errors: [{ code: 'too_many_requests', message: 'Too many requests.' }] });
		[...document.querySelectorAll('button')].find((b) => b.textContent?.includes('GitHub'))?.click();
		await vi.waitFor(() => expect(alertText()).toContain('Too many requests.'));
		expect(signUp).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ strategy: 'oauth_github' }));
		expect(document.querySelectorAll('button:disabled')).toHaveLength(0);
	});

	it('shows the Google button with the logo colors and text that Google requires', () => {
		const google = [...document.querySelectorAll('button')].find((b) => b.textContent?.includes('Google'));
		const colors = [...(google?.querySelectorAll('svg path') ?? [])].map((path) => path.getAttribute('fill'));
		expect(colors).toEqual(['#EA4335', '#4285F4', '#FBBC05', '#34A853']);
		expect(google?.textContent?.trim()).toBe('Continue with Google');
	});

	it('goes to the provider without an error', async () => {
		signUp.mockResolvedValue({ verifications: { externalAccount: { externalVerificationRedirectURL: '#google' } } });
		clickGoogle();
		await vi.waitFor(() => expect(window.location.hash).toBe('#google'));
		expect(alertText()).toBe('');
	});

	it('unlocks the buttons when the visitor returns with the Back button', async () => {
		signUp.mockResolvedValue({ verifications: { externalAccount: { externalVerificationRedirectURL: '#google' } } });
		clickGoogle();
		await vi.waitFor(() => expect(window.location.hash).toBe('#google'));
		window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
		flushSync();
		expect(document.querySelectorAll('button:disabled')).toHaveLength(0);
	});

	it('has one place where Clerk can show its bot check', () => {
		expect(document.querySelectorAll('#clerk-captcha')).toHaveLength(1);
	});
});
