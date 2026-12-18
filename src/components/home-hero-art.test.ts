import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { LAYOUTS, ROOT_PX, STILL_MIN_WIDTH } from '../lib/hero-orbit.ts';

// A container query can't read a constant, so the thresholds are written out
// in the component, in rem so they follow the visitor's text size like the
// cards do; this keeps them in step with the layouts.
describe('home hero art', () => {
	const source = readFileSync(
		new URL('./home-hero-art.astro', import.meta.url),
		'utf8',
	);
	const query = (px: number) =>
		new RegExp(`@container hero-art \\(inline-size < ${px / ROOT_PX}rem\\)`);

	it('switches to the narrow still cards below the wide layout', () => {
		const [wide] = LAYOUTS;
		assert.match(source, query(wide.minWidth));
	});

	it('hides the still cards below the smallest frame they fit', () => {
		assert.match(source, query(STILL_MIN_WIDTH));
	});
});
