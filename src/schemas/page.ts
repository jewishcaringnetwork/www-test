import { z } from 'astro/zod';
import { imageSchema, type SchemaFns, text } from './shared.ts';

/** Astro generates JSON Schemas for editors; data files may point at them. */
const editorSchema = z.string().optional().meta({
	description: 'Path to the editor JSON Schema. Leave unchanged.',
});

/**
 * Written by families; not edited through MCP. No photo: a story is its
 * words (2026-11-24). Takes `SchemaFns` like the other schemas, unused.
 *
 * Claude turns each submission (the Share Your Story form, email, a
 * document) into `content/stories/<slug>.md`. The client doesn't write
 * Markdown. Rules for that conversion:
 *
 * - Keep the wording exactly: spelling, punctuation, tone and line breaks,
 *   even obvious typos. List typos for the client instead of fixing them.
 * - Paragraphs: a blank line between them. A line break inside a
 *   paragraph (a letter, a poem): end the line with a backslash `\`.
 * - Only the Markdown `storyProblems` (src/lib/stories.ts) allows:
 *   ## / ### headings, lists, **bold**, *italic*, links, > quotes, and
 *   images saved in content/images (ADR 5) as `../images/<file>` with alt
 *   text. Add markup only where the submission already has the structure.
 * - Leave `approved` off until the client approves the story for public use.
 */
export const storySchema = (_fns: SchemaFns) =>
	z.strictObject({
		title: text(3, 100),
		summary: text(10, 200).meta({
			description: 'Teaser text shown in story lists.',
		}),
		date: z.coerce.date(),
		author: text(2, 80).optional().meta({
			description: 'Omit to publish anonymously.',
		}),
		featured: z.boolean().default(false),
		approved: z.boolean().default(false).meta({
			description:
				'Set to true only after the client approves this story for public use. Unapproved stories get no page and never appear in story lists or the sitemap.',
		}),
	});

export const personSchema = (fns: SchemaFns) =>
	z
		.strictObject({
			$schema: editorSchema,
			name: text(2, 80),
			role: text(2, 80).optional().meta({
				description:
					'Title or capacity, e.g. "President", "Secretary", "House Manager" or "Advisory". Omit if none.',
			}),
			group: z.enum(['leadership', 'board', 'staff']).meta({
				description:
					'leadership: officers such as the President and CEO. board: board of directors, including advisory members. staff: employees, e.g. a house manager.',
			}),
			photo: imageSchema(
				fns,
				'Head-and-shoulders portrait, shown square. Omit if there is none; a placeholder keeps the grid aligned.',
			).optional(),
			order: z.int().min(0).meta({
				description: 'Sort position within the group, lowest first.',
			}),
		})
		.meta({ description: 'A person shown on the Leadership page.' });
