<script lang="ts">
	import { onMount } from 'svelte';
	import { browser } from '$app/environment';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import FormInput from '$lib/components/FormInput.svelte';
	import SubmitButton from '$lib/components/SubmitButton.svelte';
	import SocialLoginButtons from '$lib/components/SocialLoginButtons.svelte';
	import LoadingSpinner from '$lib/components/LoadingSpinner.svelte';
	import ErrorAlert from '$lib/components/ErrorAlert.svelte';
	import { waitForClerk } from '$lib/client/clerk';
	import { getClerkErrorMessage } from '$lib/client/clerk-errors';
	import SEO from '$lib/components/SEO.svelte';

	type Step = 'form' | 'verify';

	let step = $state<Step>('form');
	let email = $state('');
	let password = $state('');
	let confirmPassword = $state('');
	let verificationCode = $state('');
	let loading = $state(false);
	let clerkLoaded = $state(false);
	let clerkError = $state('');
	let error = $state('');
	let successMessage = $state('');
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	let signUpAttempt = $state<any>(null);

	const RESEND_SUCCESS_TIMEOUT_MS = 3000;

	onMount(async () => {
		if (browser) {
			if (!page.data.clerkPublishableKey || !page.data.clerkFrontendApi) {
				clerkError = 'Authentication is not configured for this environment.';
				return;
			}

			try {
				const clerk = await waitForClerk();
				clerkLoaded = true;
				clerkError = '';

				if (clerk.user) {
					goto(resolve('/'));
				}
			} catch (err) {
				console.error('Clerk failed to load:', err);
				clerkError = 'Authentication failed to initialize. Check Clerk production keys and frontend API.';
			}
		}
	});

	async function handleSignUp(e: Event) {
		e.preventDefault();
		error = '';

		// Client-side validation
		if (!email || !password || !confirmPassword) {
			error = 'Please fill in all fields';
			return;
		}

		// Basic email validation
		const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
		if (!emailRegex.test(email)) {
			error = 'Please enter a valid email address';
			return;
		}

		// Password validation
		if (password.length < 8) {
			error = 'Password must be at least 8 characters';
			return;
		}

		if (password !== confirmPassword) {
			error = 'Passwords do not match';
			return;
		}

		loading = true;

		try {
			const clerk = await waitForClerk();
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			const params: any = {
				emailAddress: email,
				password
			};

			const result = await clerk.client.signUp.create(params);

			signUpAttempt = result;

			// Prepare email verification
			await result.prepareEmailAddressVerification({ strategy: 'email_code' });

			// Move to verification step
			step = 'verify';
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
		} catch (err: any) {
			console.error('Sign up error:', err);
			error = getClerkErrorMessage(err);
		} finally {
			loading = false;
		}
	}

	async function handleVerifyEmail(e: Event) {
		e.preventDefault();
		error = '';

		if (!verificationCode) {
			error = 'Please enter the verification code';
			return;
		}

		if (verificationCode.length !== 6) {
			error = 'Verification code must be 6 digits';
			return;
		}

		if (!signUpAttempt) {
			error = 'No sign up attempt found. Please start over.';
			return;
		}

		loading = true;

		try {
			const result = await signUpAttempt.attemptEmailAddressVerification({
				code: verificationCode
			});

			if (result.status === 'complete') {
				if (!result.createdSessionId) {
					error = 'Verification failed. Please try again.';
					return;
				}
				const clerk = await waitForClerk();
				await clerk.setActive({ session: result.createdSessionId });
				goto(resolve('/'));
			} else {
				error = 'Verification failed. Please try again.';
			}
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
		} catch (err: any) {
			console.error('Verification error:', err);
			error = getClerkErrorMessage(err);
		} finally {
			loading = false;
		}
	}

	async function handleResendCode() {
		if (!signUpAttempt) return;

		loading = true;
		error = '';

		try {
			await waitForClerk();
			await signUpAttempt.prepareEmailAddressVerification({ strategy: 'email_code' });
			error = '';
			successMessage = 'Verification code sent! Check your email.';
			setTimeout(() => {
				if (successMessage === 'Verification code sent! Check your email.') {
					successMessage = '';
				}
			}, RESEND_SUCCESS_TIMEOUT_MS);
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
		} catch (err: any) {
			console.error('Resend code error:', err);
			error = getClerkErrorMessage(err);
		} finally {
			loading = false;
		}
	}

	// Clear messages when user types
	$effect(() => {
		if (email || password || confirmPassword || verificationCode) {
			error = '';
			successMessage = '';
		}
	});
</script>

<SEO title="Register" description="Create your luiz.dk account" noindex />

<div class="page-center max-w-md">
	<div>
		<div class="mb-6 text-center">
			<h1 class="page-title">
				{step === 'form' ? 'Create Account' : 'Verify Email'}
			</h1>
			<p class="mt-2 text-sm text-muted">
				{step === 'form' ? 'Join luiz.dk today' : 'Enter the code sent to your email'}
			</p>
		</div>

		<div class="panel p-6 sm:p-8">
			{#if !clerkLoaded}
				<div class="flex flex-col items-center space-y-4">
					{#if clerkError}
						<ErrorAlert message={clerkError} class="text-sm" />
					{:else}
						<LoadingSpinner class="border-2 border-accent border-t-transparent" />
						<p class="text-sm text-muted">Loading authentication...</p>
					{/if}
				</div>
			{:else if step === 'form'}
				<form onsubmit={handleSignUp} class="space-y-5">
					{#if error}
						<ErrorAlert message={error} />
					{/if}

					<FormInput
						type="email"
						label="Email"
						bind:value={email}
						placeholder="you@example.com"
						required
						disabled={loading}
						autocomplete="email"
					/>

					<FormInput
						type="password"
						label="Password"
						bind:value={password}
						placeholder="At least 8 characters"
						required
						disabled={loading}
						autocomplete="new-password"
					/>

					<FormInput
						type="password"
						label="Confirm Password"
						bind:value={confirmPassword}
						placeholder="Re-enter your password"
						required
						disabled={loading}
						autocomplete="new-password"
					/>

					<SubmitButton {loading} text="Create Account" loadingText="Creating account..." />

					<SocialLoginButtons {loading} />
				</form>
			{:else}
				<!-- Verification Step -->
				<form onsubmit={handleVerifyEmail} class="space-y-5">
					{#if successMessage}
						<div class="rounded-md bg-raised p-4">
							{successMessage}
						</div>
					{/if}
					{#if error}
						<ErrorAlert message={error} />
					{/if}

					<div class="rounded-md bg-raised p-4">
						<p class="text-sm text-ink">We've sent a 6-digit verification code to:</p>
						<p class="mt-1 font-medium text-ink">{email}</p>
					</div>

					<FormInput
						type="text"
						label="Verification Code"
						bind:value={verificationCode}
						placeholder="000000"
						required
						disabled={loading}
						autocomplete="one-time-code"
					/>

					<SubmitButton {loading} text="Verify Email" loadingText="Verifying..." />

					<div class="text-center">
						<button
							type="button"
							onclick={handleResendCode}
							disabled={loading}
							class="link text-sm disabled:cursor-not-allowed disabled:opacity-50"
						>
							Resend code
						</button>
					</div>
				</form>
			{/if}
		</div>

		<p class="mt-4 text-center text-sm text-muted">
			Already have an account?
			<a href={resolve('/login')} class="link">Sign in</a>
		</p>
	</div>
</div>
