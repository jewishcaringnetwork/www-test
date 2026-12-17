<!--
	The Svelte twin of phosphor.astro, for Svelte components (Astro ones can't
	go inside them). Server-only: it reads the icon from disk while rendering.
	Decorative: always aria-hidden, so give the parent its own text.
-->
<script lang="ts">
	import { readFileSync } from 'node:fs';
	import { createRequire } from 'node:module';
	import type { HTMLAttributes } from 'svelte/elements';

	interface Props extends HTMLAttributes<HTMLSpanElement> {
		/** Phosphor icon name in kebab-case, e.g. "hand-heart". */
		name: string;
		weight?: 'regular' | 'light' | 'bold' | 'duotone';
		size?: number;
	}

	const { name, weight = 'regular', size = 24, ...rest }: Props = $props();

	const file = $derived(
		createRequire(import.meta.url).resolve(
			`@phosphor-icons/core/assets/${weight}/${name}${
				weight === 'regular' ? '' : `-${weight}`
			}.svg`,
		),
	);
	const svg = $derived(
		readFileSync(file, 'utf8').replace(
			'<svg ',
			`<svg aria-hidden="true" focusable="false" width="${size}" height="${size}" `,
		),
	);
</script>

<span class="phosphor" {...rest}>{@html svg}</span>

<style>
	.phosphor {
		display: inline-flex;
		flex: none;
	}
</style>
