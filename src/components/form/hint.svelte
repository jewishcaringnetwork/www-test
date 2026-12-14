<!-- One short muted line under a label or legend. -->
<script lang="ts">
	interface Props {
		id: string;
		text: string;
	}

	const { id, text }: Props = $props();
</script>

<p {id} class="hint | text-small" dir="auto">{text}</p>

<style>
	.hint {
		margin-block-end: 0;
		color: var(--color-text-muted);
	}
</style>
