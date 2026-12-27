<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import type { SignUpResource } from '@clerk/shared/types';
	import FormInput from '#lib/components/FormInput.svelte';
	import SubmitButton from '#lib/components/SubmitButton.svelte';
	import SocialLoginButtons from '#lib/components/SocialLoginButtons.svelte';
	import AuthPanel from '#lib/components/AuthPanel.svelte';
	import ErrorAlert from '#lib/components/ErrorAlert.svelte';
	import { activateSession, waitForClerk } from '#lib/client/clerk.ts';
	import { getClerkErrorMessage } from '#lib/client/clerk-errors.ts';
	import SEO from '#lib/components/SEO.svelte';

	type Step = 'form' | 'verify';

	let step = $state<Step>('form');
	let email = $state('');
	let password = $state('');
	let confirmPassword = $state('');
	let verificationCode = $state('');
	let loading = $state(false);
	let error = $state('');
	let successMessage = $state('');
	let signUpAttempt = $state<SignUpResource | null>(null);

	const RESEND_SUCCESS_TIMEOUT_MS = 3000;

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
			const result = await clerk.client.signUp.create({ emailAddress: email, password });

			signUpAttempt = result;

			// Prepare email verification
			await result.prepareEmailAddressVerification({ strategy: 'email_code' });

			// Move to verification step
			step = 'verify';
		} catch (err) {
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
				if (await activateSession(clerk, result.createdSessionId, resolve('/'))) {
					goto(resolve('/'));
				}
			} else {
				error = 'Verification failed. Please try again.';
			}
		} catch (err) {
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
		} catch (err) {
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

		<AuthPanel onSignedIn={() => goto(resolve('/'))}>
			{#if step === 'form'}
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
		</AuthPanel>

		<p class="mt-4 text-center text-sm text-muted">
			Already have an account?
			<a href={resolve('/login')} class="link">Sign in</a>
		</p>
	</div>
</div>
