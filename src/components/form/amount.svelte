<!--
	A money amount for a field's `control` snippet: suggested amounts as
	buttons above one dollar input. A button fills in the input, so the
	input is the only control and the form submits one `amount`. The form's
	script wires the buttons (`data-amount`) and keeps `aria-pressed` on the
	one matching the input.
-->
<script lang="ts">
	import type { ControlAttrs } from './context';

	interface Props {
		/** The attributes the field passes to its control snippet. */
		field: ControlAttrs;
		/** Suggested amounts in whole dollars. */
		presets: readonly number[];
		/** Smallest amount accepted, in dollars. */
		min?: number;
	}

	const { field, presets, min = 1 }: Props = $props();

	const dollars = (amount: number) => `$${amount.toLocaleString('en-US')}`;
</script>

<div class="amount | stack">
	<ul class="cluster" role="list" aria-label="Suggested amounts">
		{#each presets as preset (preset)}
			<li>
				<button
					type="button"
					class="btn text-label"
					data-variant="secondary"
					data-amount={preset}
					aria-pressed="false"
					aria-controls={field.id}
				>
					{dollars(preset)}
				</button>
			</li>
		{/each}
	</ul>
	<div class="money">
		<span class="currency" aria-hidden="true">$</span>
		<input
			class="input"
			type="number"
			inputmode="decimal"
			step="0.01"
			{min}
			data-invalid={`Enter an amount of at least ${dollars(min)}.`}
			{...field}
		/>
	</div>
</div>

<style>
	.amount {
		--stack-gap: var(--space-xs);
	}

	.cluster {
		--cluster-gap: var(--space-2xs);

		margin: 0;
		padding: 0;
	}

	button {
		padding-inline: var(--space-s);
		font-variant-numeric: tabular-nums;

		/* Set by the form's script, so Svelte can't see it used */
		&:global([aria-pressed='true']) {
			border-color: var(--color-surface-interactive);
			background: var(--color-surface-interactive);
			color: var(--color-on-interactive);
		}
	}

	/* The $ sits inside the input's box, so the amount reads as money */
	.money {
		position: relative;
		max-inline-size: 12rem;
	}

	.currency {
		position: absolute;
		inset-block: 0;
		inset-inline-start: var(--space-xs);
		display: flex;
		align-items: center;
		color: var(--color-text-muted);
		pointer-events: none;
	}

	input {
		padding-inline-start: var(--space-l);
		font-variant-numeric: tabular-nums;
	}
</style>
