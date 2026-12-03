import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
	donateEmbedSrc,
	donateEmbedUrl,
	funds,
	fundSlug,
	fundSlugs,
} from './funds.ts';

describe('funds', () => {
	it('slugs are unique', () => {
		assert.equal(new Set(fundSlugs).size, funds.length);
	});

	it('slugs drop punctuation', () => {
		assert.equal(fundSlug('Food & Shabbos Packages'), 'food-shabbos-packages');
		assert.equal(fundSlug('Tikva House'), 'tikva-house');
	});
});

describe('donateEmbedSrc', () => {
	it('is the plain form without a fund', () => {
		assert.equal(donateEmbedSrc(), donateEmbedUrl);
	});

	it("preselects the fund with Admire's exact label, %20-encoded", () => {
		assert.equal(
			donateEmbedSrc('Tikva House'),
			`${donateEmbedUrl}?Funds=Tikva%20House`,
		);
		assert.equal(
			donateEmbedSrc('Food & Shabbos Packages'),
			`${donateEmbedUrl}?Funds=Food%20%26%20Shabbos%20Packages`,
		);
	});
});
