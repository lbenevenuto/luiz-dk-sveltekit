<script lang="ts">
	import type { PageData } from './$types';
	import AnalyticsDashboard from '#lib/components/AnalyticsDashboard.svelte';
	import { ALLOWED_DAYS } from '#lib/utils/constants.ts';

	let { data }: { data: PageData } = $props();
</script>

<div class="mb-6 flex flex-wrap items-end justify-between gap-x-12 gap-y-4">
	<div>
		<h2 class="section-title">Analytics Dashboard</h2>
		{#if data.filterUser}
			<p class="mt-1 text-muted">
				Viewing stats for
				<span class="font-semibold text-ink">
					{#if data.filterUser.firstName || data.filterUser.lastName}
						{data.filterUser.firstName} {data.filterUser.lastName}
					{:else}
						{data.filterUser.emailAddresses?.[0]?.emailAddress || 'Unknown User'}
					{/if}
				</span>
				<a href="?days={data.days}" class="link ml-2 font-semibold">Clear Filter</a>
			</p>
		{:else}
			<p class="mt-1 text-muted">Overview of redirection activity for the last {data.days} days.</p>
		{/if}
	</div>
	<div class="panel flex p-1">
		{#each ALLOWED_DAYS as days (days)}
			<a
				href="?days={days}{data.filterUser ? `&userId=${data.filterUser.id}` : ''}"
				class="rounded-md px-3 py-1 text-sm font-medium text-muted hover:text-ink aria-[current]:bg-raised aria-[current]:text-ink"
				aria-current={data.days === days ? 'true' : undefined}
			>
				{days} Days
			</a>
		{/each}
	</div>
</div>

<AnalyticsDashboard {data} />
