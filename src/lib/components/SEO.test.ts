import { describe, it, expect, vi } from 'vitest';
import { render } from 'svelte/server';

vi.mock('$app/state', () => ({
	page: { url: new URL('https://luiz-dk-sveltekit.pages.dev/about?utm_source=newsletter') }
}));

import SEO from './SEO.svelte';

describe('SEO', () => {
	it('names the luiz.dk address, without the query string, on every host', () => {
		const { head } = render(SEO, { props: { title: 'About' } });
		expect(head).toContain('<link rel="canonical" href="https://luiz.dk/about"/>');
		expect(head).toContain('<meta property="og:url" content="https://luiz.dk/about"/>');
	});
});
