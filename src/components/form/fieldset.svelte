<!--
	Related fields under one legend, e.g. a billing address. An optional
	fieldset says so once, in its legend, rather than on every field.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { getFormContext, setFieldsetContext } from './context';
	import Hint from './hint.svelte';

	interface Props {
		legend: string;
		/** Name for the fieldset's ids, e.g. "billing". */
		name: string;
		hint?: string;
		/** Every field inside is optional. */
		optional?: boolean;
		children: Snippet;
	}

	const { legend, name, hint, optional = false, children }: Props = $props();

	const form = getFormContext();
	const hintId = $derived(hint ? `${form.id}-${name}-hint` : undefined);
	setFieldsetContext({
		get optional() {
			return optional;
		},
	});
</script>

<fieldset class="stack" aria-describedby={hintId}>
	<legend class="text-label" dir="auto">
		{legend}
		{#if optional}<span class="optional">{' '}(optional)</span>{/if}
	</legend>
	{#if hint && hintId}<Hint id={hintId} text={hint} />{/if}
	{@render children()}
</fieldset>

<style>
	fieldset {
		--stack-gap: var(--space-m);

		/* Block margins are the surrounding stack's */
		margin-inline: 0;
		padding: 0;
		border: 0;
		min-inline-size: 0;
	}

	/* Same size as the field labels */
	legend {
		padding: 0;
		font-size: var(--font-size-m);
	}

	/* Straight under the legend, like a field's hint under its label */
	legend + :global(.hint) {
		margin-block-start: var(--space-3xs);
	}

	.optional {
		color: var(--color-text-muted);
		font-weight: var(--font-weight-regular, 400);
	}
</style>
