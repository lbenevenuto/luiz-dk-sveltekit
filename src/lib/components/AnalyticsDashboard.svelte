<script lang="ts">
	import LineChart from '#lib/components/charts/LineChart.svelte';
	import BarChart from '#lib/components/charts/BarChart.svelte';
	import ErrorAlert from '#lib/components/ErrorAlert.svelte';
	import LoadingSpinner from '#lib/components/LoadingSpinner.svelte';
	import { formatDate } from '#lib/utils/date.ts';
	import { formatNumber } from '#lib/utils/format.ts';
	import { ALLOWED_PAGE_SIZES, DEFAULT_PAGE_SIZE } from '#lib/utils/constants.ts';

	interface Props {
		data: {
			streamed: {
				charts: Promise<{
					charts?: {
						daily: { date: string; count: number }[];
						countries: { label: string; value: number }[];
						browsers: { label: string; value: number }[];
						referrers: { label: string; value: number }[];
					};
					error?: string;
				}>;
			};
			days: number;
			filterUser?: { id: string } | null;
		};
	}

	interface LogRow {
		id: string;
		timestamp: string;
		shortCode: string;
		country: string;
		referrer: string;
		userAgent: string;
		// Present (null = anonymous link) only in admin responses.
		owner?: { name: string; email?: string } | null;
	}

	interface LogData {
		rows: LogRow[];
		totalRows: number;
		page: number;
		pageSize: number;
		totalPages: number;
		error?: string;
	}

	let { data }: Props = $props();

	let logData = $state<LogData | null>(null);
	let logLoading = $state(false);
	let page = $state(1);
	let pageSize = $state<number>(DEFAULT_PAGE_SIZE);

	const totalPages = $derived(logData ? Math.ceil(logData.totalRows / pageSize) : 0);
	const showOwner = $derived(logData?.rows.some((row) => row.owner !== undefined) ?? false);
	const headings = $derived([
		'Time',
		'Short Code',
		...(showOwner ? ['User'] : []),
		'Country',
		'Referrer',
		'User Agent'
	]);

	function goToPage(next: number) {
		page = next;
		fetchLog();
	}

	let fetchId = 0;

	async function fetchLog() {
		const currentFetchId = ++fetchId;
		logLoading = true;
		try {
			const entries: [string, string][] = [
				['days', String(data.days)],
				['page', String(page)],
				['pageSize', String(pageSize)]
			];
			const userId = data.filterUser?.id;
			if (userId) entries.push(['userId', userId]);
			const qs = entries.map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join('&');

			const res = await fetch(`/api/v1/analytics-log?${qs}`);
			if (currentFetchId !== fetchId) return;
			if (res.ok) {
				logData = await res.json();
			} else {
				logData = {
					rows: [],
					totalRows: 0,
					page: 1,
					pageSize,
					totalPages: 0,
					error: 'Failed to load'
				};
			}
		} catch {
			if (currentFetchId !== fetchId) return;
			logData = {
				rows: [],
				totalRows: 0,
				page: 1,
				pageSize,
				totalPages: 0,
				error: 'Failed to load'
			};
		} finally {
			if (currentFetchId === fetchId) {
				logLoading = false;
			}
		}
	}

	// Derive a key that changes when days or userId changes, triggering a refetch
	let lastFetchKey = $state('');
	const fetchKey = $derived(`${data.days}:${data.filterUser?.id ?? ''}`);

	$effect(() => {
		if (fetchKey !== lastFetchKey) {
			lastFetchKey = fetchKey;
			page = 1;
			fetchLog();
		}
	});
</script>

{#snippet bars(title: string, items: { label: string; value: number }[], empty: string)}
	<section class="panel min-w-0 p-5">
		<h2 class="section-title mb-4">{title}</h2>
		{#if items.length > 0}
			<!-- One row per bar, as tall as the rows of the referrer list beside it. -->
			<div style:height="{items.length * 2.5}rem">
				<BarChart data={items} />
			</div>
		{:else}
			<p class="text-muted">{empty}</p>
		{/if}
	</section>
{/snippet}

{#await data.streamed.charts}
	<div class="flex h-72 items-center gap-3">
		<LoadingSpinner size="md" class="border-2 border-line border-t-accent" />
		<p class="text-muted">Loading analytics…</p>
	</div>
{:then result}
	{#if result.error}
		<ErrorAlert message={result.error} />
	{:else if !result.charts}
		<p class="text-muted">There are no statistics to show yet.</p>
	{:else}
		<section class="panel p-5">
			<h2 class="section-title mb-4">Daily Clicks</h2>
			{#if result.charts.daily.length > 0}
				<div class="h-72">
					<LineChart data={result.charts.daily} />
				</div>
			{:else}
				<p class="text-muted">No click data available.</p>
			{/if}
		</section>

		<div class="mt-4 grid gap-4 lg:grid-cols-3">
			{@render bars('Top Countries', result.charts.countries, 'No country data available.')}
			{@render bars('Browsers', result.charts.browsers, 'No browser data available.')}

			<section class="panel min-w-0 p-5">
				<h2 class="section-title mb-4">Top Referrers</h2>
				{#if result.charts.referrers.length > 0}
					<ul>
						{#each result.charts.referrers as referrer (referrer.label)}
							<li class="flex h-10 items-center justify-between gap-6 text-sm">
								<span class="truncate" title={referrer.label}>{referrer.label}</span>
								<span class="font-semibold tabular-nums">{formatNumber(referrer.value)}</span>
							</li>
						{/each}
					</ul>
				{:else}
					<p class="text-muted">No referrer data available.</p>
				{/if}
			</section>
		</div>
	{/if}
{:catch error}
	<ErrorAlert message="The charts could not be loaded: {error.message}" />
{/await}

<section class="mt-8">
	<h2 class="section-title mb-4">Recent Activity Log</h2>

	{#if logLoading && !logData}
		<div class="flex h-32 items-center gap-3">
			<LoadingSpinner size="md" class="border-2 border-line border-t-accent" />
			<p class="text-muted">Loading activity log…</p>
		</div>
	{:else if logData?.error}
		<p class="font-medium text-danger">{logData.error}</p>
	{:else if logData && logData.rows.length > 0}
		<div class={['panel overflow-x-auto', { 'opacity-60': logLoading }]}>
			<table class="data-table">
				<thead>
					<tr>
						{#each headings as heading (heading)}
							<th scope="col">{heading}</th>
						{/each}
					</tr>
				</thead>
				<tbody>
					{#each logData.rows as row (row.id)}
						<tr>
							<td class="whitespace-nowrap text-muted">{formatDate(row.timestamp)}</td>
							<td class="whitespace-nowrap">
								<a href={`/s/${row.shortCode}`} target="_blank" rel="noopener noreferrer" class="link font-medium">
									{row.shortCode}
								</a>
							</td>
							{#if showOwner}
								<td class="whitespace-nowrap">
									{#if row.owner}
										{row.owner.name}
										{#if row.owner.email}
											<span class="block text-xs text-muted">{row.owner.email}</span>
										{/if}
									{:else}
										<span class="text-muted">anonymous</span>
									{/if}
								</td>
							{/if}
							<td class="whitespace-nowrap">{row.country || 'Unknown'}</td>
							<td class="max-w-xs truncate" title={row.referrer}>
								{row.referrer || '-'}
							</td>
							<td class="max-w-xs truncate text-muted" title={row.userAgent}>
								{row.userAgent || '-'}
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
		<div class="mt-4 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 text-sm">
			<div class="flex flex-wrap items-center gap-4">
				<p class="text-muted">
					Page {page} of {totalPages} ({logData.totalRows} entries)
				</p>
				<select
					value={pageSize}
					onchange={(e) => {
						pageSize = Number(e.currentTarget.value);
						goToPage(1);
					}}
					aria-label="Rows per page"
					class="field w-auto py-1.5"
				>
					{#each ALLOWED_PAGE_SIZES as size (size)}
						<option value={size}>{size} per page</option>
					{/each}
				</select>
			</div>
			<div class="flex gap-2">
				{#if page > 1}
					<button onclick={() => goToPage(page - 1)} disabled={logLoading} class="btn btn-quiet py-1.5">
						Previous
					</button>
				{/if}
				{#if page < totalPages}
					<button onclick={() => goToPage(page + 1)} disabled={logLoading} class="btn btn-quiet py-1.5"> Next </button>
				{/if}
			</div>
		</div>
	{:else if logData}
		<p class="text-muted">No redirects have been recorded in the last {data.days} days.</p>
	{/if}
</section>
