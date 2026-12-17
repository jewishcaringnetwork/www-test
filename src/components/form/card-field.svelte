<!--
	A card detail for a field's `control` snippet. Sola's card fields
	(iFields) will replace the input, so card details never reach the site
	(docs/adr/0011); the donate form's script never sends these values.

	TODO(#40): load Sola's iFields here once the function and keys exist.
-->
<script lang="ts">
	import type { ControlAttrs } from './context';

	interface Props {
		/** The attributes the field passes to its control snippet. */
		field: ControlAttrs;
		/** Which of Sola's fields this is. */
		kind: 'card-number' | 'exp' | 'cvv';
	}

	const { field, kind }: Props = $props();

	const formats = {
		'card-number': {
			autocomplete: 'cc-number',
			pattern: String.raw`[\d ]{12,23}`,
			invalid: 'Enter the number on the front of your card.',
		},
		exp: {
			autocomplete: 'cc-exp',
			pattern: String.raw`(0[1-9]|1[0-2]) ?\/? ?\d{2}`,
			invalid: 'Enter the date as MM/YY.',
		},
		cvv: {
			autocomplete: 'cc-csc',
			pattern: String.raw`\d{3,4}`,
			invalid: 'Enter the 3 or 4 digits on your card.',
		},
	} as const;

	const format = $derived(formats[kind]);
</script>

<input
	class="input"
	type="text"
	inputmode="numeric"
	autocomplete={format.autocomplete}
	pattern={format.pattern}
	data-invalid={format.invalid}
	data-card-field
	{...field}
/>
