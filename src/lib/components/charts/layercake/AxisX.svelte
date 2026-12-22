<script lang="ts">
	import { layerCake } from './context';

	const chart = layerCake<unknown>();

	interface Props {
		tickCount?: number;
		format?: (value: unknown) => string;
	}

	let { tickCount = 5, format = (v) => String(v) }: Props = $props();

	const TICK_WIDTH = 70;

	// More ticks than data points would repeat a label.
	const fittingTicks = $derived(Math.min(tickCount, chart.data.length, Math.floor(chart.width / TICK_WIDTH)));

	const ticks = $derived(() => {
		if (chart.xScale.ticks) {
			return chart.xScale.ticks(fittingTicks);
		}
		return chart.xScale.domain ? chart.xScale.domain() : [];
	});
</script>

<g class="axis x-axis">
	<line x1={0} x2={chart.width} y1={chart.height} y2={chart.height} stroke="var(--line)" stroke-width="1" />
	{#each ticks() as tick (tick)}
		<text x={chart.xScale(tick)} y={chart.height + 20} text-anchor="middle" fill="var(--muted)" font-size="12">
			{format(tick)}
		</text>
	{/each}
</g>
