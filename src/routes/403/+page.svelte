<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import SEO from '#lib/components/SEO.svelte';

	const attemptedUrl = $derived(page.url.searchParams.get('url') || '/admin');
</script>

<SEO title="Access Denied" description="You don't have permission to access this page" noindex />

<div class="page-center max-w-md">
	<div class="text-center">
		<!-- Content -->
		<h1 class="page-title mb-3">Access Denied</h1>

		<p class="mb-6 text-muted">You don't have permission to access this page. Admin privileges are required.</p>

		<!-- Attempted URL (if not default) -->
		{#if attemptedUrl !== '/admin'}
			<div class="panel mb-6 p-4">
				<p class="mb-1 text-sm text-muted">Attempted to access:</p>
				<code class="text-sm break-all text-accent">{attemptedUrl}</code>
			</div>
		{/if}

		<!-- Actions -->
		<div class="flex flex-col gap-3 sm:flex-row sm:justify-center">
			<a href={resolve('/')} class="btn"> Go Home </a>

			<button onclick={() => window.history.back()} class="btn btn-quiet"> Go Back </button>
		</div>

		<!-- Help text -->
		<p class="mt-8 text-sm text-muted">If you believe you should have access, please contact an administrator.</p>
	</div>
</div>
