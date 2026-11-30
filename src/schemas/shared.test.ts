import { z } from 'astro/zod';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { hrefSchema, imageSchema, type SchemaFns, text } from './shared.ts';

const fns = {
	image: () => z.string(),
	reference: () => z.string(),
} as unknown as SchemaFns;

describe('text', () => {
	const schema = text(3, 10);

	it('rejects whitespace-only and too-short strings', () => {
		assert.equal(schema.safeParse('   ').success, false);
		assert.equal(schema.safeParse('ab').success, false);
	});

	it('rejects zero-width and punctuation-only strings', () => {
		assert.equal(schema.safeParse('\u200B\u200B\u200B').success, false);
		assert.equal(schema.safeParse('a\u200B\u200B').success, false);
		assert.equal(schema.safeParse('---').success, false);
	});

	it('accepts Hebrew', () => {
		assert.equal(schema.safeParse('תהלים').success, true);
	});

	it('trims', () => {
		assert.equal(schema.parse('  abc  '), 'abc');
	});
});

describe('hrefSchema', () => {
	for (
		const ok of [
			'/about',
			'/donate?fund=tikva-house',
			'/donate?fund=food-shabbos-packages',
			'/donate',
			'/donate#form',
			'https://example.org',
			'tel:+14105341033',
			'mailto:info@tikvahouse.org',
		]
	) {
		it(`accepts ${ok}`, () =>
			assert.equal(hrefSchema.safeParse(ok).success, true));
	}

	for (
		const bad of [
			'javascript:alert(1)',
			'http://example.org',
			'example.org',
			'/has space',
			'//evil.com',
			'/\\evil.com',
			'/\\/evil.com',
			'tel:-',
			'tel:+',
			'/donate?fund=Tikva%20House',
			'/donate?fund=building-fund',
			'/donate?fund=',
		]
	) {
		it(`rejects ${bad}`, () =>
			assert.equal(hrefSchema.safeParse(bad).success, false));
	}
});

describe('imageSchema', () => {
	it('rejects empty alt text', () => {
		assert.equal(
			imageSchema(fns).safeParse({ src: './a.jpg', alt: '' }).success,
			false,
		);
	});
});
