import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';

const { goto } = vi.hoisted(() => ({ goto: vi.fn() }));
vi.mock('$app/env', () => ({ browser: true }));
vi.mock('$app/navigation', () => ({ goto }));
vi.mock('$app/paths', () => ({ resolve: (path: string) => path }));
vi.mock('$app/state', () => ({
	page: {
		url: new URL('https://luiz.dk/login?redirect_url=/dashboard'),
		data: { clerkPublishableKey: 'pk_test', clerkFrontendApi: 'clerk.luiz.dk' }
	}
}));

import Login from './+page.svelte';

const attemptFirstFactor = vi.fn();
const prepareSecondFactor = vi.fn();
const attemptSecondFactor = vi.fn();
const setActive = vi.fn();
const heading = () => document.querySelector('h1')?.textContent?.trim();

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

describe('login page', () => {
	let component: ReturnType<typeof mount>;

	beforeEach(async () => {
		vi.resetAllMocks();
		vi.useFakeTimers();
		goto.mockResolvedValue(undefined);
		vi.stubGlobal('Clerk', {
			client: { signIn: { create: async () => ({ attemptFirstFactor }) } },
			user: null,
			setActive
		});
		component = mount(Login, { target: document.body });
		await vi.advanceTimersByTimeAsync(0);
	});

	afterEach(async () => {
		await unmount(component);
		vi.useRealTimers();
		vi.unstubAllGlobals();
	});

	it('sends a visitor who is already signed in to the page they asked for', async () => {
		await unmount(component);
		vi.stubGlobal('Clerk', { client: {}, user: { id: 'user_1' } });
		component = mount(Login, { target: document.body });
		await vi.advanceTimersByTimeAsync(0);
		expect(goto).toHaveBeenCalledExactlyOnceWith('/dashboard');
	});

	// Clerk answers needs_client_trust instead of needs_second_factor when only the device is new.
	it.each(['needs_second_factor', 'needs_client_trust'])('asks for the emailed code on %s', async (status) => {
		attemptFirstFactor.mockResolvedValue({
			status,
			supportedSecondFactors: [{ strategy: 'email_code', emailAddressId: 'idn_1' }],
			prepareSecondFactor,
			attemptSecondFactor
		});
		attemptSecondFactor.mockResolvedValue({ status: 'complete', createdSessionId: 'sess_1' });

		fill('input[type="email"]', 'ada@example.com');
		fill('input[type="password"]', 'correct horse battery');
		await submit();
		expect(heading()).toBe('Verify Your Identity');
		expect(prepareSecondFactor).toHaveBeenCalledWith({ strategy: 'email_code', emailAddressId: 'idn_1' });

		fill('input[type="text"]', '123456');
		await submit();
		expect(attemptSecondFactor).toHaveBeenCalledWith({ strategy: 'email_code', code: '123456' });
		expect(setActive).toHaveBeenCalledWith({ session: 'sess_1' });
		expect(goto).toHaveBeenCalledWith('/dashboard');
	});

	it.each(['password', 'emailed code'])('loads the destination when activation fails after the %s', async (last) => {
		const assign = vi.fn();
		vi.stubGlobal('location', { assign });
		setActive.mockRejectedValue({ status: 500, errors: [{ code: 'internal_clerk_error', message: 'Oops' }] });
		const complete = { status: 'complete', createdSessionId: 'sess_1' };
		const supportedSecondFactors = [{ strategy: 'email_code', emailAddressId: 'idn_1' }];
		attemptSecondFactor.mockResolvedValue(complete);
		attemptFirstFactor.mockResolvedValue(
			last === 'password'
				? complete
				: { status: 'needs_client_trust', supportedSecondFactors, prepareSecondFactor, attemptSecondFactor }
		);

		fill('input[type="email"]', 'ada@example.com');
		fill('input[type="password"]', 'correct horse battery');
		await submit();
		if (last === 'emailed code') {
			fill('input[type="text"]', '123456');
			await submit();
		}

		expect(assign).toHaveBeenCalledWith('/dashboard');
		expect(goto).not.toHaveBeenCalled();
		expect(document.querySelector('[role="alert"]')).toBeNull();
	});
});
