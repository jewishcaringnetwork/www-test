<!--
	The fields of the donate form (docs/adr/0011), for donate-form.astro: the
	gift, the donor, and the card. One-time gifts only; monthly gifts need
	their own decision.
-->
<script lang="ts">
	import { funds, fundSlug } from '~/schemas/funds';
	import Amount from './amount.svelte';
	import CardField from './card-field.svelte';
	import { setFormContext } from './context';
	import Field from './field.svelte';
	import Fieldset from './fieldset.svelte';
	import Input from './input.svelte';
	import Select from './select.svelte';

	setFormContext({ id: 'donate' });

	const presets = [18, 36, 72, 180, 360, 1800] as const;
	const fundOptions = funds.map((fund) => ({
		value: fundSlug(fund),
		label: fund,
	}));
</script>

<section class="stack" aria-labelledby="donate-gift">
	<h2 id="donate-gift" class="text-large">Your gift</h2>
	<!-- Required so it isn't marked optional: it always has a fund chosen -->
	<Field name="fund" label="Fund" required missing="Choose a fund.">
		{#snippet control(attrs)}
			<Select field={attrs} options={fundOptions} selected="general" />
		{/snippet}
	</Field>
	<Field
		name="amount"
		label="Amount"
		required
		missing="Choose or enter an amount."
	>
		{#snippet control(attrs)}
			<Amount field={attrs} {presets} />
		{/snippet}
	</Field>
</section>

<section class="stack" aria-labelledby="donate-details">
	<h2 id="donate-details" class="text-large">Your details</h2>
	<div class="pair">
		<Field
			name="first-name"
			label="First name"
			required
			missing="Enter your first name."
		>
			{#snippet control(attrs)}
				<Input
					field={attrs}
					autocomplete="given-name"
					autocapitalize="words"
				/>
			{/snippet}
		</Field>
		<Field
			name="last-name"
			label="Last name"
			required
			missing="Enter your last name."
		>
			{#snippet control(attrs)}
				<Input
					field={attrs}
					autocomplete="family-name"
					autocapitalize="words"
				/>
			{/snippet}
		</Field>
	</div>
	<Field
		name="email"
		label="Email"
		hint="For your receipt."
		required
		missing="Enter your email address."
	>
		{#snippet control(attrs)}
			<Input field={attrs} type="email" autocomplete="email" />
		{/snippet}
	</Field>
	<Field name="phone" label="Phone">
		{#snippet control(attrs)}
			<Input field={attrs} type="tel" autocomplete="tel" />
		{/snippet}
	</Field>
	<Fieldset
		name="billing"
		legend="Billing address"
		hint="Recommended"
		optional
	>
		<Field name="street" label="Street address">
			{#snippet control(attrs)}
				<Input field={attrs} autocomplete="address-line1" />
			{/snippet}
		</Field>
		<Field name="city" label="City">
			{#snippet control(attrs)}
				<Input field={attrs} autocomplete="address-level2" />
			{/snippet}
		</Field>
		<div class="pair">
			<Field name="state" label="State">
				{#snippet control(attrs)}
					<Input field={attrs} autocomplete="address-level1" />
				{/snippet}
			</Field>
			<Field name="zip" label="ZIP">
				{#snippet control(attrs)}
					<Input field={attrs} autocomplete="postal-code" />
				{/snippet}
			</Field>
		</div>
	</Fieldset>
</section>

<section class="stack" aria-labelledby="donate-payment">
	<h2 id="donate-payment" class="text-large">Payment</h2>
	<Field
		name="card-number"
		label="Card number"
		required
		missing="Enter your card number."
	>
		{#snippet control(attrs)}
			<CardField field={attrs} kind="card-number" />
		{/snippet}
	</Field>
	<div class="pair">
		<Field
			name="exp"
			label="Expiration"
			hint="MM/YY"
			required
			missing="Enter your card’s expiration date."
		>
			{#snippet control(attrs)}
				<CardField field={attrs} kind="exp" />
			{/snippet}
		</Field>
		<Field
			name="cvv"
			label="Security code"
			hint="3 or 4 digits on your card."
			required
			missing="Enter your card’s security code."
		>
			{#snippet control(attrs)}
				<CardField field={attrs} kind="cvv" />
			{/snippet}
		</Field>
	</div>
</section>

<style>
	section {
		--stack-gap: var(--space-m);
	}

	h2 {
		margin-block-end: 0;
		color: var(--color-text-accent);
		font-family: var(--font-family-heading);
		font-weight: var(--font-weight-medium);
	}

	/* Two short fields side by side, stacked when there isn't room */
	.pair {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(12rem, 100%), 1fr));
		gap: var(--space-m);
	}
</style>
