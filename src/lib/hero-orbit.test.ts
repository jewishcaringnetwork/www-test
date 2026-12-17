import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
	cardOpacity,
	easeInOut,
	type Layout,
	layoutFor,
	LAYOUTS,
	Orbit,
	ROOT_PX,
	spawnInterval,
	spotOffset,
	STILL_MIN_WIDTH,
	stillSpots,
	TIMING,
} from './hero-orbit.ts';

const [wide, narrow] = LAYOUTS;

function mulberry32(seed: number): () => number {
	let a = seed;
	return () => {
		a = (a + 0x6d2b79f5) | 0;
		let t = Math.imul(a ^ (a >>> 15), 1 | a);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

function assertClose(actual: number, expected: number, tolerance = 1e-9) {
	assert.ok(
		Math.abs(actual - expected) <= tolerance,
		`expected ${actual} to be within ${tolerance} of ${expected}`,
	);
}

describe('spawnInterval', () => {
	it('spaces cards so a new one fades in a third into the oldest fade-out', () => {
		assertClose(spawnInterval(wide), 1.972, 0.001);
		assertClose(spawnInterval(narrow), 2.958, 0.001);
	});
});

describe('easeInOut', () => {
	it('eases quadratically in and out', () => {
		assertClose(easeInOut(0), 0);
		assertClose(easeInOut(0.25), 0.125);
		assertClose(easeInOut(0.5), 0.5);
		assertClose(easeInOut(1), 1);
	});
});

describe('cardOpacity', () => {
	it('fades in, holds, then fades out', () => {
		assertClose(cardOpacity(0), 0);
		assertClose(cardOpacity(0.875), 0.5);
		assertClose(cardOpacity(1.75), 1);
		assertClose(cardOpacity(3.25), 1);
		assertClose(cardOpacity(6.5), 0);
	});

	it('is 0 outside the stay', () => {
		assertClose(cardOpacity(-1), 0);
		assertClose(cardOpacity(7), 0);
	});
});

describe('layoutFor', () => {
	it('picks by frame width', () => {
		assert.equal(layoutFor(narrow.minWidth - 1), null);
		assert.equal(layoutFor(narrow.minWidth)?.name, 'narrow');
		assert.equal(layoutFor(wide.minWidth - 1)?.name, 'narrow');
		assert.equal(layoutFor(wide.minWidth)?.name, 'wide');
		assert.equal(layoutFor(1200)?.name, 'wide');
	});

	// Cards grow with the root size, so a frame that fits them at 16px is too
	// small for them at 20px.
	it('scales the thresholds with the root font size', () => {
		const scale = 20 / ROOT_PX;
		assert.notEqual(layoutFor(wide.minWidth, 20)?.name, 'wide');
		assert.equal(layoutFor(wide.minWidth * scale - 1, 20)?.name, 'narrow');
		assert.equal(layoutFor(wide.minWidth * scale, 20)?.name, 'wide');
		assert.equal(layoutFor(narrow.minWidth, 20), null);
		assert.equal(layoutFor(narrow.minWidth * scale - 1, 20), null);
		assert.equal(layoutFor(narrow.minWidth * scale, 20)?.name, 'narrow');
	});
});

describe('stillSpots', () => {
	it('spreads the still cards out', () => {
		assert.deepEqual(stillSpots(wide), [0, 2, 4]);
		assert.deepEqual(stillSpots(narrow), [0, 2]);
	});
});

function assertFits(layout: Layout, spots: number[], t: number, width: number) {
	const { w, h } = layout.card;
	const height = 0.75 * width;
	const boxes = spots.map((spot) => spotOffset(layout, spot, t, width));
	for (const { x, y } of boxes) {
		assert.ok(Math.abs(x) + w / 2 <= width / 2, `x ${x} at t ${t}`);
		assert.ok(Math.abs(y) + h / 2 <= height / 2, `y ${y} at t ${t}`);
	}
	for (let a = 0; a < boxes.length; a++) {
		for (let b = a + 1; b < boxes.length; b++) {
			const apart = Math.abs(boxes[a].x - boxes[b].x) >= w
				|| Math.abs(boxes[a].y - boxes[b].y) >= h;
			assert.ok(apart, `spots ${spots[a]} and ${spots[b]} overlap at t ${t}`);
		}
	}
}

describe('geometry', () => {
	for (const layout of LAYOUTS) {
		const all = Array.from({ length: layout.spots }, (_, spot) => spot);
		for (const width of [layout.minWidth, layout.minWidth + 200]) {
			it(`${layout.name} cards never overlap or leave a ${width}px frame`, () => {
				for (let i = 0; i < 720; i++) {
					assertFits(layout, all, (i / 720) * TIMING.turn, width);
				}
			});
		}

		it(`${layout.name} still cards fit from ${layout.minWidth}px`, () => {
			for (let width = layout.minWidth; width <= 1200; width++) {
				assertFits(layout, stillSpots(layout), 0, width);
			}
		});
	}

	// Below narrow.minWidth nothing orbits, but the still art still uses
	// narrow's still spots, and hides its cards below STILL_MIN_WIDTH. A 320px
	// phone at the default text size has a ~273px frame.
	it(`narrow still cards fit down to a ${STILL_MIN_WIDTH}px frame`, () => {
		for (let width = STILL_MIN_WIDTH; width < narrow.minWidth; width++) {
			assertFits(narrow, stillSpots(narrow), 0, width);
		}
	});
});

describe('Orbit', () => {
	const labelCount = 22;

	function assertDistinct(values: number[], what: string) {
		assert.equal(new Set(values).size, values.length, `repeated ${what}`);
	}

	for (const layout of LAYOUTS) {
		it(`${layout.name}: schedules cards without clashes`, () => {
			const orbit = new Orbit(layout, labelCount, mulberry32(7));
			const shown = new Map<number, number>();
			let previous = new Map<number, number>();
			let lastEmptied: number | undefined;

			for (let step = 0; step <= 300 * 60; step++) {
				orbit.advance(step / 60);
				const { cards } = orbit;
				assert.ok(
					cards.length === layout.visible
						|| cards.length === layout.visible + 1,
					`${cards.length} cards at step ${step}`,
				);
				assertDistinct(cards.map((c) => c.spot), 'spot');
				assertDistinct(cards.map((c) => c.label), 'label on screen');

				const current = new Map(cards.map((c) => [c.id, c.spot]));
				for (const [id, spot] of previous) {
					if (!current.has(id)) lastEmptied = spot;
				}
				for (const card of cards) {
					if (previous.has(card.id) || step === 0) continue;
					assert.notEqual(card.spot, lastEmptied, `card ${card.id}`);
				}
				previous = current;

				for (const card of cards) shown.set(card.id, card.label);
			}

			const order = [...shown.keys()].sort((a, b) => a - b);
			const labels = order.slice(0, labelCount).map((id) => shown.get(id)!);
			assert.equal(labels.length, labelCount);
			assertDistinct(labels, 'label before all have shown');
		});

		it(`${layout.name}: starts full at staggered ages`, () => {
			const orbit = new Orbit(layout, labelCount, mulberry32(1));
			assert.equal(orbit.cards.length, layout.visible);
			assert.deepEqual(
				orbit.cards.map((c) => c.spot).sort(),
				stillSpots(layout).sort(),
			);
			const G = spawnInterval(layout);
			const ages = orbit.cards.map((c) => -c.born).sort((a, b) => a - b);
			ages.forEach((age, k) => assertClose(age, TIMING.fade + k * G));
		});

		it(`${layout.name}: can start with given labels on the still spots`, () => {
			const first = [0, 5, 21].slice(0, layout.visible);
			const orbit = new Orbit(layout, labelCount, mulberry32(5), first);
			const spots = stillSpots(layout);
			for (const card of orbit.cards) {
				assert.equal(card.label, first[spots.indexOf(card.spot)]);
			}

			const shown = new Map<number, number>();
			for (let step = 0; step <= 120 * 60; step++) {
				orbit.advance(step / 60);
				assertDistinct(orbit.cards.map((c) => c.label), 'label on screen');
				for (const card of orbit.cards) shown.set(card.id, card.label);
			}
			const labels = [...shown.keys()]
				.sort((a, b) => a - b)
				.map((id) => shown.get(id)!);
			assertDistinct(labels.slice(0, labelCount), 'label in the first deck');
		});

		it(`${layout.name}: a new deck never deals a label already on screen`, () => {
			// A small deck reshuffles often, so the deck boundary is exercised
			// many times; 2·visible + 1 always leaves an off-screen label to deal.
			const count = 2 * layout.visible + 1;
			const orbit = new Orbit(layout, count, mulberry32(11));
			const shown = new Map<number, number>();
			for (let step = 0; step <= 300 * 60; step++) {
				orbit.advance(step / 60);
				assertDistinct(orbit.cards.map((c) => c.label), 'label on screen');
				for (const card of orbit.cards) shown.set(card.id, card.label);
			}
			const labels = [...shown.keys()]
				.sort((a, b) => a - b)
				.map((id) => shown.get(id)!);
			for (let start = 0; start + count <= labels.length; start += count) {
				assertDistinct(labels.slice(start, start + count), 'label in a deck');
			}
		});

		it(`${layout.name}: a large jump does not burst cards`, () => {
			const orbit = new Orbit(layout, labelCount, mulberry32(3));
			const lastId = () => Math.max(...orbit.cards.map((c) => c.id));
			orbit.advance(10);
			const before = lastId();
			orbit.advance(610);
			assert.ok(lastId() - before <= layout.visible, 'spawned too many');
			assert.ok(orbit.cards.length >= layout.visible);
			assert.ok(orbit.cards.length <= layout.visible + 1);
			assertDistinct(orbit.cards.map((c) => c.spot), 'spot');
		});
	}
});
