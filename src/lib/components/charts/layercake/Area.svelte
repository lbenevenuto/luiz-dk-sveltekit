<script lang="ts">
	import { area as d3Area, curveMonotoneX } from 'd3-shape';
	import { layerCake } from './context';

	const chart = layerCake<{ date: Date; value: number }>();

	const areaGenerator = $derived(
		d3Area<{ date: Date; value: number }>()
			.x((d) => chart.xGet(d))
			.y0(() => chart.yScale(0))
			.y1((d) => chart.yGet(d))
			.curve(curveMonotoneX)
	);

	const path = $derived(areaGenerator(chart.data) || '');
</script>

<path d={path} fill="var(--accent)" fill-opacity="0.1" />
