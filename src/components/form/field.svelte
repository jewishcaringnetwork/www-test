<!--
	One form field: visible label, optional hint, an error line the form's
	script fills in, and the control. The field builds the control's id, name
	and ARIA attributes and passes them to the `control` snippet, whose
	control takes them as its `field` prop (docs/adr/0010). Without a
	snippet the control is a one-line text input.

	Inside a group (field-group.svelte) the group owns the error line and the
	"at least one" rule, so the field points at the group's error line and is
	never marked "(optional)". Nor is a field in an optional fieldset
	(fieldset.svelte), whose legend says it.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import {
		type ControlAttrs,
		findGroupContext,
		getFormContext,
		inOptionalFieldset,
	} from './context';
	import FieldError from './field-error.svelte';
	import Hint from './hint.svelte';
	import Input from './input.svelte';

	type Props =
		& {
			/** The name the form submits the answer under. */
			name: string;
			/** Visible label. Required: placeholders are not labels. */
			label: string;
			/** One short line under the label. Omit if the label says it. */
			hint?: string;
			/** The control, given the attributes to spread onto it. */
			control?: Snippet<[ControlAttrs]>;
		}
		& (
			| {
				required: true;
				/** Shown when the answer is empty. Say what to do. */
				missing: string;
			}
			| { required?: false; missing?: never }
		);

	const { name, label, hint, control, required = false, missing }: Props =
		$props();

	const form = getFormContext();
	const group = findGroupContext();
	const markOptional = !group && !inOptionalFieldset();

	const id = $derived(`${form.id}-${name}`);
	const hintId = $derived(hint ? `${id}-hint` : undefined);
	const errorId = $derived(group ? undefined : `${id}-error`);
	const attrs: ControlAttrs = $derived({
		id,
		name,
		required,
		'aria-describedby': [hintId, errorId ?? group?.errorId]
			.filter(Boolean)
			.join(' ') || undefined,
		'data-field': true,
		'data-grouped': group ? true : undefined,
		'data-missing': missing,
		'data-error-id': errorId,
	});
</script>

<div class="field">
	<label for={id} class="text-label" dir="auto">
		{label}
		{#if !required && markOptional}<span class="optional">{
					' '
				}(optional)</span>{/if}
	</label>
	{#if hint && hintId}<Hint id={hintId} text={hint} />{/if}
	{#if errorId}<FieldError id={errorId} />{/if}
	{#if control}
		{@render control(attrs)}
	{:else}
		<Input field={attrs} />
	{/if}
</div>

<style>
	/* Its own gap, not a .stack: a stack's --stack-gap would also set
	   this field's distance from the one above */
	.field {
		display: flex;
		flex-direction: column;
		gap: var(--space-3xs);
	}

	/* The label font at body size: never smaller than the answer */
	label {
		margin-block-end: 0;
		font-size: var(--font-size-m);
	}

	.optional {
		color: var(--color-text-muted);
		font-weight: var(--font-weight-regular, 400);
	}
</style>
