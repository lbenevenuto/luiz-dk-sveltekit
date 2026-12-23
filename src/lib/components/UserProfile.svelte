<script lang="ts">
	import { onMount } from 'svelte';
	import { browser } from '$app/env';
	import ErrorAlert from '#lib/components/ErrorAlert.svelte';

	let container: HTMLDivElement;
	let loaded = $state(false);
	let failed = $state(false);

	onMount(() => {
		if (browser && window.Clerk) {
			if (container) {
				try {
					window.Clerk.mountUserProfile(container, {
						appearance: {
							elements: {
								rootBox: 'w-full'
							}
						}
					});
					loaded = true;
				} catch (e) {
					console.error('Error mounting user profile:', e);
					failed = true;
				}
			}
		}

		return () => {
			if (browser && window.Clerk && container) {
				try {
					window.Clerk.unmountUserProfile(container);
				} catch (e) {
					console.error('Error unmounting user profile:', e);
				}
			}
		};
	});
</script>

<div>
	<div bind:this={container} class="min-h-[400px] w-full">
		{#if failed}
			<ErrorAlert message="Your profile could not be loaded. Reload the page to try again." />
		{:else if !loaded}
			<div class="flex h-[400px] w-full items-center justify-center rounded-lg bg-panel">
				<div class="text-muted">Loading profile…</div>
			</div>
		{/if}
	</div>
</div>
