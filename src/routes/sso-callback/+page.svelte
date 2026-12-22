<script lang="ts">
	import { onMount } from 'svelte';
	import { browser } from '$app/env';
	import { goto } from '$app/navigation';
	import { waitForClerk } from '#lib/client/clerk.ts';
	import { normalizeRedirectPath, withBase } from '#lib/client/redirect.ts';
	import LoadingSpinner from '#lib/components/LoadingSpinner.svelte';
	import { getErrorMessage } from '#lib/utils/validation.ts';

	let error = $state('');
	let redirectTo = $state('/');
	const SESSION_WAIT_TIMEOUT_MS = 4000;
	const SESSION_POLL_INTERVAL_MS = 200;

	function redirectNow(path: string) {
		window.location.replace(withBase(path));
	}

	async function waitForSession(
		clerk: Awaited<ReturnType<typeof waitForClerk>>,
		timeoutMs: number = SESSION_WAIT_TIMEOUT_MS
	): Promise<boolean> {
		const startedAt = Date.now();

		while (Date.now() - startedAt < timeoutMs) {
			if (clerk.session?.id || clerk.user) {
				return true;
			}
			await new Promise((resolve) => setTimeout(resolve, SESSION_POLL_INTERVAL_MS));
		}

		return false;
	}

	onMount(async () => {
		if (!browser) return;

		const urlParams = new URLSearchParams(window.location.search);
		redirectTo = normalizeRedirectPath(urlParams.get('redirect_url'));

		try {
			const clerk = await waitForClerk();
			await clerk.handleRedirectCallback(
				{
					signInFallbackRedirectUrl: redirectTo,
					signUpFallbackRedirectUrl: redirectTo
				},
				(to: string) => goto(to)
			);

			// Session/user can take a moment to hydrate after OAuth callback.
			const hasSession = await waitForSession(clerk);
			if (hasSession) {
				const sessionId = clerk.session?.id;
				if (sessionId) {
					await clerk.setActive({ session: sessionId });
				}
				redirectNow(redirectTo);
				return;
			}

			error = 'Authentication failed. No session was created.';
			setTimeout(() => {
				redirectNow('/login');
			}, 3000);
		} catch (err) {
			console.error('OAuth callback error:', err);
			// If callback handling throws due to timing/race, check session once before surfacing an error.
			try {
				const clerk = await waitForClerk();
				const hasSession = await waitForSession(clerk);
				if (hasSession) {
					redirectNow(redirectTo);
					return;
				}
			} catch {
				// ignore secondary failure and show original error
			}

			error = `Error: ${getErrorMessage(err)}`;
			setTimeout(() => redirectNow('/login'), 3000);
		}
	});
</script>

<div class="page-center max-w-md">
	<div class="text-center">
		{#if error}
			<div class="rounded-md border border-danger/40 bg-danger/10 p-4 break-words text-danger">
				{error}
				<p class="mt-2 text-sm">Redirecting to login...</p>
			</div>
		{:else}
			<div class="mb-4 flex justify-center">
				<LoadingSpinner class="border-2 border-accent border-t-transparent" />
			</div>
			<h2 class="section-title">Completing sign in...</h2>
		{/if}
	</div>
</div>
