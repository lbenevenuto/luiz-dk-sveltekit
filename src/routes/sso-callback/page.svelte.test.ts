import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mount, unmount } from 'svelte';

const { goto } = vi.hoisted(() => ({ goto: vi.fn() }));
vi.mock('$app/env', () => ({ browser: true }));
vi.mock('$app/navigation', () => ({ goto }));

import SsoCallback from './+page.svelte';

const setActive = vi.fn();
const alertText = () => document.querySelector('[role="alert"]')?.textContent ?? '';

function setClerk(overrides: object) {
	const client = { signedInSessions: [], signIn: {}, signUp: {} };
	vi.stubGlobal('Clerk', { client, session: null, user: null, setActive, ...overrides });
}

// Clerk calls `navigate` with a page of its hosted portal when the sign-in did not finish.
const unfinished = async (_params: object, navigate: (to: string) => Promise<void> | void) => {
	await navigate('https://accounts.luiz.dk/sign-up');
};

describe('sso callback page', () => {
	let component: ReturnType<typeof mount>;

	beforeEach(() => {
		vi.clearAllMocks();
		vi.useFakeTimers();
		goto.mockRejectedValue(new Error('Cannot use `goto` with an external URL'));
		window.history.replaceState(null, '', '/sso-callback?redirect_url=/dashboard');
		component = mount(SsoCallback, { target: document.body });
	});

	afterEach(async () => {
		await unmount(component);
		vi.useRealTimers();
		vi.unstubAllGlobals();
	});

	it.each([
		[
			'sign-up',
			{ signUp: { verifications: { externalAccount: { error: { code: 'oauth_access_denied' } } } }, signIn: {} }
		],
		['sign-in', { signUp: {}, signIn: { firstFactorVerification: { error: { code: 'oauth_access_denied' } } } }]
	])('says so at once when the visitor cancels a %s', async (_label, client) => {
		setClerk({ client, handleRedirectCallback: unfinished });
		await vi.advanceTimersByTimeAsync(200);
		expect(alertText()).toContain('Access was not granted');
		expect(document.querySelector('a')?.getAttribute('href')).toBe('/login?redirect_url=%2Fdashboard');
	});

	it('shows the reason when Clerk refuses the account', async () => {
		const refused = { errors: [{ code: 'not_allowed_access', message: 'This email is not allowed.' }] };
		setClerk({ handleRedirectCallback: vi.fn().mockRejectedValue(refused) });
		await vi.advanceTimersByTimeAsync(5000);
		expect(alertText()).toContain('This email is not allowed.');
	});

	it('continues when Clerk created the session but failed to activate it', async () => {
		const replace = vi.fn();
		vi.stubGlobal('location', { search: '?redirect_url=/dashboard', replace });
		setClerk({
			client: { signedInSessions: [{ id: 'sess_1' }], signIn: {}, signUp: {} },
			handleRedirectCallback: vi.fn().mockRejectedValue({ status: 500, errors: [{ code: 'internal_clerk_error' }] })
		});
		await vi.advanceTimersByTimeAsync(5000);
		expect(replace).toHaveBeenCalledWith('/dashboard');
		expect(alertText()).toBe('');
	});

	it('activates the session when the sign-in finished', async () => {
		setClerk({ session: { id: 'sess_1' }, handleRedirectCallback: vi.fn().mockResolvedValue(undefined) });
		await vi.advanceTimersByTimeAsync(200);
		expect(setActive).toHaveBeenCalledWith({ session: 'sess_1' });
		expect(alertText()).toBe('');
	});
});
