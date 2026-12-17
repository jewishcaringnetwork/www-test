<!--
	The fields of a form defined in src/schemas/forms.ts, for netlify-form.astro.
	Astro can't pass snippets, so the schema's field types are mapped to
	controls here.
-->
<script lang="ts">
	import type { FormDefinition, FormField } from '~/schemas/forms';
	import Checkbox from './checkbox.svelte';
	import { setFormContext } from './context';
	import FieldGroup from './field-group.svelte';
	import Field from './field.svelte';
	import Input from './input.svelte';
	import Textarea from './textarea.svelte';

	interface Props {
		/** The form's name, which prefixes its fields' ids. */
		form: string;
		fields: FormDefinition['fields'];
	}

	const { form, fields }: Props = $props();

	setFormContext({
		get id() {
			return form;
		},
	});

	/** The schema checks that a required field has a `missing` message. */
	const requirement = (field: FormField) =>
		field.required
			? { required: true as const, missing: field.missing! }
			: {};
</script>

{#snippet text(field: FormField)}
	<Field
		name={field.name}
		label={field.label}
		hint={field.hint}
		{...requirement(field)}
	>
		{#snippet control(attrs)}
			{#if field.type === 'textarea'}
				<Textarea field={attrs} />
			{:else if field.type !== 'checkbox'}
				<Input
					field={attrs}
					type={field.type}
					autocomplete={field.autocomplete}
					autocapitalize={field.autocapitalize}
				/>
			{/if}
		{/snippet}
	</Field>
{/snippet}

{#each fields as item (item)}
	{#if 'fields' in item}
		<FieldGroup
			legend={item.legend}
			hint={item.hint}
			missing={item.missing}
			name={item.fields[0]!.name}
		>
			{#each item.fields as field (field.name)}
				{@render text(field)}
			{/each}
		</FieldGroup>
	{:else if item.type === 'checkbox'}
		<Checkbox name={item.name} label={item.label} hint={item.hint} />
	{:else}
		{@render text(item)}
	{/if}
{/each}
