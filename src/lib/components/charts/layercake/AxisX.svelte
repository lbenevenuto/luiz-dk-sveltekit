<script lang="ts">
	import { layerCake } from './context';

	const { data, xScale, height, width } = layerCake<unknown>();

	interface Props {
		tickCount?: number;
		format?: (value: unknown) => string;
	}

	let { tickCount = 5, format = (v) => String(v) }: Props = $props();

	const TICK_WIDTH = 70;

	// More ticks than data points would repeat a label.
	const fittingTicks = $derived(Math.min(tickCount, $data.length, Math.floor($width / TICK_WIDTH)));

	const ticks = $derived(() => {
		if ($xScale.ticks) {
			return $xScale.ticks(fittingTicks);
		}
		return $xScale.domain ? $xScale.domain() : [];
	});
</script>

<g class="axis x-axis">
	<line x1={0} x2={$width} y1={$height} y2={$height} stroke="var(--line)" stroke-width="1" />
	{#each ticks() as tick (tick)}
		<text x={$xScale(tick)} y={$height + 20} text-anchor="middle" fill="var(--muted)" font-size="12">
			{format(tick)}
		</text>
	{/each}
</g>
