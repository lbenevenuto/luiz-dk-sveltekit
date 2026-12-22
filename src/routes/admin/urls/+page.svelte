<script lang="ts">
	import { tick } from 'svelte';
	import { enhance } from '$app/forms';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { toast } from '$lib/stores/toast.svelte';
	import { formatDate } from '$lib/utils/date';
	import { ALLOWED_PAGE_SIZES } from '$lib/utils/constants';
	import type { PageProps, SubmitFunction } from './$types';

	let { data, form }: PageProps = $props();
	let searchInput = $derived(data.q);

	let dialog = $state<HTMLDialogElement>();
	let errorBox = $state<HTMLDivElement>();
	let linkToDelete = $state<(typeof data.urls)[number]>();
	let deleting = $state(false);

	async function confirmDelete(link: (typeof data.urls)[number]) {
		linkToDelete = link;
		// The buttons must exist before the dialog opens, or focus lands on the dialog instead of Cancel.
		await tick();
		dialog?.showModal();
	}

	const submitDelete: SubmitFunction = ({ formData }) => {
		deleting = true;
		return async ({ result, update }) => {
			await update();
			deleting = false;
			dialog?.close();
			if (result.type === 'success') toast.success(`Deleted /s/${formData.get('shortCode')}`);
			else errorBox?.scrollIntoView({ block: 'center' });
		};
	};

	function buildUrl(overrides: Record<string, string | undefined>) {
		const entries: [string, string][] = [];
		const has = (key: string) => Object.hasOwn(overrides, key);
		const q = has('q') ? overrides.q : data.q;
		const userId = has('userId') ? overrides.userId : data.userIdFilter;
		const anonymous = has('anonymous') ? overrides.anonymous : data.anonymous ? 'true' : undefined;
		const pg = has('page') ? overrides.page : String(data.page);
		const ps = has('pageSize') ? overrides.pageSize : String(data.pageSize);

		if (q) entries.push(['q', q]);
		if (anonymous === 'true') {
			entries.push(['anonymous', 'true']);
		} else if (userId) {
			entries.push(['userId', userId]);
		}
		if (pg && pg !== '1') entries.push(['page', pg]);
		if (ps && ps !== '10') entries.push(['pageSize', ps]);

		const qs = entries.map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join('&');
		return qs ? `?${qs}` : page.url.pathname;
	}

	function handleSearch(e: SubmitEvent) {
		e.preventDefault();
		goto(buildUrl({ q: searchInput || undefined, page: '1' }));
	}

	function clearFilters() {
		searchInput = '';
		goto(page.url.pathname);
	}

	const hasFilters = $derived(data.q || data.userIdFilter || data.anonymous);
</script>

<div class="space-y-6">
	<div class="flex items-center justify-between">
		<h2 class="text-2xl font-bold text-white">URL Management</h2>
		<div class="text-sm text-gray-400">
			{data.total} URL{data.total !== 1 ? 's' : ''} found
		</div>
	</div>

	{#if form?.error}
		<div bind:this={errorBox} role="alert" class="rounded-lg border border-red-800 bg-red-900/20 p-4">
			<p class="text-red-400">{form.error}</p>
			{#if form.retry}
				<form method="POST" action="?/delete" use:enhance={submitDelete} class="mt-2">
					<input type="hidden" name="id" value={form.retry.id} />
					<input type="hidden" name="shortCode" value={form.retry.shortCode} />
					<button type="submit" class="rounded-md bg-red-600 px-3 py-1 text-sm font-medium text-white hover:bg-red-500">
						Retry
					</button>
				</form>
			{/if}
		</div>
	{/if}

	<!-- Search & Filters -->
	<div class="rounded-lg bg-gray-800 p-4">
		<form onsubmit={handleSearch} class="flex flex-col gap-4 md:flex-row md:items-end">
			<div class="flex-1">
				<label for="search" class="mb-1 block text-sm font-medium text-gray-300">Search</label>
				<input
					id="search"
					type="text"
					bind:value={searchInput}
					placeholder="Search by short code or URL..."
					class="w-full rounded-md border border-gray-600 bg-gray-700 px-3 py-2 text-sm text-white placeholder-gray-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
				/>
			</div>
			<div class="flex gap-2">
				<button
					type="submit"
					class="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
				>
					Search
				</button>
				{#if hasFilters}
					<button
						type="button"
						onclick={clearFilters}
						class="rounded-md bg-gray-600 px-4 py-2 text-sm font-medium text-gray-200 hover:bg-gray-500"
					>
						Clear
					</button>
				{/if}
			</div>
		</form>

		<!-- Active Filters -->
		{#if data.userIdFilter}
			<div class="mt-3 flex items-center gap-2 text-sm text-gray-400">
				<span>Filtered by user:</span>
				<span class="rounded-full bg-indigo-900/50 px-2.5 py-0.5 text-xs font-medium text-indigo-300">
					{data.owners[data.userIdFilter]?.name ?? data.userIdFilter}
				</span>
				<a href={buildUrl({ userId: undefined, anonymous: undefined })} class="text-gray-500 hover:text-gray-300">
					&times;
				</a>
			</div>
		{/if}
		{#if data.anonymous}
			<div class="mt-3 flex items-center gap-2 text-sm text-gray-400">
				<span>Showing:</span>
				<span class="rounded-full bg-gray-700 px-2.5 py-0.5 text-xs font-medium text-gray-300">
					Anonymous URLs only
				</span>
				<a href={buildUrl({ anonymous: undefined })} class="text-gray-500 hover:text-gray-300"> &times; </a>
			</div>
		{/if}
	</div>

	<!-- URL Table -->
	<div class="overflow-hidden rounded-lg bg-gray-800">
		<div class="overflow-x-auto">
			<table class="w-full">
				<thead class="bg-gray-700">
					<tr>
						{#each ['Short Code', 'Original URL', 'User', 'Created', 'Expires', 'Actions'] as heading (heading)}
							<th
								class="px-6 py-3 text-left text-xs font-medium tracking-wider whitespace-nowrap text-gray-300 uppercase"
							>
								{heading}
							</th>
						{/each}
					</tr>
				</thead>
				<tbody class="divide-y divide-gray-700">
					{#each data.urls as url (url.id)}
						<tr class="hover:bg-gray-750 transition-colors">
							<td class="px-6 py-4 whitespace-nowrap">
								<a
									href="/s/{url.shortCode}"
									target="_blank"
									rel="noopener noreferrer"
									class="font-mono text-sm text-indigo-400 hover:text-indigo-300"
								>
									{url.shortCode}
								</a>
							</td>
							<td class="max-w-xs truncate px-6 py-4">
								<a
									href={url.originalUrl}
									target="_blank"
									rel="noopener noreferrer"
									class="text-sm text-blue-400 hover:text-blue-300"
									title={url.originalUrl}
								>
									{url.originalUrl}
								</a>
							</td>
							<td class="px-6 py-4 whitespace-nowrap">
								{#if url.userId}
									{@const owner = data.owners[url.userId]}
									<a
										href={buildUrl({ userId: url.userId, anonymous: undefined, page: '1' })}
										class="text-sm text-gray-300 hover:text-white"
										title="Filter by this user"
									>
										{owner?.name ?? url.userId}
										{#if owner?.email}
											<span class="block text-xs text-gray-500">{owner.email}</span>
										{/if}
									</a>
								{:else}
									<a
										href={buildUrl({ anonymous: 'true', userId: undefined, page: '1' })}
										class="text-sm text-gray-500 italic hover:text-gray-300"
										title="Filter anonymous URLs"
									>
										anonymous
									</a>
								{/if}
							</td>
							<td class="px-6 py-4 text-sm whitespace-nowrap text-gray-400">
								{formatDate(url.createdAt)}
							</td>
							<td class="px-6 py-4 whitespace-nowrap">
								{#if url.expiresAt}
									{@const expired = new Date(url.expiresAt) < new Date()}
									<span class="text-sm {expired ? 'text-red-400' : 'text-gray-400'}">
										{formatDate(url.expiresAt)}
										{#if expired}
											<span class="ml-1 text-xs">(expired)</span>
										{/if}
									</span>
								{:else}
									<span class="text-sm text-gray-500">Never</span>
								{/if}
							</td>
							<td class="px-6 py-4 text-sm whitespace-nowrap">
								<button
									type="button"
									aria-label="Delete /s/{url.shortCode}"
									disabled={deleting}
									onclick={() => confirmDelete(url)}
									class="text-gray-400 transition-colors hover:text-red-400 disabled:opacity-50"
								>
									Delete
								</button>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>

		{#if data.urls.length === 0}
			<div class="px-6 py-12 text-center">
				<p class="text-gray-400">No URLs found</p>
			</div>
		{/if}
	</div>

	<!-- Pagination -->
	<div class="flex items-center justify-between">
		<div class="flex items-center gap-3">
			<span class="text-sm text-gray-400">
				Page {data.page} of {data.totalPages || 1} ({data.total} entries)
			</span>
			<select
				value={data.pageSize}
				onchange={(e) => goto(buildUrl({ pageSize: e.currentTarget.value, page: '1' }))}
				class="rounded-md border border-gray-600 bg-gray-700 px-2 py-1 text-sm text-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
			>
				{#each ALLOWED_PAGE_SIZES as size (size)}
					<option value={size}>{size} / page</option>
				{/each}
			</select>
		</div>
		<div class="flex gap-2">
			{#if data.page > 1}
				<a
					href={buildUrl({ page: String(data.page - 1) })}
					class="rounded-md bg-gray-700 px-3 py-2 text-sm font-medium text-gray-200 hover:bg-gray-600"
				>
					Previous
				</a>
			{/if}
			{#if data.page < data.totalPages}
				<a
					href={buildUrl({ page: String(data.page + 1) })}
					class="rounded-md bg-gray-700 px-3 py-2 text-sm font-medium text-gray-200 hover:bg-gray-600"
				>
					Next
				</a>
			{/if}
		</div>
	</div>
</div>

<dialog
	bind:this={dialog}
	aria-labelledby="delete-title"
	class="m-auto w-[calc(100%-2rem)] max-w-lg rounded-lg border border-gray-700 bg-gray-800 p-6 text-gray-300 backdrop:bg-gray-950/70"
>
	{#if linkToDelete}
		<h2 id="delete-title" class="text-lg font-semibold text-white">Delete /s/{linkToDelete.shortCode}?</h2>
		<p class="mt-2 text-sm">Visitors will no longer be sent to this address. You can't undo this.</p>
		<p class="mt-4 max-h-40 overflow-y-auto rounded-md bg-gray-900 px-3 py-2 text-sm break-all">
			{linkToDelete.originalUrl}
		</p>
		<form method="POST" action="?/delete" use:enhance={submitDelete} class="mt-6 flex justify-end gap-3">
			<input type="hidden" name="id" value={linkToDelete.id} />
			<input type="hidden" name="shortCode" value={linkToDelete.shortCode} />
			<button
				type="button"
				onclick={() => dialog?.close()}
				class="rounded-md bg-gray-700 px-4 py-2 text-sm font-medium text-gray-200 hover:bg-gray-600"
			>
				Cancel
			</button>
			<button
				type="submit"
				disabled={deleting}
				class="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-500 disabled:opacity-50"
			>
				{deleting ? 'Deleting…' : 'Delete link'}
			</button>
		</form>
	{/if}
</dialog>
