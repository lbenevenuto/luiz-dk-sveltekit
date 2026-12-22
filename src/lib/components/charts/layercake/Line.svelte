<script lang="ts">
	import { line as d3Line, curveMonotoneX } from 'd3-shape';
	import { layerCake } from './context';

	const { data, xGet, yGet, width } = layerCake<{ date: Date; value: number }>();

	interface Props {
		strokeWidth?: number;
		showPoints?: boolean;
	}

	let { strokeWidth = 2, showPoints = false }: Props = $props();

	const pathGenerator = $derived(
		d3Line<{ date: Date; value: number }>()
			.x((d) => $xGet(d))
			.y((d) => $yGet(d))
			.curve(curveMonotoneX)
	);

	const MIN_POINT_SPACING = 16;

	// Closer than this the points touch and hide the line.
	const pointsFit = $derived($width / $data.length >= MIN_POINT_SPACING);

	const path = $derived(pathGenerator($data) || '');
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
	{#each $data as d, i (i)}
		<circle cx={$xGet(d)} cy={$yGet(d)} r={5} fill="var(--accent)" stroke="var(--panel)" stroke-width={2} />
	{/each}
{/if}
