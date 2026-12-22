<script lang="ts">
	import { LayerCake, Svg, Html } from 'layercake';
	import { scaleTime, scaleLinear } from 'd3-scale';
	import Line from './layercake/Line.svelte';
	import Area from './layercake/Area.svelte';
	import AxisX from './layercake/AxisX.svelte';
	import AxisY from './layercake/AxisY.svelte';
	import Tooltip from './layercake/Tooltip.svelte';
	import { formatDateShort } from '#lib/utils/date.ts';
	import { formatNumber } from '#lib/utils/format.ts';

	interface DataPoint {
		date: string;
		count: number;
	}

	interface Props {
		data: DataPoint[];
	}

	let { data }: Props = $props();

	const chartData = $derived(
		data.map((d) => ({
			date: new Date(`${d.date}T00:00:00`),
			value: d.count
		}))
	);

	// Clicks are whole numbers, and a period without clicks still needs a scale to sit on.
	const maxClicks = $derived(Math.max(1, ...data.map((d) => d.count)));

	function formatTick(date: Date): string {
		return date.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
	}
</script>

<div class="h-full w-full">
	<LayerCake
		x="date"
		y="value"
		data={chartData}
		xScale={scaleTime()}
		padding={{ top: 8, right: 20, bottom: 28, left: 44 }}
		yDomain={[0, maxClicks]}
		yScale={scaleLinear()}
	>
		<Svg>
			<AxisY tickCount={Math.min(5, maxClicks)} format={(d) => formatNumber(d as number)} />
			<AxisX tickCount={10} format={(d) => formatTick(d as Date)} />
			<Area />
			<Line strokeWidth={2} showPoints />
		</Svg>
		<Html>
			<Tooltip formatDate={formatDateShort} />
		</Html>
	</LayerCake>
</div>
