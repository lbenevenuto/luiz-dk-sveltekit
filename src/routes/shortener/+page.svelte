<script lang="ts">
	import { toast } from '#lib/stores/toast.svelte.ts';
	import SEO from '#lib/components/SEO.svelte';
	import ErrorAlert from '#lib/components/ErrorAlert.svelte';
	import { formatDate } from '#lib/utils/date.ts';
	import { truncateString } from '#lib/utils/format.ts';

	interface ShortenResult {
		shortUrl: string;
		originalUrl: string;
		shortCode: string;
		expiresAt: string | null;
		isExisting?: boolean;
	}

	const MAX_URL_LENGTH = 2048;

	let url = $state('');
	let customCode = $state('');
	let expiresIn = $state<number | null>(null);
	let result = $state<ShortenResult | null>(null);
	let error = $state('');
	let loading = $state(false);

	async function getAuthHeader(): Promise<Record<string, string>> {
		try {
			const token = await window.Clerk?.session?.getToken();
			return token ? { Authorization: `Bearer ${token}` } : {};
		} catch (err) {
			// The API also accepts anonymous requests.
			console.warn('Failed to get Clerk session token:', err);
			return {};
		}
	}

	async function shortenUrl(e: SubmitEvent) {
		e.preventDefault();
		error = '';
		result = null;

		// A maxlength attribute would cut a pasted link and shorten the wrong address.
		if (url.length > MAX_URL_LENGTH) {
			error = `This URL is too long. The limit is ${MAX_URL_LENGTH} characters.`;
			return;
		}

		loading = true;

		try {
			const code = customCode.trim();
			// Read the form before waiting for the token: it can still be edited meanwhile.
			const body = JSON.stringify({
				url,
				...(expiresIn ? { expiresIn: expiresIn * 3600 } : {}),
				...(code ? { customCode: code } : {})
			});
			const response = await fetch('/api/v1/shorten', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json', ...(await getAuthHeader()) },
				body
			});
			const data = (await response.json()) as ShortenResult & { error?: string };

			if (!response.ok) {
				error = data.error || 'Failed to create short URL';
				return;
			}

			result = data;
			url = '';
			customCode = '';
			expiresIn = null;
		} catch (err) {
			console.error(err);
			error = 'Network error. Please try again.';
		} finally {
			loading = false;
		}
	}

	async function copyToClipboard(shortUrl: string) {
		try {
			await navigator.clipboard.writeText(shortUrl);
			toast.success('Copied to clipboard!');
		} catch {
			toast.error('Your browser blocked copying. Select the link and copy it yourself.');
		}
	}
</script>

<SEO title="URL Shortener" description="Fast URL shortener with Hashids, Drizzle ORM, and Cloudflare" />

<div class="page-center max-w-2xl">
	<div class="text-center">
		<h1 class="page-title">URL Shortener</h1>
		<p class="mt-1 text-sm text-muted">Built with Hashids, Drizzle ORM, Bun & Cloudflare Workers</p>
	</div>

	<div class="panel mt-6 p-5 sm:p-6">
		<form onsubmit={shortenUrl} class="grid gap-5 sm:grid-cols-2">
			<div class="sm:col-span-2">
				<label for="url" class="text-sm font-medium">URL to shorten <span class="text-danger">*</span></label>
				<input
					id="url"
					type="url"
					bind:value={url}
					placeholder="https://example.com/very/long/url"
					required
					class="field mt-1.5 py-2.5"
				/>
			</div>

			<div>
				<label for="customCode" class="text-sm font-medium">Custom short code (optional)</label>
				<input
					id="customCode"
					type="text"
					bind:value={customCode}
					onchange={() => (customCode = customCode.trim())}
					placeholder="my-link"
					minlength={3}
					maxlength={50}
					pattern="[a-zA-Z0-9_\-]+"
					title="Letters, numbers, hyphens and underscores"
					aria-describedby="customCode-help"
					class="field mt-1.5"
				/>
				<p id="customCode-help" class="mt-1.5 text-xs leading-5 text-muted">
					Letters, numbers, hyphens, underscores. 3-50 characters. Requires sign-in.
				</p>
			</div>

			<div>
				<label for="expiresIn" class="text-sm font-medium">Expires in (hours, optional)</label>
				<input
					id="expiresIn"
					type="number"
					bind:value={expiresIn}
					placeholder="24"
					min="1"
					max="8760"
					class="field mt-1.5"
				/>
			</div>

			<button type="submit" disabled={loading} class="btn py-2.5 sm:col-span-2">
				{loading ? 'Creating...' : 'Shorten URL'}
			</button>
		</form>

		{#if error}
			<ErrorAlert class="mt-5 text-sm"><strong>Error:</strong> {error}</ErrorAlert>
		{/if}

		{#if result}
			{const { shortUrl, originalUrl, expiresAt, isExisting } = $derived(result)}
			<div role="status" class="mt-5 border-t border-line pt-5">
				<h2 class="text-sm font-medium text-muted">
					{isExisting ? 'Existing Short URL Found' : 'Short URL Created!'}
				</h2>
				<div class="mt-2 flex flex-wrap items-center justify-between gap-3">
					<a href={shortUrl} target="_blank" rel="noopener" class="link text-xl font-semibold break-all">{shortUrl}</a>
					<button type="button" class="btn btn-quiet" onclick={() => copyToClipboard(shortUrl)}>Copy</button>
				</div>
				<p class="mt-3 text-sm text-muted">
					Original:
					<a href={originalUrl} target="_blank" rel="noopener" class="break-all underline-offset-4 hover:underline">
						{truncateString(originalUrl)}
					</a>
				</p>
				{#if expiresAt}
					<p class="mt-1 text-sm text-muted">Expires: {formatDate(expiresAt)}</p>
				{/if}
			</div>
		{/if}
	</div>

	<dl class="mt-6 grid gap-4 text-center text-sm sm:grid-cols-3">
		<div>
			<dt class="font-medium">Hashids</dt>
			<dd class="text-muted">Obfuscated sequential IDs</dd>
		</div>
		<div>
			<dt class="font-medium">Drizzle</dt>
			<dd class="text-muted">Type-safe ORM queries</dd>
		</div>
		<div>
			<dt class="font-medium">Bun</dt>
			<dd class="text-muted">Fast JavaScript runtime</dd>
		</div>
	</dl>
</div>
