import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import BarChart from './BarChart.svelte';

describe('BarChart', () => {
	let chart: ReturnType<typeof mount> | undefined;

	beforeEach(() => {
		// jsdom has no layout, and LayerCake draws nothing at size zero.
		vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(400);
		vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(300);
		vi.stubGlobal(
			'ResizeObserver',
			class {
				observe() {}
				unobserve() {}
				disconnect() {}
			}
		);
	});

	afterEach(async () => {
		if (chart) await unmount(chart);
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
	});

	it('labels each bar, caps its thickness and never draws a tiny one backwards', () => {
		const data = [
			{ label: 'DK', value: 1000 },
			{ label: 'DE', value: 1 }
		];
		chart = mount(BarChart, { target: document.body, props: { data } });
		flushSync();

		const text = document.body.textContent;
		expect(text).toContain('DK');
		expect(text).toContain((1000).toLocaleString());

		const bars = [...document.querySelectorAll('path')].map((path) => path.getAttribute('d') ?? '');
		// 400 wide less 120 of padding: the longest bar spans 280, with a 4px corner and 24px thickness.
		expect(bars[0]).toMatch(/h276a4,4 0 0 1 4,4v16a/);
		expect(bars[1]).toMatch(/h0a0\.28,0\.28 /);
	});
});
