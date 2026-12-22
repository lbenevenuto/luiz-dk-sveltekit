<script lang="ts">
	import type { FullAutoFill } from 'svelte/elements';

	let {
		type = 'text',
		label,
		value = $bindable(''),
		placeholder = '',
		required = false,
		error = '',
		disabled = false,
		autocomplete = undefined,
		id = ''
	}: {
		type?: 'text' | 'email' | 'password' | 'number';
		label: string;
		value?: string;
		placeholder?: string;
		required?: boolean;
		error?: string;
		disabled?: boolean;
		autocomplete?: FullAutoFill;
		id?: string;
	} = $props();

	const uid = $props.id();
	const inputId = $derived(id || `input-${uid}`);
	const errorId = $derived(`${inputId}-error`);
</script>

<div class="flex flex-col gap-1.5">
	<label for={inputId} class="text-sm font-medium">
		{label}
		{#if required}
			<span class="text-danger">*</span>
		{/if}
	</label>
	<input
		id={inputId}
		{type}
		bind:value
		{placeholder}
		{required}
		{disabled}
		{autocomplete}
		aria-invalid={error ? 'true' : 'false'}
		aria-describedby={error ? errorId : undefined}
		class="field"
	/>
	{#if error}
		<p id={errorId} class="text-sm font-medium text-danger">
			{error}
		</p>
	{/if}
</div>
