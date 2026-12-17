import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { LAYOUTS } from '../lib/hero-orbit.ts';

// A container query can't read a constant, so the threshold is written out in
// the component; this keeps it in step with the wide layout.
describe('home hero art', () => {
	it('switches to the narrow still cards below the wide layout', () => {
		const source = readFileSync(
			new URL('./home-hero-art.astro', import.meta.url),
			'utf8',
		);
		const [wide] = LAYOUTS;
		assert.match(
			source,
			new RegExp(`@container hero-art \\(inline-size < ${wide.minWidth}px\\)`),
		);
	});
});
