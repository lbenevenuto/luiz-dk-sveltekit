<script lang="ts">
	import { enhance } from '$app/forms';
	import { formatDate } from '#lib/utils/date.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const error = $derived(form?.error ?? data.error);

	// SvelteKit goes to the action's address after a role change, so it needs the page number to stay here.
	const setRoleAction = $derived(data.page > 1 ? `?/setRole&page=${data.page}` : '?/setRole');
</script>

<div class="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
	<h2 class="section-title">User Management</h2>
	<p class="text-sm text-muted">
		{data.total} user{data.total !== 1 ? 's' : ''}
	</p>
</div>

{#if error}
	<p role="alert" class="mt-4 rounded-md border border-danger/40 bg-danger/10 p-4 text-danger">{error}</p>
{/if}

<div class="panel mt-4 overflow-x-auto">
	<table class="data-table">
		<thead>
			<tr>
				<th>Name</th>
				<th>Email</th>
				<th>Role</th>
				<th>Joined</th>
				<th>Actions</th>
			</tr>
		</thead>
		<tbody>
			{#each data.users as user (user.id)}
				<tr>
					<td class="whitespace-nowrap">
						{#if user.firstName || user.lastName}
							<span class="font-medium">{user.firstName || ''} {user.lastName || ''}</span>
						{:else}
							<span class="text-muted">{user.email || 'No name'}</span>
						{/if}
					</td>
					<td class="whitespace-nowrap">{user.email || 'No email'}</td>
					<td class={{ 'text-accent': user.role === 'admin' }}>{user.role === 'admin' ? 'Admin' : 'User'}</td>
					<td class="whitespace-nowrap">{formatDate(user.createdAt)}</td>
					<td class="whitespace-nowrap">
						<div class="flex gap-5">
							<a href="/admin/analytics?userId={user.id}" class="link">View Stats</a>
							{#if user.role !== 'admin'}
								<form method="POST" action={setRoleAction} {@attach enhance()}>
									<input type="hidden" name="userId" value={user.id} />
									<input type="hidden" name="role" value="admin" />
									<button type="submit" class="link">Make Admin</button>
								</form>
							{:else if !user.isCurrentUser}
								<form method="POST" action={setRoleAction} {@attach enhance()}>
									<input type="hidden" name="userId" value={user.id} />
									<input type="hidden" name="role" value="user" />
									<button type="submit" class="link">Remove Admin</button>
								</form>
							{/if}
						</div>
					</td>
				</tr>
			{/each}
		</tbody>
	</table>
</div>
{#if data.users.length === 0}
	<p class="mt-6 text-muted">No users found</p>
{/if}

{#if data.page > 1 || data.totalPages > 1}
	<div class="mt-4 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 text-sm">
		<span class="text-muted">Page {data.page} of {data.totalPages}</span>
		<div class="flex gap-2">
			{#if data.page > 1}
				<a href="?page={Math.min(data.page - 1, data.totalPages)}" class="btn btn-quiet py-1.5">Previous</a>
			{/if}
			{#if data.page < data.totalPages}
				<a href="?page={data.page + 1}" class="btn btn-quiet py-1.5">Next</a>
			{/if}
		</div>
	</div>
{/if}
