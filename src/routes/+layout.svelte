<script lang="ts">
	import './layout.css';
	import favicon from '#lib/assets/favicon.svg';
	import font from '#lib/assets/schibsted-grotesk.woff2';
	import Toast from '#lib/components/Toast.svelte';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';
	import { browser } from '$app/env';
	import type { User } from '@clerk/backend';
	import { getClerkUser, initializeClerk, subscribeToClerkState, waitForClerk } from '#lib/client/clerk.ts';

	interface LayoutData {
		clerkPublishableKey: string;
		clerkFrontendApi: string;
		mayBeSignedIn: boolean;
	}

	let {
		children,
		data
	}: {
		children: import('svelte').Snippet;
		data: LayoutData;
	} = $props();

	let isMobileMenuOpen = $state(false);
	let user = $state<User | null>(null);
	let clerkSettled = $state(false);
	const isSignedOut = $derived(!user && (clerkSettled || !data.mayBeSignedIn));
	const navLinks = $derived([
		{ href: resolve('/'), label: 'Home' },
		{ href: resolve('/shortener'), label: 'Shortener' },
		{ href: resolve('/about'), label: 'About' },
		...(user ? [{ href: resolve('/dashboard'), label: 'Dashboard' }] : []),
		...(user?.publicMetadata?.role === 'admin' ? [{ href: resolve('/admin'), label: 'Admin' }] : [])
	]);

	function toggleMobileMenu() {
		isMobileMenuOpen = !isMobileMenuOpen;
	}

	function closeMobileMenu() {
		isMobileMenuOpen = false;
	}

	onMount(() => {
		if (!browser || !data.clerkPublishableKey || !data.clerkFrontendApi) {
			clerkSettled = true;
			return;
		}

		let unsubscribe: (() => void) | undefined;

		void (async () => {
			try {
				await initializeClerk({
					publishableKey: data.clerkPublishableKey,
					appearance: {
						variables: {
							colorPrimary: 'var(--clerk-accent)',
							colorPrimaryForeground: 'var(--on-accent)',
							colorBackground: 'var(--panel)',
							colorForeground: 'var(--ink)',
							colorMuted: 'var(--raised)',
							colorMutedForeground: 'var(--muted)',
							colorInput: 'var(--ground)',
							colorInputForeground: 'var(--ink)',
							colorNeutral: 'var(--ink)',
							colorDanger: 'var(--danger)',
							colorRing: 'var(--clerk-accent)',
							fontFamily: 'inherit'
						}
					}
				});

				user = getClerkUser();
				unsubscribe = subscribeToClerkState(({ user: nextUser }) => {
					user = nextUser;
				});
			} catch {
				user = null;
			} finally {
				clerkSettled = true;
			}
		})();

		return () => {
			unsubscribe?.();
		};
	});

	async function handleSignOut() {
		const clerk = await waitForClerk();
		try {
			await clerk.signOut();
		} catch (err) {
			// Clerk forgets the user before it asks the server, so the header is wrong until the page load below.
			console.error('Sign out error:', err);
		}
		if (browser) {
			window.location.href = '/';
		}
	}

	function isCurrent(href: string) {
		return page.url.pathname === href || page.url.pathname.startsWith(`${href}/`);
	}
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<link rel="preload" href={font} as="font" type="font/woff2" crossorigin="anonymous" />

	{#if data.clerkPublishableKey && data.clerkFrontendApi}
		<!-- Clerk also opens its bot check from the components script, so every page with a form needs both. -->
		<script
			defer
			crossorigin="anonymous"
			src={`https://${data.clerkFrontendApi}/npm/@clerk/ui@1/dist/ui.browser.js`}
			type="text/javascript"
		></script>
		<script
			defer
			crossorigin="anonymous"
			data-clerk-publishable-key={data.clerkPublishableKey}
			src={`https://${data.clerkFrontendApi}/npm/@clerk/clerk-js@6/dist/clerk.browser.js`}
			type="text/javascript"
		></script>
	{/if}
</svelte:head>

{#snippet navLink(link: (typeof navLinks)[number], className: string)}
	<a
		href={link.href}
		class="rounded-md px-3 py-2 font-medium text-muted hover:text-ink aria-[current]:bg-raised aria-[current]:text-ink {className}"
		aria-current={isCurrent(link.href) ? 'page' : undefined}
		onclick={closeMobileMenu}
	>
		{link.label}
	</a>
{/snippet}

{#snippet wordmark()}
	<a href={resolve('/')} class="flex items-center gap-2 font-semibold">
		<img src={favicon} alt="" class="size-6" />
		luiz.dk
	</a>
{/snippet}

<div class="flex min-h-dvh flex-col">
	<header class="border-b border-line">
		<div class="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
			<div class="flex items-center gap-6">
				{@render wordmark()}
				<nav class="hidden gap-1 text-sm md:flex" aria-label="Main">
					{#each navLinks as link (link.href)}
						{@render navLink(link, 'py-1.5')}
					{/each}
				</nav>
			</div>

			<div class="hidden items-center gap-4 text-sm md:flex">
				{#if user}
					<a href={resolve('/profile')} class="text-muted hover:text-ink">
						{user.firstName || user.emailAddresses?.[0]?.emailAddress}
					</a>
					<button onclick={handleSignOut} class="btn btn-quiet py-1.5">Sign Out</button>
				{:else if isSignedOut}
					<a href={resolve('/login')} class="font-medium text-muted hover:text-ink">Sign In</a>
					<a href={resolve('/register')} class="btn py-1.5">Sign Up</a>
				{/if}
			</div>

			<button
				type="button"
				class="-mr-2 rounded-md p-2 text-muted hover:text-ink md:hidden"
				aria-controls="mobile-menu"
				aria-expanded={isMobileMenuOpen}
				onclick={toggleMobileMenu}
			>
				<span class="sr-only">{isMobileMenuOpen ? 'Close main menu' : 'Open main menu'}</span>
				<svg class="size-6" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" aria-hidden="true">
					<path
						stroke-linecap="round"
						stroke-linejoin="round"
						d={isMobileMenuOpen ? 'M6 18L18 6M6 6l12 12' : 'M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5'}
					/>
				</svg>
			</button>
		</div>

		{#if isMobileMenuOpen}
			<div class="border-t border-line px-2 py-3 md:hidden" id="mobile-menu">
				<nav class="flex flex-col gap-1" aria-label="Main">
					{#each navLinks as link (link.href)}
						{@render navLink(link, '')}
					{/each}
				</nav>
				<div class="mt-3 flex items-center gap-4 border-t border-line px-3 pt-4 text-sm">
					{#if user}
						<button onclick={handleSignOut} class="btn btn-quiet shrink-0">Sign Out</button>
						<a href={resolve('/profile')} class="min-w-0 wrap-anywhere text-muted" onclick={closeMobileMenu}>
							{user.firstName || user.emailAddresses?.[0]?.emailAddress}
						</a>
					{:else if isSignedOut}
						<a href={resolve('/register')} class="btn" onclick={closeMobileMenu}>Sign Up</a>
						<a href={resolve('/login')} class="font-medium text-muted" onclick={closeMobileMenu}>Sign In</a>
					{/if}
				</div>
			</div>
		{/if}
	</header>

	<main class="flex flex-1 flex-col">
		{@render children()}
	</main>

	<footer class="border-t border-line">
		<div
			class="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-4 text-sm text-muted sm:px-6"
		>
			<p>&copy; {new Date().getFullYear()} luiz.dk</p>
			<nav class="flex gap-5" aria-label="Footer">
				<a href={resolve('/')} class="hover:text-ink">Home</a>
				<a href={resolve('/shortener')} class="hover:text-ink">Shortener</a>
				<a href={resolve('/about')} class="hover:text-ink">About</a>
			</nav>
		</div>
	</footer>
</div>

<Toast />
