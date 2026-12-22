<script lang="ts">
	import { layerCake } from './context';

	const k = layerCake<unknown>();

	interface Props {
		gridlines?: boolean;
		tickCount?: number;
		format?: (value: unknown) => string;
	}

	let { gridlines = true, tickCount = 5, format = (v) => String(v) }: Props = $props();

	const ticks = $derived(() => {
		if (k.yScale.ticks) {
			return k.yScale.ticks(tickCount);
		}
		return k.yScale.domain ? k.yScale.domain() : [];
	});

	function getYPosition(tick: unknown): number {
		const y = k.yScale(tick);
		if (k.yScale.bandwidth) {
			return y + k.yScale.bandwidth() / 2;
		}
		return y;
	}
</script>

<g class="axis y-axis">
	<line x1={0} x2={0} y1={0} y2={k.height} stroke="var(--line)" stroke-width="1" />
	{#each ticks() as tick (tick)}
		{const y = $derived(getYPosition(tick))}
		{#if gridlines}
			<line x1={0} x2={k.width} y1={y} y2={y} stroke="var(--line)" stroke-width="1" />
		{/if}
		<text x={-8} {y} dy="0.32em" text-anchor="end" fill="var(--muted)" font-size="12">
			{format(tick)}
		</text>
	{/each}
</g>
