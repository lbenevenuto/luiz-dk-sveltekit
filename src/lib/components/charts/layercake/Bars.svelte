<script lang="ts">
	import { formatNumber } from '#lib/utils/format.ts';
	import { layerCake } from './context';

	const chart = layerCake<{ label: string; value: number }>();

	interface Props {
		radius?: number;
		bandPadding?: number;
		showValues?: boolean;
		hoveredIndex?: number | null;
		onhover?: (index: number | null) => void;
	}

	let { radius = 4, bandPadding = 0.2, showValues = true, hoveredIndex = null, onhover }: Props = $props();

	const MAX_BAR_HEIGHT = 24;

	const bandwidth = $derived(chart.yScale.bandwidth?.() ?? MAX_BAR_HEIGHT);
	const barHeight = $derived(Math.min(bandwidth * (1 - bandPadding), MAX_BAR_HEIGHT));

	/** Rounded at the data end, square at the baseline. */
	function barPath(x: number, y: number, width: number): string {
		const r = Math.min(radius, width, barHeight / 2);
		return `M${x},${y}h${width - r}a${r},${r} 0 0 1 ${r},${r}v${barHeight - 2 * r}a${r},${r} 0 0 1 ${-r},${r}h${r - width}z`;
	}
</script>

<g>
	{#each chart.data as d, i (i)}
		{const y = $derived(chart.yGet(d) + (bandwidth - barHeight) / 2)}
		{const x = $derived(chart.xScale(0))}
		{const width = $derived(chart.xGet(d) - chart.xScale(0))}
		{const isHovered = $derived(hoveredIndex === i)}
		{const isDimmed = $derived(hoveredIndex !== null && hoveredIndex !== i)}
		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<g onmouseenter={() => onhover?.(i)} onmouseleave={() => onhover?.(null)} style="cursor: pointer;">
			<path
				d={barPath(x, y, width)}
				fill="var(--accent)"
				opacity={isDimmed ? 0.4 : 1}
				style="transition: opacity 150ms ease;"
			/>
			{#if showValues}
				<text
					x={x + width + 6}
					y={y + barHeight / 2}
					dy="0.32em"
					fill="var(--ink)"
					font-size="13"
					font-weight={isHovered ? '800' : '600'}
					style="transition: font-weight 150ms ease;"
				>
					{formatNumber(d.value)}
				</text>
			{/if}
		</g>
	{/each}
</g>
