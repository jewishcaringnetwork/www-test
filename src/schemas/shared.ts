import { z } from 'astro/zod';
import type { ImageFunction } from 'astro:content';
import { fundSlugs } from './funds.ts';

/**
 * Astro's schema helpers, passed in rather than imported, so these schemas can
 * be built outside Astro (tests, the MCP server) with stand-ins.
 */
export type SchemaFns = {
	image: ImageFunction;
	reference: <C extends string>(
		collection: C,
	) => z.ZodType<{ collection: C; id: string }, string>;
};

const invisible = /[\u200B\u2060\uFEFF]/g;
const visible = /[\p{L}\p{N}]/u;

/**
 * Trimmed string with length bounds. Strips zero-width spaces and trims before
 * measuring, so "   " fails min, and requires at least one letter or digit.
 */
export const text = (min: number, max: number) =>
	z
		.string()
		.overwrite((s) => s.replace(invisible, ''))
		.trim()
		.min(min)
		.max(max)
		.refine(
			(s) => visible.test(s),
			'Must contain at least one letter or number.',
		);

const vagueLinkText =
	/^(?:(?:click|tap) here|here|(?:read|learn|see|find out) more|more(?: info)?|(?:this )?link)$/i;

/**
 * Text for a link or button: `text()` plus a ban on wording that says
 * nothing out of context ("Click here", "Read more"), since screen-reader
 * users often browse a page by its links alone.
 */
export const linkText = (min: number, max: number) =>
	text(min, max).refine(
		(s) => !vagueLinkText.test(s.replace(/[\s.:!→>»]+$/u, '')),
		'Say where the link goes, e.g. "See all services", not "Click here" or "Read more".',
	);

export const hrefSchema = z
	.string()
	.regex(
		/^(\/(?![\/\\])[^\s]*|https:\/\/[^\s]+|tel:\+?\d[\d-]*\d|mailto:[^\s@]+@[^\s@]+)$/,
		'Use a site path like /about, a full https:// URL, tel:+14106026075, or mailto:name@example.org',
	)
	.refine(
		(href) => {
			if (!href.startsWith('/donate?')) return true;
			const query = href.slice('/donate?'.length).split('#')[0];
			const fund = new URLSearchParams(query).get('fund');
			return fund === null || fundSlugs.includes(fund);
		},
		`Unknown fund. Use one of: ${fundSlugs.join(', ')}.`,
	)
	.meta({
		description:
			`Link target: a site path starting with / (query strings allowed), an https:// URL, a tel: number, or a mailto: address. To preselect a fund on the donation form, link to /donate?fund=<fund>, e.g. /donate?fund=tikva-house. Funds: ${
				fundSlugs.join(', ')
			}.`,
	});

const imageRule =
	'Places are always fine; staff and volunteers only with permission; families and children only with written consent.';

/** `use` describes where this image appears; the consent rule is always kept. */
export const imageSchema = (fns: SchemaFns, use = 'An image.') =>
	z
		.strictObject({
			src: fns.image().meta({
				description: 'Path to the image file, relative to this content file.',
			}),
			alt: text(5, 150).meta({
				description:
					'Describes what the image shows for someone who cannot see it. Never identify families or children by name.',
			}),
		})
		.meta({ description: `${use} ${imageRule}` });
