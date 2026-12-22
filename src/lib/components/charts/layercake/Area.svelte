<script lang="ts">
	import { area as d3Area, curveMonotoneX } from 'd3-shape';
	import { layerCake } from './context';

	const { data, xGet, yGet, yScale } = layerCake<{ date: Date; value: number }>();

	const areaGenerator = $derived(
		d3Area<{ date: Date; value: number }>()
			.x((d) => $xGet(d))
			.y0(() => $yScale(0))
			.y1((d) => $yGet(d))
			.curve(curveMonotoneX)
	);

	const path = $derived(areaGenerator($data) || '');
</script>

<path d={path} fill="var(--accent)" fill-opacity="0.1" />
