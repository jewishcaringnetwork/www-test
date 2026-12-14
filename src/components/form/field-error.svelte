<!--
	A field's or group's error line. Hidden until the form's script finds a
	problem and fills in `[data-error-text]`.
-->
<script lang="ts">
	import Phosphor from '~/components/phosphor.svelte';

	const { id }: { id: string } = $props();
</script>

<p {id} class="error | text-small" hidden>
	<Phosphor name="warning-circle" size={20} />
	<span data-error-text></span>
</p>

<style>
	.error {
		display: flex;
		align-items: center;
		gap: var(--space-3xs);
		margin-block-end: 0;
		color: var(--color-status-danger);

		&[hidden] {
			display: none;
		}
	}
</style>
