<script lang="ts">
	import { formatNumber } from '#lib/utils/format.ts';
	import { layerCake } from './context';

	interface Props {
		hoveredIndex?: number | null;
		onhover?: (index: number | null) => void;
	}

	let { hoveredIndex = $bindable(null), onhover }: Props = $props();

	const chart = layerCake<{ label: string; value: number }>();

	let mousePos = $state({ x: 0, y: 0 });

	function handleMouseMove(e: MouseEvent) {
		const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
		const mouseY = e.clientY - rect.top;
		mousePos = { x: e.clientX - rect.left, y: e.clientY - rect.top };

		const bandwidth = chart.yScale.bandwidth?.() ?? 20;
		let found: number | null = null;

		for (let i = 0; i < chart.data.length; i++) {
			const barY = chart.yGet(chart.data[i]);
			if (mouseY >= barY && mouseY <= barY + bandwidth) {
				found = i;
				break;
			}
		}

		hoveredIndex = found;
		onhover?.(found);
	}

	function handleMouseLeave() {
		hoveredIndex = null;
		onhover?.(null);
	}
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="absolute inset-0" onmousemove={handleMouseMove} onmouseleave={handleMouseLeave}>
	{#if hoveredIndex !== null}
		{const item = $derived(chart.data[hoveredIndex])}
		<div
			class="pointer-events-none absolute z-10 rounded-md bg-raised px-3 py-2 text-xs whitespace-nowrap text-ink {mousePos.x >
			chart.width / 2
				? '-translate-x-full'
				: ''}"
			style="left: {mousePos.x + (mousePos.x > chart.width / 2 ? -12 : 12)}px; top: {mousePos.y - 40}px;"
		>
			<div>{item.label}</div>
			<div class="font-bold">Clicks: {formatNumber(item.value)}</div>
		</div>
	{/if}
</div>
