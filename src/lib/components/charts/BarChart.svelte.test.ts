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

	it('redraws when the data changes', () => {
		const props = $state({ data: [{ label: 'DK', value: 1000 }] });
		chart = mount(BarChart, { target: document.body, props });
		flushSync();

		props.data = [
			{ label: 'SE', value: 5 },
			{ label: 'NO', value: 10 }
		];
		flushSync();

		expect([...document.querySelectorAll('.y-axis text')].map((label) => label.textContent.trim())).toEqual([
			'SE',
			'NO'
		]);
		const bars = [...document.querySelectorAll('path')].map((path) => path.getAttribute('d') ?? '');
		expect(bars).toHaveLength(2);
		expect(bars[1]).toMatch(/h276a4,4 0 0 1 4,4v16a/);
	});

	it('names the bar under the pointer and dims the others', () => {
		const data = [
			{ label: 'DK', value: 1000 },
			{ label: 'DE', value: 1 }
		];
		chart = mount(BarChart, { target: document.body, props: { data } });
		flushSync();

		const overlay = document.querySelector('.inset-0');
		// 300 tall for two bands: y 200 is in the second one.
		overlay?.dispatchEvent(new MouseEvent('mousemove', { bubbles: true, clientX: 20, clientY: 200 }));
		flushSync();
		expect(overlay?.textContent).toContain('DE');
		expect([...document.querySelectorAll('path')].map((path) => path.getAttribute('opacity'))).toEqual(['0.4', '1']);

		overlay?.dispatchEvent(new MouseEvent('mouseleave'));
		flushSync();
		expect(overlay?.textContent.trim()).toBe('');
	});
});
