<script lang="ts">
	import { onMount } from 'svelte';
	import { browser } from '$app/environment';

	let container: HTMLDivElement;
	let loaded = $state(false);

	onMount(() => {
		if (browser && window.Clerk) {
			if (container) {
				window.Clerk.mountUserProfile(container, {
					appearance: {
						elements: {
							rootBox: 'w-full'
						}
					}
				});
				loaded = true;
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
		{#if !loaded}
			<div class="flex h-[400px] w-full items-center justify-center rounded-lg bg-panel">
				<div class="text-muted">Loading profile…</div>
			</div>
		{/if}
	</div>
</div>
