<!--
	A one-line text control for a field's `control` snippet. Email and phone
	answers get a format check: the browser's own without the form's script,
	and the script's message with it.
-->
<script lang="ts">
	import type { HTMLInputAttributes } from 'svelte/elements';
	import { formatErrors, phonePattern } from '~/schemas/forms';
	import type { ControlAttrs } from './context';

	interface Props {
		/** The attributes the field passes to its control snippet. */
		field: ControlAttrs;
		type?: 'text' | 'email' | 'tel';
		autocomplete?: HTMLInputAttributes['autocomplete'];
		autocapitalize?: HTMLInputAttributes['autocapitalize'];
	}

	const { field, type = 'text', autocomplete, autocapitalize }: Props =
		$props();
</script>

<input
	class="input"
	{type}
	{autocomplete}
	{autocapitalize}
	dir={type === 'text' ? 'auto' : undefined}
	pattern={type === 'tel' ? phonePattern : undefined}
	data-invalid={type === 'text' ? undefined : formatErrors[type]}
	{...field}
/>
