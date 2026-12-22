<script lang="ts">
	import { area as d3Area, curveMonotoneX } from 'd3-shape';
	import { layerCake } from './context';

	const k = layerCake<{ date: Date; value: number }>();

	const areaGenerator = $derived(
		d3Area<{ date: Date; value: number }>()
			.x((d) => k.xGet(d))
			.y0(() => k.yScale(0))
			.y1((d) => k.yGet(d))
			.curve(curveMonotoneX)
	);

	const path = $derived(areaGenerator(k.data) || '');
</script>

<path d={path} fill="var(--accent)" fill-opacity="0.1" />
