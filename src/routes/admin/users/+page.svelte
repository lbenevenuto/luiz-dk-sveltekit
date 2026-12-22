<script lang="ts">
	import { enhance } from '$app/forms';
	import { formatDate } from '#lib/utils/date.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const error = $derived(form?.error ?? data.error);
</script>

<div class="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
	<h2 class="section-title">User Management</h2>
	<p class="text-sm text-muted">
		{data.users.length} user{data.users.length !== 1 ? 's' : ''} shown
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
								<form method="POST" action="?/setRole" use:enhance>
									<input type="hidden" name="userId" value={user.id} />
									<input type="hidden" name="role" value="admin" />
									<button type="submit" class="link">Make Admin</button>
								</form>
							{:else if !user.isCurrentUser}
								<form method="POST" action="?/setRole" use:enhance>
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
