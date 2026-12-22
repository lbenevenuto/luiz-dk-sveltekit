import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import LineChart from './LineChart.svelte';

const week = (count: number) =>
	Array.from({ length: 7 }, (_, i) => ({ date: `2026-12-${String(i + 10).padStart(2, '0')}`, count }));

describe('LineChart', () => {
	let chart: ReturnType<typeof mount> | undefined;

	beforeEach(() => {
		// jsdom has no layout, and LayerCake draws nothing at size zero.
		vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(600);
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

	function draw(count: number) {
		chart = mount(LineChart, { target: document.body, props: { data: week(count) } });
		flushSync();
		const baseline = document.querySelector('.x-axis line')?.getAttribute('y1');
		const points = [...document.querySelectorAll('circle')].map((point) => point.getAttribute('cy'));
		return { baseline, points };
	}

	it('draws a period without clicks on the baseline', () => {
		const { baseline, points } = draw(0);
		expect(points).toEqual(Array(7).fill(baseline));
	});

	it('draws the highest day at the top', () => {
		expect(draw(12).points).toEqual(Array(7).fill('0'));
	});

	it('redraws when the data changes', () => {
		const props = $state({ data: week(12) });
		chart = mount(LineChart, { target: document.body, props });
		flushSync();

		props.data = week(0).slice(0, 3);
		flushSync();

		const baseline = document.querySelector('.x-axis line')?.getAttribute('y1');
		expect([...document.querySelectorAll('circle')].map((point) => point.getAttribute('cy'))).toEqual(
			Array(3).fill(baseline)
		);
	});

	it('shows the day under the pointer', () => {
		draw(12);
		const overlay = document.querySelector('.inset-0');

		overlay?.dispatchEvent(new MouseEvent('mousemove', { bubbles: true, clientX: 1, clientY: 50 }));
		flushSync();
		expect(overlay?.textContent).toContain('Clicks: 12');

		overlay?.dispatchEvent(new MouseEvent('mouseleave'));
		flushSync();
		expect(overlay?.textContent.trim()).toBe('');
	});
});
