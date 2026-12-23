<script lang="ts">
	import SEO from '#lib/components/SEO.svelte';

	const STACK = [
		{ role: 'Framework', name: 'SvelteKit' },
		{ role: 'Runtime', name: 'Bun' },
		{ role: 'Database', name: 'Drizzle ORM + D1' },
		{ role: 'Infrastructure', name: 'Cloudflare Workers' }
	];
</script>

<SEO
	title="About"
	description="A personal playground for exploring modern web development, serverless architecture, and distributed systems."
/>

<div class="page-center max-w-2xl">
	<h1 class="page-title">About luiz.dk</h1>
	<p class="mt-3 text-lg text-muted">
		A personal playground for exploring modern web development, serverless architecture, and distributed systems.
	</p>

	<section class="mt-10">
		<h2 class="section-title">Tech Stack</h2>
		<dl class="panel mt-3 divide-y divide-line">
			{#each STACK as { role, name } (role)}
				<div class="flex justify-between gap-6 px-5 py-3">
					<dt class="text-muted">{role}</dt>
					<dd class="font-medium">{name}</dd>
				</div>
			{/each}
		</dl>
	</section>

	<section class="mt-10">
		<h2 class="section-title">Philosophy</h2>
		<p class="mt-3 leading-7 text-muted">
			The goal of this platform is to build highly performant, type-safe applications that scale automatically. Every
			tool hosted here shares a common design system and authentication layer.
		</p>
	</section>
</div>
