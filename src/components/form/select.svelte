<!-- A dropdown for a field's `control` snippet. -->
<script lang="ts">
	import type { ControlAttrs } from './context';

	interface Props {
		/** The attributes the field passes to its control snippet. */
		field: ControlAttrs;
		options: readonly { value: string; label: string }[];
		/** The option chosen when the page loads. */
		selected?: string;
	}

	const { field, options, selected }: Props = $props();
</script>

<select class="input" {...field}>
	{#each options as option (option.value)}
		<option value={option.value} selected={option.value === selected}>
			{option.label}
		</option>
	{/each}
</select>
