import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { SERVICE_CARDS, STILL_CARDS } from './hero-services.ts';

const servicesPage = readFileSync(
	new URL('../pages/services.astro', import.meta.url),
	'utf8',
);
const pageLabels = [...servicesPage.matchAll(/<li>(.*?)<\/li>/g)].map((m) =>
	m[1].replaceAll('&amp;', '&')
);

describe('SERVICE_CARDS', () => {
	it('has 22 cards', () => {
		assert.equal(SERVICE_CARDS.length, 22);
	});

	it('covers every Services page item plus Tikva House', () => {
		const labels = SERVICE_CARDS.map((c) => c.label).sort();
		assert.deepEqual(labels, [...pageLabels, 'Tikva House'].sort());
	});

	it('groups icons as on the Services page', () => {
		const counts: Record<string, number> = {};
		for (const { icon } of SERVICE_CARDS) {
			counts[icon] = (counts[icon] ?? 0) + 1;
		}
		assert.deepEqual(counts, {
			heartbeat: 4,
			'cooking-pot': 5,
			student: 4,
			'sun-horizon': 5,
			ticket: 3,
			'house-line': 1,
		});
	});

	it('uses the gold tone for meals, respite and outings only', () => {
		const gold = new Set(['cooking-pot', 'sun-horizon', 'ticket']);
		for (const { icon, tone } of SERVICE_CARDS) {
			assert.equal(tone, gold.has(icon) ? 'secondary' : 'primary', icon);
		}
	});
});

describe('STILL_CARDS', () => {
	it('picks Nursing Care, Complete Shabbat Meals, Tikva House', () => {
		assert.deepEqual(
			STILL_CARDS.map((i) => SERVICE_CARDS[i].label),
			['Nursing Care', 'Complete Shabbat Meals', 'Tikva House'],
		);
	});
});
