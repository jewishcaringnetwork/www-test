<!--
	A yes/no field: box first, label beside it, hint under the label. Sized to
	the text, so it stays quieter than the text fields. Never required, so it
	has no error line or "(optional)" mark. Ticked submits "yes"; unticked
	submits nothing.
-->
<script lang="ts">
	import { getFormContext } from './context';
	import Hint from './hint.svelte';

	interface Props {
		/** The name the form submits "yes" under when ticked. */
		name: string;
		label: string;
		/** One short line under the label. Omit if the label says it. */
		hint?: string;
	}

	const { name, label, hint }: Props = $props();

	const form = getFormContext();
	const id = $derived(`${form.id}-${name}`);
	const hintId = $derived(hint ? `${id}-hint` : undefined);
</script>

<div class="checkbox">
	<input
		type="checkbox"
		value="yes"
		{id}
		{name}
		aria-describedby={hintId}
		data-field
	/>
	<label for={id} class="text-body" dir="auto">{label}</label>
	{#if hint && hintId}
		<div class="hint"><Hint id={hintId} text={hint} /></div>
	{/if}
</div>

<style>
	.checkbox {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		gap: 0 var(--space-2xs);
		align-items: center;
	}

	/* Drawn here rather than left to the browser, so the box has the
	   inputs' edge color and corners in every browser */
	input {
		display: grid;
		place-content: center;
		inline-size: 1.25rem;
		block-size: 1.25rem;
		margin: 0;
		border: 1px solid var(--color-border-strong);
		border-radius: var(--radius-s);
		background: var(--color-surface-raised);
		appearance: none;
		cursor: pointer;

		&::before {
			content: '';
			inline-size: 0.75rem;
			block-size: 0.75rem;
			background: var(--color-on-interactive);
			clip-path: polygon(14% 44%, 0 65%, 50% 100%, 100% 16%, 80% 0%, 43% 62%);
			transform: scale(0);
		}

		&:checked {
			border-color: var(--color-surface-interactive);
			background: var(--color-surface-interactive);

			&::before {
				transform: scale(1);
			}
		}

		/* High-contrast modes drop backgrounds; keep the check visible */
		@media (forced-colors: active) {
			&::before {
				background: CanvasText;
			}
		}
	}

	/* Padding widens the click target without spacing out the hint */
	label {
		margin-block-end: 0;
		padding-block: var(--space-3xs);
		cursor: pointer;
	}

	.hint {
		grid-column: 2;
	}
</style>
