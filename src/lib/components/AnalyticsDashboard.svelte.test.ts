import { describe, expect, it, vi } from 'vitest';
import { mount, unmount } from 'svelte';
import AnalyticsDashboard from './AnalyticsDashboard.svelte';

describe('AnalyticsDashboard', () => {
	it('says when there are no statistics instead of leaving the space empty', async () => {
		vi.stubGlobal('fetch', async () => Response.json({ rows: [], totalRows: 0, page: 1, pageSize: 10, totalPages: 0 }));
		const component = mount(AnalyticsDashboard, {
			target: document.body,
			props: { data: { days: 7, streamed: { charts: Promise.resolve({}) } } }
		});

		await vi.waitFor(() => expect(document.body.textContent).toContain('There are no statistics to show yet.'));

		await unmount(component);
		vi.unstubAllGlobals();
	});
});
