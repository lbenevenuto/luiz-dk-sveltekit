<script lang="ts">
	import { layerCake } from './context';

	const { yScale, width, height } = layerCake<unknown>();

	interface Props {
		gridlines?: boolean;
		tickCount?: number;
		format?: (value: unknown) => string;
	}

	let { gridlines = true, tickCount = 5, format = (v) => String(v) }: Props = $props();

	const ticks = $derived(() => {
		if ($yScale.ticks) {
			return $yScale.ticks(tickCount);
		}
		return $yScale.domain ? $yScale.domain() : [];
	});

	function getYPosition(tick: unknown): number {
		const y = $yScale(tick);
		if ($yScale.bandwidth) {
			return y + $yScale.bandwidth() / 2;
		}
		return y;
	}
</script>

<g class="axis y-axis">
	<line x1={0} x2={0} y1={0} y2={$height} stroke="var(--line)" stroke-width="1" />
	{#each ticks() as tick (tick)}
		{@const y = getYPosition(tick)}
		{#if gridlines}
			<line x1={0} x2={$width} y1={y} y2={y} stroke="var(--line)" stroke-width="1" />
		{/if}
		<text x={-8} {y} dy="0.32em" text-anchor="end" fill="var(--muted)" font-size="12">
			{format(tick)}
		</text>
	{/each}
</g>
