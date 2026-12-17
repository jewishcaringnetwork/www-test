<!--
	A "one of these" group, e.g. a phone number or an email: a fieldset whose
	legend asks the question. The group owns the error line and the "at least
	one" rule, which only the form's script checks. Its fields are each
	optional text fields.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { getFormContext, setGroupContext } from './context';
	import FieldError from './field-error.svelte';
	import Hint from './hint.svelte';

	interface Props {
		/** The question the group answers, e.g. "How can we reach you?" */
		legend: string;
		/** Says that one answer is enough, e.g. "A phone number, an email, or both." */
		hint: string;
		/** Shown when every field is empty. Say what to do. */
		missing: string;
		/** Name of the group's first field, for its ids. */
		name: string;
		children: Snippet;
	}

	const { legend, hint, missing, name, children }: Props = $props();

	const form = getFormContext();
	const id = $derived(`${form.id}-${name}-group`);
	const hintId = $derived(`${id}-hint`);
	const errorId = $derived(`${id}-error`);
	setGroupContext({
		get errorId() {
			return errorId;
		},
	});
</script>

<fieldset
	class="stack"
	data-require-one
	data-missing={missing}
	data-error-id={errorId}
	aria-describedby={`${hintId} ${errorId}`}
>
	<legend class="text-label" dir="auto">{legend}</legend>
	<div class="lead | stack">
		<Hint id={hintId} text={hint} />
		<FieldError id={errorId} />
	</div>
	{@render children()}
</fieldset>

<style>
	fieldset {
		--stack-gap: var(--space-m);

		margin: 0;
		padding: 0;
		border: 0;
		min-inline-size: 0;
	}

	/* Same size as the field labels */
	legend {
		padding: 0;
		font-size: var(--font-size-m);
	}

	.lead {
		--stack-gap: var(--space-3xs);
	}
</style>
