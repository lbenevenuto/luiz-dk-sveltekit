import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';

vi.mock('$app/state', () => ({ page: { url: new URL('https://luiz.dk/shortener') } }));

import { getToasts, removeToast } from '#lib/stores/toast.svelte.ts';
import Shortener from './+page.svelte';

const LONG_URL = 'https://www.dr.dk/nyheder/indland/2026/a-very-long-link?utm_source=newsletter';

const created = {
	id: 16000000,
	shortUrl: 'https://luiz.dk/s/4kRl0',
	originalUrl: LONG_URL,
	shortCode: '4kRl0',
	expiresAt: null,
	anonymous: true
};

function find<T extends Element>(selector: string): T {
	const element = document.querySelector<T>(selector);
	if (!element) throw new Error(`Nothing matches ${selector}`);
	return element;
}

function type(selector: string, value: string) {
	const input = find<HTMLInputElement>(selector);
	input.value = value;
	input.dispatchEvent(new Event('input', { bubbles: true }));
	input.dispatchEvent(new Event('change', { bubbles: true }));
	flushSync();
}

function submit() {
	find<HTMLFormElement>('form').requestSubmit();
}

describe('shortener page', () => {
	let form: ReturnType<typeof mount>;
	const fetchMock = vi.fn<typeof fetch>();
	const writeText = vi.fn<(text: string) => Promise<void>>();

	beforeEach(() => {
		vi.clearAllMocks();
		vi.stubGlobal('fetch', fetchMock);
		vi.stubGlobal('navigator', { clipboard: { writeText } });
		form = mount(Shortener, { target: document.body });
		flushSync();
	});

	afterEach(async () => {
		await unmount(form);
		vi.unstubAllGlobals();
		getToasts().forEach((toast) => removeToast(toast.id));
	});

	const sentBody = () => JSON.parse(String(fetchMock.mock.calls[0][1]?.body));

	it('sends only the link when the options are empty', async () => {
		fetchMock.mockResolvedValue(Response.json(created));
		type('#url', LONG_URL);
		submit();

		await vi.waitFor(() => expect(document.querySelector('a[href="https://luiz.dk/s/4kRl0"]')).not.toBeNull());
		expect(fetchMock.mock.calls[0][0]).toBe('/api/v1/shorten');
		expect(sentBody()).toEqual({ url: LONG_URL });
	});

	it('sends the custom code and converts the expiry from hours to seconds', async () => {
		fetchMock.mockResolvedValue(Response.json(created));
		type('#url', LONG_URL);
		type('#customCode', ' summer ');
		type('#expiresIn', '24');
		submit();

		await vi.waitFor(() => expect(fetchMock).toHaveBeenCalled());
		expect(sentBody()).toEqual({ url: LONG_URL, customCode: 'summer', expiresIn: 86400 });
	});

	it('sends the values from the moment of submitting when the form changes while signing the request', async () => {
		const token = Promise.withResolvers<string>();
		vi.stubGlobal('Clerk', { session: { getToken: () => token.promise } });
		fetchMock.mockResolvedValue(Response.json(created));
		type('#url', 'https://example.com/first');
		type('#customCode', 'first');
		submit();
		type('#url', 'https://example.com/second');
		type('#customCode', 'second');
		token.resolve('session-token');

		await vi.waitFor(() => expect(fetchMock).toHaveBeenCalled());
		expect(sentBody()).toEqual({ url: 'https://example.com/first', customCode: 'first' });
	});

	it('keeps what was typed and shows the reason when the request is refused', async () => {
		fetchMock.mockResolvedValue(Response.json({ error: 'Custom code "summer" is already taken' }, { status: 409 }));
		type('#url', LONG_URL);
		type('#customCode', 'summer');
		submit();

		await vi.waitFor(() =>
			expect(find('[role="alert"]').textContent).toContain('Custom code "summer" is already taken')
		);
		expect(find<HTMLInputElement>('#url').value).toBe(LONG_URL);
	});

	it('refuses a link over the API limit instead of cutting it short', () => {
		const tooLong = `https://example.com/?q=${'a'.repeat(2048)}&end=1`;
		type('#url', tooLong);
		submit();
		flushSync();

		expect(find<HTMLInputElement>('#url').maxLength).toBe(-1);
		expect(find('[role="alert"]').textContent).toContain('2048 characters');
		expect(fetchMock).not.toHaveBeenCalled();
	});

	it('shows an error when the server answers with something other than JSON', async () => {
		vi.spyOn(console, 'error').mockImplementation(() => undefined);
		fetchMock.mockResolvedValue(new Response('<h1>Bad gateway</h1>', { status: 502 }));
		type('#url', LONG_URL);
		submit();

		await vi.waitFor(() => expect(find('[role="alert"]').textContent).toContain('Please try again'));
	});

	it('clears the form after success and copies the full short link', async () => {
		fetchMock.mockResolvedValue(Response.json(created));
		writeText.mockResolvedValue();
		type('#url', LONG_URL);
		submit();
		await vi.waitFor(() => expect(document.querySelector('[role="status"]')).not.toBeNull());
		expect(find<HTMLInputElement>('#url').value).toBe('');

		find<HTMLButtonElement>('[role="status"] button').click();
		await vi.waitFor(() => expect(getToasts().map((toast) => toast.message)).toEqual(['Copied to clipboard!']));
		expect(writeText).toHaveBeenCalledWith('https://luiz.dk/s/4kRl0');
	});

	it('says so when the browser blocks copying', async () => {
		fetchMock.mockResolvedValue(Response.json(created));
		writeText.mockRejectedValue(new DOMException('Write permission denied.', 'NotAllowedError'));
		type('#url', LONG_URL);
		submit();
		await vi.waitFor(() => expect(document.querySelector('[role="status"]')).not.toBeNull());

		find<HTMLButtonElement>('[role="status"] button').click();
		await vi.waitFor(() => expect(getToasts().map((toast) => toast.type)).toEqual(['error']));
	});
});
