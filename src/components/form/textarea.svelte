<!-- A multi-line text control for a field's `control` snippet. -->
<script lang="ts">
	import type { ControlAttrs } from './context';

	interface Props {
		/** The attributes the field passes to its control snippet. */
		field: ControlAttrs;
	}

	const { field }: Props = $props();
</script>

<textarea class="input" rows="8" dir="auto" {...field}></textarea>

<style>
	textarea {
		min-block-size: 10rem;
		resize: vertical;
	}
</style>
