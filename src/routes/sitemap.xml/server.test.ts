import { describe, expect, it, vi } from 'vitest';

vi.mock('cloudflare:workers', () => ({ env: { BASE_URL: 'https://luiz.dk' } }));

import { GET } from './+server';

describe('GET /sitemap.xml', () => {
	it('lists the luiz.dk addresses on every host', async () => {
		const url = new URL('https://luiz-dk-sveltekit.pages.dev/sitemap.xml');
		const response = await GET({ url } as Parameters<typeof GET>[0]);
		const addresses = [...(await response.text()).matchAll(/<loc>(.*?)<\/loc>/g)].map(([, address]) => address);

		expect(addresses).toEqual(['https://luiz.dk/', 'https://luiz.dk/shortener', 'https://luiz.dk/about']);
	});
});
