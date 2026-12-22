<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		message = '',
		padding = 'p-4',
		class: className = '',
		children
	}: { message?: string; padding?: string; class?: string; children?: Snippet } = $props();
</script>

<div role="alert" class="rounded-md border border-danger/40 bg-danger/10 {padding} text-danger {className}">
	{#if children}{@render children()}{:else}{message}{/if}
</div>
