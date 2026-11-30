import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { markdownProblems } from './markdown.ts';

describe('markdownProblems', () => {
	const cases: [string, RegExp][] = [
		['# Title', /## or ###/],
		['#### Deep', /## or ###/],
		['![a photo](a.png)', /images/],
		['Text <span>raw</span>', /HTML/],
		['| a |\n|---|\n| b |', /^$/], // no tables: stays a plain paragraph
		['> quote', /block quotes/],
		['`code`', /inline code/],
		['a\n\n---\n\nb', /horizontal rules/],
		['[x](javascript:alert(1))', /Link "javascript:alert\(1\)"/],
		['[x](http://example.com)', /Link "http:\/\/example.com"/],
	];

	for (const [source, expected] of cases) {
		it(`checks ${JSON.stringify(source)}`, () => {
			assert.match(markdownProblems(source).join(' '), expected);
		});
	}

	it('rejects headings when they are off', () => {
		assert.deepEqual(markdownProblems('## Hi', { headings: false }), [
			'Headings are not allowed here.',
		]);
	});

	it('allows https, tel and mailto links', () => {
		assert.deepEqual(
			markdownProblems(
				'[a](https://example.org) [b](tel:+14106026075) [c](mailto:info@example.org)',
			),
			[],
		);
	});
});

describe('markdownProblems for stories', () => {
	const story = { quotes: true, images: true, gfm: true } as const;

	it('allows quotes and images from content/images with alt text', () => {
		assert.deepEqual(
			markdownProblems(
				'> A nurse told us\n\n![The library at Tikva House](../images/tikva-house-library.jpg)',
				story,
			),
			[],
		);
	});

	it('allows line breaks as typed', () => {
		assert.deepEqual(markdownProblems('Dear JCN,\nThank you', story), []);
	});

	const cases: [string, RegExp][] = [
		['![](../images/a.jpg)', /alt text/],
		['![A photo](https://example.org/a.jpg)', /content\/images/],
		['![A photo](a.jpg)', /content\/images/],
		['# Title', /## or ###/],
		['<div>raw</div>', /HTML/],
		['`code`', /inline code/],
		['| a |\n|---|\n| b |', /tables/],
		['~~struck~~', /strikethrough/],
	];

	for (const [source, expected] of cases) {
		it(`checks ${JSON.stringify(source)}`, () => {
			assert.match(markdownProblems(source, story).join(' '), expected);
		});
	}

	it('still rejects quotes and images on pages', () => {
		assert.match(markdownProblems('> quote').join(' '), /block quotes/);
		assert.match(markdownProblems('![a](../images/a.jpg)').join(' '), /images/);
	});
});
