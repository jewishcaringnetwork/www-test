import { z } from 'astro/zod';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { personSchema, storySchema } from './page.ts';
import type { SchemaFns } from './shared.ts';

const fns = {
	image: () => z.string(),
	reference: () => z.string(),
} as unknown as SchemaFns;

const person = personSchema(fns);
const story = storySchema(fns);

const ok = (schema: z.ZodType, data: unknown) => {
	const result = schema.safeParse(data);
	assert.ok(result.success, JSON.stringify(result.error?.issues));
	return result.data as any;
};
const bad = (schema: z.ZodType, data: unknown) =>
	assert.equal(schema.safeParse(data).success, false);

describe('personSchema', () => {
	it('allows a person without a role', () =>
		ok(person, { name: 'Keren Traub', group: 'board', order: 0 }));
	it('rejects a fractional order', () =>
		bad(person, { name: 'Keren Traub', group: 'board', order: 1.5 }));
});

describe('storySchema', () => {
	const minimal = {
		title: 'Our year at Tikva House',
		summary: 'How a week of meals turned into a year of friendship.',
		date: '2026-11-01',
	};

	it('keeps a story unapproved unless marked approved', () => {
		assert.equal(ok(story, minimal).approved, false);
		assert.equal(ok(story, { ...minimal, approved: true }).approved, true);
	});

	it('has no photo field', () =>
		bad(story, {
			...minimal,
			image: { src: './a.jpg', alt: 'A family at Tikva House' },
		}));

	it('rejects a non-boolean approved flag', () =>
		bad(story, { ...minimal, approved: 'yes' }));

	it('describes the approval rule for whoever edits the file', () => {
		assert.match(story.shape.approved.description ?? '', /client/);
	});
});
