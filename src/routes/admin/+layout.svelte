<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import SEO from '#lib/components/SEO.svelte';

	let { children } = $props();

	// We need to typecase the hrefs to make `resolve` happy with literal types
	const tabs = [
		{ name: 'Analytics', href: '/admin/analytics' as const },
		{ name: 'URLs', href: '/admin/urls' as const },
		{ name: 'Users', href: '/admin/users' as const }
	];

	function isCurrent(href: string) {
		return page.url.pathname.startsWith(href);
	}
</script>

<SEO title={tabs.find((tab) => isCurrent(tab.href))?.name ?? 'Admin'} noindex />

<div class="page">
	<h1 class="page-title">Admin Dashboard</h1>
	<p class="mt-1 text-muted">Manage users and view global analytics.</p>

	<nav class="mt-5 mb-6 flex gap-6 border-b border-line text-sm" aria-label="Tabs">
		{#each tabs as tab (tab.href)}
			<a
				href={resolve(tab.href)}
				class="-mb-px border-b-2 border-transparent pb-3 font-medium text-muted hover:text-ink aria-[current]:border-accent aria-[current]:text-ink"
				aria-current={isCurrent(tab.href) ? 'page' : undefined}
			>
				{tab.name}
			</a>
		{/each}
	</nav>

	{@render children()}
</div>
