<script lang="ts">
	import { formatDateShort } from '#lib/utils/date.ts';
	import { formatNumber } from '#lib/utils/format.ts';
	import { layerCake } from './context';

	interface Props {
		formatDate?: (d: Date) => string;
		formatValue?: (v: number) => string;
		label?: string;
	}

	let { formatDate = formatDateShort, formatValue = formatNumber, label = 'Clicks' }: Props = $props();

	const chart = layerCake<{ date: Date; value: number }>();

	let hoveredIndex: number | null = $state(null);

	function handleMouseMove(e: MouseEvent) {
		const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
		const mouseX = e.clientX - rect.left;

		let closestIndex = 0;
		let closestDist = Infinity;

		for (let i = 0; i < chart.data.length; i++) {
			const dist = Math.abs(chart.xGet(chart.data[i]) - mouseX);
			if (dist < closestDist) {
				closestDist = dist;
				closestIndex = i;
			}
		}

		hoveredIndex = closestDist < 40 ? closestIndex : null;
	}

	function handleMouseLeave() {
		hoveredIndex = null;
	}

	const tooltipX = $derived(hoveredIndex !== null ? chart.xGet(chart.data[hoveredIndex]) : 0);
	const tooltipY = $derived(hoveredIndex !== null ? chart.yGet(chart.data[hoveredIndex]) : 0);
	const tooltipPoint = $derived(hoveredIndex !== null ? chart.data[hoveredIndex] : null);

	const opensLeft = $derived(tooltipX > chart.width / 2);
	const tooltipLeft = $derived(tooltipX + (opensLeft ? -12 : 12));
	const tooltipTop = $derived(Math.max(0, tooltipY - 50));
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="absolute inset-0" onmousemove={handleMouseMove} onmouseleave={handleMouseLeave}>
	{#if tooltipPoint}
		<div class="pointer-events-none absolute top-0 h-full border-l border-muted" style="left: {tooltipX}px;"></div>
		<div
			class="pointer-events-none absolute size-3 -translate-1/2 rounded-full bg-accent ring-2 ring-panel"
			style="left: {tooltipX}px; top: {tooltipY}px;"
		></div>
		<div
			class="pointer-events-none absolute z-10 rounded-md bg-raised px-3 py-2 text-xs whitespace-nowrap text-ink {opensLeft
				? '-translate-x-full'
				: ''}"
			style="left: {tooltipLeft}px; top: {tooltipTop}px;"
		>
			<div>{formatDate(tooltipPoint.date)}</div>
			<div class="font-bold">{label}: {formatValue(tooltipPoint.value)}</div>
		</div>
	{/if}
</div>
