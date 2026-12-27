<script lang="ts">
	import { onMount, type Snippet } from 'svelte';
	import { page } from '$app/state';
	import { waitForClerk } from '#lib/client/clerk.ts';
	import ErrorAlert from '#lib/components/ErrorAlert.svelte';
	import LoadingSpinner from '#lib/components/LoadingSpinner.svelte';

	interface Props {
		onSignedIn: () => void;
		children: Snippet;
	}

	let { onSignedIn, children }: Props = $props();
	let ready = $state(false);
	let error = $state('');

	onMount(async () => {
		if (!page.data.clerkPublishableKey || !page.data.clerkFrontendApi) {
			error = 'Authentication is not configured for this environment.';
			return;
		}

		try {
			const clerk = await waitForClerk();
			ready = true;
			if (clerk.user) onSignedIn();
		} catch (err) {
			console.error('Clerk failed to load:', err);
			error = 'Authentication failed to initialize. Check Clerk production keys and frontend API.';
		}
	});
</script>

<div class="panel p-6 sm:p-8">
	{#if ready}
		{@render children()}
	{:else}
		<div class="flex flex-col items-center space-y-4">
			{#if error}
				<ErrorAlert message={error} class="text-sm" />
			{:else}
				<LoadingSpinner class="border-2 border-accent border-t-transparent" />
				<p class="text-sm text-muted">Loading authentication...</p>
			{/if}
		</div>
	{/if}
</div>
