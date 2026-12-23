import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mount, unmount } from 'svelte';

const { goto } = vi.hoisted(() => ({ goto: vi.fn() }));
vi.mock('$app/env', () => ({ browser: true }));
vi.mock('$app/navigation', () => ({ goto }));
vi.mock('$app/paths', () => ({ resolve: (path: string) => path }));
vi.mock('$app/state', () => ({ page: { url: new URL('https://luiz.dk/profile') } }));

import Profile from './+page.svelte';

const mountUserProfile = vi.fn();

// Clerk's script sets `window.Clerk` first; `client` and `user` arrive later, once it has loaded.
function setClerk(state: { client?: object; user?: object }) {
	vi.stubGlobal('Clerk', { ...state, mountUserProfile, unmountUserProfile: vi.fn() });
}

describe('profile page', () => {
	let component: ReturnType<typeof mount>;

	beforeEach(() => {
		vi.clearAllMocks();
		vi.useFakeTimers();
	});

	afterEach(async () => {
		await unmount(component);
		vi.useRealTimers();
		vi.unstubAllGlobals();
	});

	it('waits for Clerk to load before showing the profile', async () => {
		setClerk({});
		component = mount(Profile, { target: document.body });
		await vi.advanceTimersByTimeAsync(6000);
		expect(goto).not.toHaveBeenCalled();
		expect(mountUserProfile).not.toHaveBeenCalled();

		setClerk({ client: {}, user: { id: 'user_1' } });
		await vi.advanceTimersByTimeAsync(200);
		expect(goto).not.toHaveBeenCalled();
		expect(mountUserProfile).toHaveBeenCalledOnce();
	});

	it('sends signed-out visitors to login and back', async () => {
		setClerk({ client: {} });
		component = mount(Profile, { target: document.body });
		await vi.advanceTimersByTimeAsync(200);
		expect(goto).toHaveBeenCalledWith('/login?redirect_url=/profile');
		expect(mountUserProfile).not.toHaveBeenCalled();
	});

	it('shows an error when the Clerk components did not load', async () => {
		mountUserProfile.mockImplementationOnce(() => {
			throw new Error('Clerk was not loaded with Ui components');
		});
		setClerk({ client: {}, user: { id: 'user_1' } });
		component = mount(Profile, { target: document.body });
		await vi.advanceTimersByTimeAsync(200);
		expect(document.querySelector('[role="alert"]')?.textContent).toContain('could not be loaded');
		expect(document.body.textContent).not.toContain('Loading profile');
	});

	it('shows an error when Clerk never loads', async () => {
		component = mount(Profile, { target: document.body });
		await vi.advanceTimersByTimeAsync(11_000);
		expect(document.querySelector('[role="alert"]')?.textContent).toContain('could not be loaded');
	});
});
