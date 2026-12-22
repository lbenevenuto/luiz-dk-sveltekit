import { afterEach, describe, expect, it, vi } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import type { SubmitFunction } from './$types';

const { update } = vi.hoisted(() => ({ update: vi.fn<(options?: { navigate?: boolean }) => Promise<void>>() }));

// The real enhance needs a running SvelteKit client; this only runs the page's callback after a submit.
vi.mock('$app/forms', () => ({
	enhance: (form: HTMLFormElement, submit?: SubmitFunction) => {
		form.addEventListener('submit', async (event) => {
			event.preventDefault();
			const input = { formData: new FormData(form), formElement: form } as Parameters<SubmitFunction>[0];
			const done = await submit?.(input);
			await done?.({
				...input,
				action: new URL('https://luiz.dk/admin/users?/setRole'),
				result: { type: 'success', status: 200, data: { success: true }, location: '/admin/users' },
				update
			});
		});
	}
}));

import AdminUsers from './+page.svelte';

describe('admin users page', () => {
	let page: ReturnType<typeof mount>;

	afterEach(() => unmount(page));

	it.each(['admin', 'user'])('stays on the current page after changing the role of an %s', async (role) => {
		update.mockClear();
		page = mount(AdminUsers, {
			target: document.body,
			props: {
				params: {},
				data: {
					users: [
						{
							id: 'user_1',
							isCurrentUser: false,
							firstName: null,
							lastName: null,
							email: 'other@example.com',
							role,
							createdAt: 0
						}
					],
					total: 101,
					page: 2,
					totalPages: 2,
					clerkPublishableKey: '',
					clerkFrontendApi: '',
					mayBeSignedIn: false
				},
				form: null
			}
		});
		flushSync();

		document.querySelector<HTMLButtonElement>('form button')?.click();

		await vi.waitFor(() => expect(update).toHaveBeenCalledWith({ navigate: false }));
	});
});
