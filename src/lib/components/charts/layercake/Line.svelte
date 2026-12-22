<script lang="ts">
	import { line as d3Line, curveMonotoneX } from 'd3-shape';
	import { layerCake } from './context';

	const chart = layerCake<{ date: Date; value: number }>();

	interface Props {
		strokeWidth?: number;
		showPoints?: boolean;
	}

	let { strokeWidth = 2, showPoints = false }: Props = $props();

	const pathGenerator = $derived(
		d3Line<{ date: Date; value: number }>()
			.x((d) => chart.xGet(d))
			.y((d) => chart.yGet(d))
			.curve(curveMonotoneX)
	);

	const MIN_POINT_SPACING = 16;

	// Closer than this the points touch and hide the line.
	const pointsFit = $derived(chart.width / chart.data.length >= MIN_POINT_SPACING);

	const path = $derived(pathGenerator(chart.data) || '');
</script>

<path
	d={path}
	fill="none"
	stroke="var(--accent)"
	stroke-width={strokeWidth}
	stroke-linejoin="round"
	stroke-linecap="round"
/>
{#if showPoints && pointsFit}
	{#each chart.data as d, i (i)}
		<circle cx={chart.xGet(d)} cy={chart.yGet(d)} r={5} fill="var(--accent)" stroke="var(--panel)" stroke-width={2} />
	{/each}
{/if}
