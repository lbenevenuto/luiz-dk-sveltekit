<script lang="ts">
	import LoadingSpinner from './LoadingSpinner.svelte';

	let {
		loading = false,
		disabled = false,
		text = 'Submit',
		loadingText = 'Loading…'
	}: {
		loading?: boolean;
		disabled?: boolean;
		text?: string;
		loadingText?: string;
	} = $props();

	const isDisabled = $derived(loading || disabled);
</script>

<button type="submit" disabled={isDisabled} class="btn w-full py-2.5">
	{#if loading}
		<span class="flex items-center justify-center gap-2">
			<LoadingSpinner size="sm" class="border-2 border-current border-t-transparent" />
			<span>{loadingText}</span>
		</span>
	{:else}
		{text}
	{/if}
</button>
