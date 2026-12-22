<script lang="ts">
	import UserProfile from '#lib/components/UserProfile.svelte';
	import LoadingSpinner from '#lib/components/LoadingSpinner.svelte';
	import SEO from '#lib/components/SEO.svelte';
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { browser } from '$app/env';

	let loading = $state(true);

	onMount(() => {
		if (browser) {
			// Simple client-side check, server-side protection is handled by hooks
			const checkAuth = setInterval(() => {
				if (window.Clerk) {
					clearInterval(checkAuth);
					loading = false;
					if (!window.Clerk.user) {
						// eslint-disable-next-line @typescript-eslint/no-explicit-any
						goto(resolve('/login?redirect_url=/profile' as any));
					}
				}
			}, 100);

			setTimeout(() => {
				clearInterval(checkAuth);
				loading = false;
			}, 5000);
		}
	});
</script>

<SEO title="Your Profile" description="Manage your luiz.dk account settings and profile" noindex />

<!-- Clerk's card is at most 55rem wide, so a wider page would leave it off centre. The extra 3rem is the page padding. -->
<div class="page max-w-[58rem]">
	<div>
		<h1 class="page-title mb-6">Your Profile</h1>

		{#if loading}
			<div class="flex justify-center">
				<LoadingSpinner class="border-2 border-accent border-t-transparent" />
			</div>
		{:else}
			<UserProfile />
		{/if}
	</div>
</div>
