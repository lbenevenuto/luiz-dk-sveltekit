<script lang="ts">
	import { browser } from '$app/env';
	import ErrorAlert from '#lib/components/ErrorAlert.svelte';
	import { waitForClerk } from '#lib/client/clerk.ts';
	import { getClerkErrorMessage } from '#lib/client/clerk-errors.ts';
	import { normalizeRedirectPath } from '#lib/client/redirect.ts';

	interface Props {
		loading?: boolean;
		redirectTo?: string;
	}

	let { loading = false, redirectTo = '/' }: Props = $props();
	let isConnectLoading = $state(false);
	let selectedStrategy = $state<string>('');
	let error = $state('');

	async function signInWith(strategy: 'oauth_google' | 'oauth_github') {
		if (!browser) return;

		error = '';
		isConnectLoading = true;
		selectedStrategy = strategy;
		let isRedirecting = false;

		try {
			const clerk = await waitForClerk();
			const safeRedirect = normalizeRedirectPath(redirectTo);
			const callbackUrl = `${window.location.origin}/sso-callback?redirect_url=${encodeURIComponent(safeRedirect)}`;

			// Use snake_case redirect_url as required by Clerk API
			const signUp = await clerk.client.signUp.create({
				strategy,
				redirect_url: callbackUrl
			});

			// Get the external OAuth redirect URL
			const externalAccount = signUp.verifications?.externalAccount;
			const redirectUrl = externalAccount?.externalVerificationRedirectURL;

			if (redirectUrl) {
				isRedirecting = true;
				window.location.href = redirectUrl.toString();
			}
		} catch (err) {
			console.error('OAuth error:', err);
			const errorCode = (err as { errors?: Array<{ code?: string }> })?.errors?.[0]?.code;

			// Try signIn for existing users
			if (errorCode === 'external_account_exists' || errorCode === 'identifier_already_signed_up') {
				try {
					const clerk = await waitForClerk();
					const safeRedirect = normalizeRedirectPath(redirectTo);
					const callbackUrl = `${window.location.origin}/sso-callback?redirect_url=${encodeURIComponent(safeRedirect)}`;
					const signIn = await clerk.client.signIn.create({
						strategy,
						redirect_url: callbackUrl
					});

					const redirectUrl = signIn.firstFactorVerification?.externalVerificationRedirectURL;
					if (redirectUrl) {
						isRedirecting = true;
						window.location.href = redirectUrl.toString();
					}
				} catch (signInErr) {
					console.error('SignIn error:', signInErr);
					error = getClerkErrorMessage(signInErr);
				}
			} else {
				error = getClerkErrorMessage(err);
			}
		} finally {
			if (!isRedirecting) {
				error ||= getClerkErrorMessage(null);
				isConnectLoading = false;
				selectedStrategy = '';
			}
		}
	}

	// The browser can bring this page back as it was left, with both buttons still disabled.
	function resetAfterBack(event: PageTransitionEvent) {
		if (event.persisted) isConnectLoading = false;
	}
</script>

<svelte:window onpageshow={resetAfterBack} />

<div>
	<!-- Clerk shows its bot check here. Without it, a visitor who looks like a bot is refused and cannot prove otherwise. -->
	<div id="clerk-captcha" data-cl-theme="dark"></div>

	<p
		class="flex items-center gap-3 text-sm text-muted before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line"
	>
		or
	</p>

	{#if error}
		<ErrorAlert message={error} class="mt-3 text-sm" />
	{/if}

	<div class="mt-5 grid gap-3">
		<button
			type="button"
			onclick={() => signInWith('oauth_github')}
			disabled={loading || isConnectLoading}
			class="btn w-full border border-provider-line bg-provider py-2.5 text-ink hover:bg-raised hover:brightness-100"
		>
			{#if isConnectLoading && selectedStrategy === 'oauth_github'}
				<svg class="h-5 w-5 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
					<circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
					<path
						class="opacity-75"
						fill="currentColor"
						d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
					></path>
				</svg>
				Connecting…
			{:else}
				<svg class="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
					<path
						d="M10.226 17.284c-2.965-.36-5.054-2.493-5.054-5.256 0-1.123.404-2.336 1.078-3.144-.292-.741-.247-2.314.09-2.965.898-.112 2.111.36 2.83 1.01.853-.269 1.752-.404 2.853-.404 1.1 0 1.999.135 2.807.382.696-.629 1.932-1.1 2.83-.988.315.606.36 2.179.067 2.942.72.854 1.101 2 1.101 3.167 0 2.763-2.089 4.852-5.098 5.234.763.494 1.28 1.572 1.28 2.807v2.336c0 .674.561 1.056 1.235.786 4.066-1.55 7.255-5.615 7.255-10.646C23.5 6.188 18.334 1 11.978 1 5.62 1 .5 6.188.5 12.545c0 4.986 3.167 9.12 7.435 10.669.606.225 1.19-.18 1.19-.786V20.63a2.9 2.9 0 0 1-1.078.224c-1.483 0-2.359-.808-2.987-2.313-.247-.607-.517-.966-1.034-1.033-.27-.023-.359-.135-.359-.27 0-.27.45-.471.898-.471.652 0 1.213.404 1.797 1.235.45.651.921.943 1.483.943.561 0 .92-.202 1.437-.719.382-.381.674-.718.944-.943"
					/>
				</svg>
				Continue with GitHub
			{/if}
		</button>

		<button
			type="button"
			onclick={() => signInWith('oauth_google')}
			disabled={loading || isConnectLoading}
			class="btn w-full border border-provider-line bg-provider py-2.5 text-ink hover:bg-raised hover:brightness-100"
		>
			{#if isConnectLoading && selectedStrategy === 'oauth_google'}
				<svg class="h-5 w-5 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
					<circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
					<path
						class="opacity-75"
						fill="currentColor"
						d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
					></path>
				</svg>
				Connecting…
			{:else}
				<svg class="h-5 w-5" viewBox="0 0 48 48" aria-hidden="true">
					<path
						fill="#EA4335"
						d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
					/>
					<path
						fill="#4285F4"
						d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
					/>
					<path
						fill="#FBBC05"
						d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
					/>
					<path
						fill="#34A853"
						d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
					/>
				</svg>
				Continue with Google
			{/if}
		</button>
	</div>
</div>
