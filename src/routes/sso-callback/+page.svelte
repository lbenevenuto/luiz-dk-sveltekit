<script lang="ts">
	import { onMount } from 'svelte';
	import { browser } from '$app/env';
	import { resolve } from '$app/paths';
	import { waitForClerk } from '#lib/client/clerk.ts';
	import { getClerkErrorMessage } from '#lib/client/clerk-errors.ts';
	import { normalizeRedirectPath } from '#lib/client/redirect.ts';
	import ErrorAlert from '#lib/components/ErrorAlert.svelte';
	import LoadingSpinner from '#lib/components/LoadingSpinner.svelte';
	import SEO from '#lib/components/SEO.svelte';

	let error = $state('');
	let redirectTo = $state('/');
	const SESSION_WAIT_TIMEOUT_MS = 4000;
	const SESSION_POLL_INTERVAL_MS = 200;

	function redirectNow(path: string) {
		window.location.replace(path);
	}

	async function waitForSession(
		clerk: Awaited<ReturnType<typeof waitForClerk>>,
		timeoutMs: number = SESSION_WAIT_TIMEOUT_MS
	): Promise<boolean> {
		const startedAt = Date.now();

		while (Date.now() - startedAt < timeoutMs) {
			if (clerk.session?.id || clerk.user || clerk.client.signedInSessions.length > 0) {
				return true;
			}
			await new Promise((done) => setTimeout(done, SESSION_POLL_INTERVAL_MS));
		}

		return false;
	}

	onMount(async () => {
		if (!browser) return;

		const urlParams = new URLSearchParams(window.location.search);
		redirectTo = normalizeRedirectPath(urlParams.get('redirect_url'));

		try {
			const clerk = await waitForClerk();
			let finished = true;
			await clerk.handleRedirectCallback(
				{
					signInFallbackRedirectUrl: redirectTo,
					signUpFallbackRedirectUrl: redirectTo
				},
				// Clerk calls this only when the sign-in did not finish, with a page of its hosted portal, which we don't use.
				async () => {
					finished = false;
				}
			);

			if (!finished && !clerk.session) {
				const { signUp, signIn } = clerk.client;
				const cause = signUp.verifications?.externalAccount?.error ?? signIn.firstFactorVerification?.error;
				error = getClerkErrorMessage({ errors: cause ? [cause] : [] });
				return;
			}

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

			error = getClerkErrorMessage(err);
		}
	});
</script>

<SEO title="Signing in" noindex />

<div class="page-center max-w-md">
	<div class="text-center">
		{#if error}
			<ErrorAlert message={error} />
			<a href={resolve(`/login?redirect_url=${encodeURIComponent(redirectTo)}`)} class="link mt-4 inline-block">
				Back to login
			</a>
		{:else}
			<div class="mb-4 flex justify-center">
				<LoadingSpinner class="border-2 border-accent border-t-transparent" />
			</div>
			<h2 class="section-title">Completing sign in...</h2>
		{/if}
	</div>
</div>
