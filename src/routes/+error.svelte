<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
</script>

<svelte:head>
	<title>{page.status} - luiz.dk</title>
</svelte:head>

<div class="page-center max-w-md">
	<div class="text-center">
		<!-- Content -->
		<h1 class="mb-3 text-5xl font-semibold tracking-tight">{page.status}</h1>
		<p class="mb-6 text-muted">
			{#if page.status === 404}
				The page you're looking for doesn't exist or has been moved.
			{:else if page.status === 500}
				Something went wrong on our end. Please try again later.
			{:else}
				{page.error?.message || 'An unexpected error occurred.'}
			{/if}
		</p>

		<!-- Actions -->
		<div class="flex flex-col gap-3 sm:flex-row sm:justify-center">
			<a href={resolve('/')} class="btn"> Go Home </a>

			<button onclick={() => window.history.back()} class="btn btn-quiet"> Go Back </button>
		</div>
	</div>
</div>
