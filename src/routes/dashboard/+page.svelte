<script lang="ts">
	import type { PageData } from './$types';
	import AnalyticsDashboard from '#lib/components/AnalyticsDashboard.svelte';
	import SEO from '#lib/components/SEO.svelte';
	import { ALLOWED_DAYS } from '#lib/utils/constants.ts';

	let { data }: { data: PageData } = $props();
</script>

<SEO title="My Dashboard" noindex />

<div class="page">
	<div class="mb-6 flex flex-wrap items-end justify-between gap-x-12 gap-y-4">
		<div>
			<h1 class="page-title">My Dashboard</h1>
			<p class="mt-1 text-muted">Overview of your link activity for the last {data.days} days.</p>
		</div>
		<div class="panel flex p-1">
			{#each ALLOWED_DAYS as days (days)}
				<a
					href="?days={days}"
					class="rounded-md px-3 py-1 text-sm font-medium text-muted hover:text-ink aria-[current]:bg-raised aria-[current]:text-ink"
					aria-current={data.days === days ? 'true' : undefined}
				>
					{days} Days
				</a>
			{/each}
		</div>
	</div>

	<AnalyticsDashboard {data} />
</div>
