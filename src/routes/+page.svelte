<script lang="ts">
	import { resolve } from '$app/paths';
	import SEO from '$lib/components/SEO.svelte';
</script>

<SEO
	title="Home"
	description="A collection of tools and experiments built with modern web technologies. Powered by SvelteKit, Bun, and Cloudflare."
/>

<div class="page-center max-w-4xl">
	<div class="mx-auto max-w-2xl text-center">
		<h1 class="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">Personal Cloud Services</h1>
		<p class="mt-4 text-lg text-balance text-muted">
			A collection of tools, experiments, and utilities built with modern web technologies. Powered by SvelteKit, Bun,
			and Cloudflare.
		</p>
		<div class="mt-7 flex justify-center gap-3">
			<a href={resolve('/shortener')} class="btn">Start shortening</a>
			<a href={resolve('/about')} class="btn btn-quiet">Learn more</a>
		</div>
	</div>

	<dl class="panel mt-14 grid divide-y divide-line sm:grid-cols-3 sm:divide-x sm:divide-y-0">
		<div class="p-6">
			<dt class="font-semibold">URL Shortener</dt>
			<dd class="mt-2 text-sm leading-6 text-muted">
				Fast, secure URL shortening with custom aliases and sequential Hashids. Built for performance and longevity.
			</dd>
		</div>
		<div class="p-6">
			<dt class="font-semibold">Coming Soon</dt>
			<dd class="mt-2 text-sm leading-6 text-muted">
				More tools are currently in development. Stay tuned for updates.
			</dd>
		</div>
		<div class="p-6">
			<dt class="font-semibold">Labs</dt>
			<dd class="mt-2 text-sm leading-6 text-muted">
				Experimental projects and proof-of-concepts testing new frameworks.
			</dd>
		</div>
	</dl>
</div>
