import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { funds, fundSlug, fundSlugs } from './funds.ts';

describe('funds', () => {
	it('slugs are unique', () => {
		assert.equal(new Set(fundSlugs).size, funds.length);
	});

	it('slugs drop punctuation', () => {
		assert.equal(fundSlug('Food & Shabbos Packages'), 'food-shabbos-packages');
		assert.equal(fundSlug('Tikva House'), 'tikva-house');
	});
});
