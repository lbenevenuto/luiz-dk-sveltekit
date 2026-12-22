<script lang="ts">
	import UserProfile from '#lib/components/UserProfile.svelte';
	import ErrorAlert from '#lib/components/ErrorAlert.svelte';
	import LoadingSpinner from '#lib/components/LoadingSpinner.svelte';
	import SEO from '#lib/components/SEO.svelte';
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { waitForClerk } from '#lib/client/clerk.ts';

	let ready = $state(false);
	let error = $state('');

	onMount(async () => {
		try {
			const clerk = await waitForClerk();
			if (clerk.user) {
				ready = true;
			} else {
				await goto(resolve('/login?redirect_url=/profile'));
			}
		} catch (err) {
			console.error('Profile failed to load:', err);
			error = 'Your profile could not be loaded. Reload the page to try again.';
		}
	});
</script>

<SEO title="Your Profile" description="Manage your luiz.dk account settings and profile" noindex />

<!-- Clerk's card is at most 55rem wide, so a wider page would leave it off centre. The extra 3rem is the page padding. -->
<div class="page max-w-[58rem]">
	<div>
		<h1 class="page-title mb-6">Your Profile</h1>

		{#if error}
			<ErrorAlert message={error} />
		{:else if ready}
			<UserProfile />
		{:else}
			<div class="flex justify-center">
				<LoadingSpinner class="border-2 border-accent border-t-transparent" />
			</div>
		{/if}
	</div>
</div>
