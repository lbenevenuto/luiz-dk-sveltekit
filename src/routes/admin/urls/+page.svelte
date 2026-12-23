<script lang="ts">
	import { tick } from 'svelte';
	import { enhance } from '$app/forms';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { toast } from '#lib/stores/toast.svelte.ts';
	import { formatDate } from '#lib/utils/date.ts';
	import { ALLOWED_PAGE_SIZES } from '#lib/utils/constants.ts';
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
			// The action URL has no filters or page number, so following it would lose the current search.
			await update({ navigate: false });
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

<div class="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
	<h2 class="section-title">URL Management</h2>
	<p class="text-sm text-muted">
		{data.total} URL{data.total !== 1 ? 's' : ''} found
	</p>
</div>

{#if form?.error}
	<div
		bind:this={errorBox}
		role="alert"
		class="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3 rounded-md border border-danger/40 bg-danger/10 p-4"
	>
		<p class="text-danger">{form.error}</p>
		{#if form.retry}
			<form method="POST" action="?/delete" {@attach enhance(submitDelete)}>
				<input type="hidden" name="id" value={form.retry.id} />
				<input type="hidden" name="shortCode" value={form.retry.shortCode} />
				<button type="submit" class="btn btn-danger py-1.5">Retry</button>
			</form>
		{/if}
	</div>
{/if}

<form onsubmit={handleSearch} class="mt-4 flex flex-col gap-3 md:flex-row md:items-end">
	<div class="flex-1">
		<label for="search" class="mb-1 block text-sm font-medium">Search</label>
		<input
			id="search"
			type="text"
			bind:value={searchInput}
			placeholder="Search by short code or URL..."
			class="field"
		/>
	</div>
	<div class="flex gap-2">
		<button type="submit" class="btn">Search</button>
		{#if hasFilters}
			<button type="button" onclick={clearFilters} class="btn btn-quiet">Clear all</button>
		{/if}
	</div>
</form>

{#if data.userIdFilter}
	<p class="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
		<span>
			Only URLs by <strong class="font-semibold">{data.owners[data.userIdFilter]?.name ?? data.userIdFilter}</strong>
		</span>
		<a href={buildUrl({ userId: undefined, anonymous: undefined })} class="link font-semibold">Clear Filter</a>
	</p>
{/if}
{#if data.anonymous}
	<p class="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
		<span>Only <strong class="font-semibold">anonymous</strong> URLs</span>
		<a href={buildUrl({ anonymous: undefined })} class="link font-semibold">Clear Filter</a>
	</p>
{/if}

<div class="panel mt-4 overflow-x-auto">
	<table class="data-table">
		<thead>
			<tr>
				{#each ['Short Code', 'Original URL', 'User', 'Created', 'Expires', 'Actions'] as heading (heading)}
					<th>{heading}</th>
				{/each}
			</tr>
		</thead>
		<tbody>
			{#each data.urls as url (url.id)}
				<tr>
					<td class="whitespace-nowrap">
						<a href="/s/{url.shortCode}" target="_blank" rel="noopener noreferrer" class="link font-medium">
							{url.shortCode}
						</a>
					</td>
					<td class="w-full max-w-xs min-w-56">
						<a
							href={url.originalUrl}
							target="_blank"
							rel="noopener noreferrer"
							class="block truncate underline-offset-4 -outline-offset-2 hover:underline"
							title={url.originalUrl}
						>
							{url.originalUrl}
						</a>
					</td>
					<td class="whitespace-nowrap">
						{#if url.userId}
							{const owner = $derived(data.owners[url.userId])}
							<a
								href={buildUrl({ userId: url.userId, anonymous: undefined, page: '1' })}
								class="link"
								title="Filter by this user"
							>
								{owner?.name ?? url.userId}
							</a>
							{#if owner?.email}
								<span class="mt-1 block text-muted">{owner.email}</span>
							{/if}
						{:else}
							<a
								href={buildUrl({ anonymous: 'true', userId: undefined, page: '1' })}
								class="link"
								title="Filter anonymous URLs"
							>
								anonymous
							</a>
						{/if}
					</td>
					<td class="whitespace-nowrap">{formatDate(url.createdAt)}</td>
					<td class="whitespace-nowrap">
						{#if url.expiresAt}
							{const expired = $derived(new Date(url.expiresAt) < new Date())}
							<span class={{ 'text-danger': expired }}>
								{formatDate(url.expiresAt)}
								{#if expired}(expired){/if}
							</span>
						{:else}
							<span class="text-muted">Never</span>
						{/if}
					</td>
					<td class="whitespace-nowrap">
						<button
							type="button"
							aria-label="Delete /s/{url.shortCode}"
							disabled={deleting}
							onclick={() => confirmDelete(url)}
							class="link text-danger disabled:opacity-50"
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
	<p class="mt-6 text-muted">No URLs found</p>
{/if}

<div class="mt-4 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 text-sm">
	<div class="flex flex-wrap items-center gap-x-6 gap-y-3">
		<span class="text-muted">Page {data.page} of {data.totalPages || 1}</span>
		<select
			aria-label="Rows per page"
			value={data.pageSize}
			onchange={(e) => goto(buildUrl({ pageSize: e.currentTarget.value, page: '1' }))}
			class="field w-auto py-1.5"
		>
			{#each ALLOWED_PAGE_SIZES as size (size)}
				<option value={size}>{size} per page</option>
			{/each}
		</select>
	</div>
	<div class="flex gap-2">
		{#if data.page > 1}
			<a href={buildUrl({ page: String(data.page - 1) })} class="btn btn-quiet py-1.5">Previous</a>
		{/if}
		{#if data.page < data.totalPages}
			<a href={buildUrl({ page: String(data.page + 1) })} class="btn btn-quiet py-1.5">Next</a>
		{/if}
	</div>
</div>

<dialog
	bind:this={dialog}
	aria-labelledby="delete-title"
	class="m-auto w-[calc(100%-2rem)] max-w-lg rounded-lg border border-line bg-panel p-6 text-ink backdrop:bg-black/60"
>
	{#if linkToDelete}
		<h2 id="delete-title" class="text-lg font-semibold wrap-anywhere">
			Delete /s/{linkToDelete.shortCode}?
		</h2>
		<p class="mt-4 max-h-40 overflow-y-auto rounded-md bg-ground px-3 py-2 text-sm break-all">
			{linkToDelete.originalUrl}
		</p>
		<p class="mt-4 text-sm text-muted">Visitors will no longer be sent to this address. You can't undo this.</p>
		<form method="POST" action="?/delete" {@attach enhance(submitDelete)} class="mt-6 flex justify-end gap-3">
			<input type="hidden" name="id" value={linkToDelete.id} />
			<input type="hidden" name="shortCode" value={linkToDelete.shortCode} />
			<button type="button" onclick={() => dialog?.close()} class="btn btn-quiet">Cancel</button>
			<button type="submit" disabled={deleting} class="btn btn-danger">
				{deleting ? 'Deleting…' : 'Delete link'}
			</button>
		</form>
	{/if}
</dialog>
