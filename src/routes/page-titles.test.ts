import { describe, expect, it, vi } from 'vitest';
import { createRawSnippet } from 'svelte';
import { render } from 'svelte/server';

vi.mock('$app/state', () => ({
	page: { url: new URL('https://luiz.dk/admin/%75sers?page=2'), route: { id: '/admin/users' } }
}));

import AdminLayout from './admin/+layout.svelte';
import Dashboard from './dashboard/+page.svelte';
import SsoCallback from './sso-callback/+page.svelte';

describe('page titles', () => {
	it('names the open tab on the admin pages', () => {
		const children = createRawSnippet(() => ({ render: () => '<p></p>' }));
		expect(render(AdminLayout, { props: { children } }).head).toContain('<title>Users - luiz.dk</title>');
	});

	it('names the dashboard', () => {
		const data = {
			clerkPublishableKey: '',
			clerkFrontendApi: '',
			mayBeSignedIn: true,
			days: 7,
			streamed: { charts: Promise.resolve({ charts: undefined }) },
			filterUser: { id: 'user_1' }
		};
		expect(render(Dashboard, { props: { data } }).head).toContain('<title>My Dashboard - luiz.dk</title>');
	});

	it('names the page that finishes a sign-in', () => {
		expect(render(SsoCallback).head).toContain('<title>Signing in - luiz.dk</title>');
	});
});
