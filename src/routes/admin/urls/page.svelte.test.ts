import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushSync, mount, tick, unmount } from 'svelte';
import type { ActionResult } from '$app/forms';
import type { ActionData, PageData, SubmitFunction } from './$types';

type DeleteResult = Extract<
	ActionResult<{ success: boolean }, { error: string; retry?: { id: number; shortCode: string } }>,
	{ type: 'success' | 'failure' }
>;

const { respond, update } = vi.hoisted(() => ({
	respond: vi.fn<(submitted: FormData) => Promise<DeleteResult>>(),
	update: vi.fn<(options?: { navigate?: boolean }) => void>()
}));

vi.mock('$app/navigation', () => ({ goto: vi.fn() }));
vi.mock('$app/state', () => ({ page: { url: new URL('https://luiz.dk/admin/urls') } }));
// The real enhance needs a running SvelteKit client; this keeps its order: submit, response, then the page's callback.
vi.mock('$app/forms', () => ({
	enhance: (submit: SubmitFunction) => (form: HTMLFormElement) => {
		form.addEventListener('submit', async (event) => {
			event.preventDefault();
			const formData = new FormData(form);
			const input = { formData, formElement: form } as Parameters<SubmitFunction>[0];
			const done = await submit(input);
			const result = await respond(formData);
			await done?.({
				...input,
				action: new URL('https://luiz.dk/admin/urls?/delete'),
				result,
				update: async (options) => {
					update(options);
					props.form = result.type === 'failure' ? (result.data as ActionData) : null;
				}
			});
		});
	}
}));

import { getToasts, removeToast } from '#lib/stores/toast.svelte.ts';
import AdminUrls from './+page.svelte';

const link = (id: number, shortCode: string): PageData['urls'][number] => ({
	id,
	shortCode,
	originalUrl: `https://example.com/${shortCode}?a=long&query=string`,
	createdAt: new Date(0),
	updatedAt: new Date(0),
	expiresAt: null,
	userId: null
});

const props = $state<{ params: Record<string, never>; data: PageData; form: ActionData }>({
	params: {},
	data: {
		urls: [link(1, 'aaa'), link(2, 'bbb')],
		total: 2,
		page: 1,
		pageSize: 10,
		totalPages: 1,
		owners: {},
		q: '',
		userIdFilter: '',
		anonymous: false,
		clerkPublishableKey: '',
		clerkFrontendApi: '',
		mayBeSignedIn: false
	},
	form: null
});

function find<T extends Element>(selector: string): T {
	const element = document.querySelector<T>(selector);
	if (!element) throw new Error(`Nothing matches ${selector}`);
	return element;
}

const dialog = () => find<HTMLDialogElement>('dialog');
const submitButton = () => find<HTMLButtonElement>('dialog button[type="submit"]');
const rowButton = (shortCode: string) => find<HTMLButtonElement>(`[aria-label="Delete /s/${shortCode}"]`);

async function openDialog(shortCode: string) {
	rowButton(shortCode).click();
	await tick();
}

describe('admin urls delete dialog', () => {
	let page: ReturnType<typeof mount>;
	const scrollIntoView = vi.fn();

	beforeEach(() => {
		// jsdom implements none of these.
		HTMLDialogElement.prototype.showModal = function () {
			this.open = true;
		};
		HTMLDialogElement.prototype.close = function () {
			this.open = false;
		};
		Element.prototype.scrollIntoView = scrollIntoView;

		vi.clearAllMocks();
		props.form = null;
		page = mount(AdminUrls, { target: document.body, props });
		flushSync();
	});

	afterEach(async () => {
		await unmount(page);
		getToasts().forEach((toast) => removeToast(toast.id));
	});

	it('shows the full link and deletes nothing until confirmed', async () => {
		await openDialog('bbb');

		expect(dialog().open).toBe(true);
		expect(dialog().textContent).toContain('Delete /s/bbb?');
		expect(dialog().textContent).toContain('https://example.com/bbb?a=long&query=string');
		expect(respond).not.toHaveBeenCalled();
	});

	it('closes on Cancel without deleting', async () => {
		await openDialog('aaa');
		find<HTMLButtonElement>('dialog button[type="button"]').click();

		expect(dialog().open).toBe(false);
		expect(respond).not.toHaveBeenCalled();
	});

	it('submits the chosen link, then closes and confirms', async () => {
		respond.mockResolvedValue({ type: 'success', status: 200, location: '/admin/urls' });
		await openDialog('bbb');
		submitButton().click();

		await vi.waitFor(() => expect(dialog().open).toBe(false));
		expect(Object.fromEntries(respond.mock.calls[0][0])).toEqual({ id: '2', shortCode: 'bbb' });
		expect(getToasts().map((toast) => toast.message)).toEqual(['Deleted /s/bbb']);
	});

	it('stays on the current search, since the action URL has no filters or page number', async () => {
		respond.mockResolvedValue({ type: 'success', status: 200, location: '/admin/urls' });
		await openDialog('bbb');
		submitButton().click();

		await vi.waitFor(() => expect(update).toHaveBeenCalledWith({ navigate: false }));
	});

	it('scrolls to the error on failure, and Retry submits the same link again', async () => {
		respond.mockResolvedValueOnce({
			type: 'failure',
			status: 500,
			location: '/admin/urls',
			data: { error: '/s/aaa may still redirect.', retry: { id: 1, shortCode: 'aaa' } }
		});
		await openDialog('aaa');
		submitButton().click();

		await vi.waitFor(() => expect(scrollIntoView).toHaveBeenCalled());
		expect(dialog().open).toBe(false);
		expect(find('[role="alert"]').textContent).toContain('/s/aaa may still redirect.');
		expect(getToasts()).toEqual([]);

		respond.mockResolvedValueOnce({ type: 'success', status: 200, location: '/admin/urls' });
		find<HTMLButtonElement>('[role="alert"] button').click();

		await vi.waitFor(() => expect(getToasts().map((toast) => toast.message)).toEqual(['Deleted /s/aaa']));
		expect(Object.fromEntries(respond.mock.calls[1][0])).toEqual({ id: '1', shortCode: 'aaa' });
		expect(document.querySelector('[role="alert"]')).toBeNull();
	});

	it('does not open another confirmation while a delete is running', async () => {
		const response = Promise.withResolvers<DeleteResult>();
		respond.mockReturnValue(response.promise);
		await openDialog('aaa');
		submitButton().click();
		await tick();
		expect(submitButton().disabled).toBe(true);

		dialog().close();
		await openDialog('bbb');
		expect(dialog().open).toBe(false);

		response.resolve({ type: 'success', status: 200, location: '/admin/urls' });
		await vi.waitFor(() => expect(getToasts()).toHaveLength(1));
		await openDialog('bbb');
		expect(dialog().open).toBe(true);
		expect(submitButton().disabled).toBe(false);
	});
});
