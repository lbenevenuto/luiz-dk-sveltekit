<script lang="ts">
	import { layerCake } from './context';

	const k = layerCake<unknown>();

	interface Props {
		tickCount?: number;
		format?: (value: unknown) => string;
	}

	let { tickCount = 5, format = (v) => String(v) }: Props = $props();

	const TICK_WIDTH = 70;

	// More ticks than data points would repeat a label.
	const fittingTicks = $derived(Math.min(tickCount, k.data.length, Math.floor(k.width / TICK_WIDTH)));

	const ticks = $derived(() => {
		if (k.xScale.ticks) {
			return k.xScale.ticks(fittingTicks);
		}
		return k.xScale.domain ? k.xScale.domain() : [];
	});
</script>

<g class="axis x-axis">
	<line x1={0} x2={k.width} y1={k.height} y2={k.height} stroke="var(--line)" stroke-width="1" />
	{#each ticks() as tick (tick)}
		<text x={k.xScale(tick)} y={k.height + 20} text-anchor="middle" fill="var(--muted)" font-size="12">
			{format(tick)}
		</text>
	{/each}
</g>
