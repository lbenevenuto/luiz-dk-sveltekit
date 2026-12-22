<script lang="ts">
	import { LayerCake, Svg, Html } from 'layercake';
	import { scaleBand } from 'd3-scale';
	import Bars from './layercake/Bars.svelte';
	import AxisY from './layercake/AxisY.svelte';
	import BarTooltip from './layercake/BarTooltip.svelte';

	interface DataPoint {
		label: string;
		value: number;
	}

	interface Props {
		data: DataPoint[];
	}

	let { data }: Props = $props();

	let hoveredIndex: number | null = $state(null);
</script>

<div class="h-full w-full">
	<LayerCake x="value" y="label" {data} xDomain={[0, null]} yScale={scaleBand()} padding={{ right: 56, left: 64 }}>
		<Svg>
			<AxisY gridlines={false} />
			<Bars {hoveredIndex} />
		</Svg>
		<Html>
			<BarTooltip bind:hoveredIndex />
		</Html>
	</LayerCake>
</div>
