<script lang="ts">
	import { layerCake } from './context';

	const chart = layerCake<unknown>();

	interface Props {
		gridlines?: boolean;
		tickCount?: number;
		format?: (value: unknown) => string;
	}

	let { gridlines = true, tickCount = 5, format = (v) => String(v) }: Props = $props();

	const ticks = $derived(() => {
		if (chart.yScale.ticks) {
			return chart.yScale.ticks(tickCount);
		}
		return chart.yScale.domain ? chart.yScale.domain() : [];
	});

	function getYPosition(tick: unknown): number {
		const y = chart.yScale(tick);
		if (chart.yScale.bandwidth) {
			return y + chart.yScale.bandwidth() / 2;
		}
		return y;
	}
</script>

<g class="axis y-axis">
	<line x1={0} x2={0} y1={0} y2={chart.height} stroke="var(--line)" stroke-width="1" />
	{#each ticks() as tick (tick)}
		{const y = $derived(getYPosition(tick))}
		{#if gridlines}
			<line x1={0} x2={chart.width} y1={y} y2={y} stroke="var(--line)" stroke-width="1" />
		{/if}
		<text x={-8} {y} dy="0.32em" text-anchor="end" fill="var(--muted)" font-size="12">
			{format(tick)}
		</text>
	{/each}
</g>
