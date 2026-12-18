// Orbit math and card scheduling for the home hero. Pure so `node --test` can
// pin the timing and geometry; the hero's script only renders what this says.

export interface Layout {
	name: 'wide' | 'narrow';
	spots: number;
	visible: number;
	/** px at a 16px root; smallest frame width this layout serves */
	minWidth: number;
	/** ellipse radii as fractions of frame width */
	rx: number;
	ry: number;
	/** px at a 16px root, the largest card box, and the label lines it holds */
	card: { w: number; h: number; lines: number };
}

// Card text is set in rem, so every px size here is "px at a 16px root" and
// scales with the visitor's font size. Comparing frame width ÷ root size keeps
// the geometry the same at any root: larger text just means a smaller frame.
export const ROOT_PX = 16;

// Card boxes are measured from real cards, all labels, in the body font
// (system-ui; cards don't use the heading font): wide at --font-size-s wraps
// to at most 3 lines; narrow, on phones, uses --font-size-xs and also wraps
// to 3. Each minWidth is a few px above the narrowest frame where that box
// fits every spot without touching (wide ~430px, narrow ~340px): at minWidth
// the tightest moment of a turn leaves about 2–2.5px between boxes or to the
// frame's edge. Radii sit mid-way in the passing range so small box changes
// don't tip the geometry. Wide first: layoutFor takes the first layout the
// frame is wide enough for.
export const LAYOUTS: readonly [wide: Layout, narrow: Layout] = [
	{
		name: 'wide',
		spots: 5,
		visible: 3,
		minWidth: 440,
		rx: 0.3225,
		ry: 0.29,
		card: { w: 150, h: 58, lines: 3 },
	},
	{
		name: 'narrow',
		spots: 4,
		visible: 2,
		// The frame on a 393px phone; the hero's gutters take ~47px.
		minWidth: 346,
		rx: 0.304,
		// Also low enough that the two still cards (top and bottom) fit a
		// STILL_MIN_WIDTH frame.
		ry: 0.2625,
		card: { w: 132, h: 54, lines: 3 },
	},
];

/**
 * px at a 16px root. Below it the still cards are hidden and only the disc
 * shows; a 320px phone at the default size has a ~273px frame, so this only
 * applies at larger text sizes.
 */
export const STILL_MIN_WIDTH = 270;

/**
 * null below the narrow layout: frames too small to orbit show the still art.
 * `rootPx` is the root font size the frame is shown at.
 */
export function layoutFor(
	frameWidth: number,
	rootPx: number = ROOT_PX,
): Layout | null {
	const width = (frameWidth * ROOT_PX) / rootPx;
	return LAYOUTS.find((l) => width >= l.minWidth) ?? null;
}

/** Seconds. `overlap` is the share of a fade that a new card's fade-in overlaps
 * the oldest card's fade-out. */
export const TIMING: { turn: 90; stay: 6.5; fade: 1.75; overlap: number } = {
	turn: 90,
	stay: 6.5,
	fade: 1.75,
	overlap: 1 / 3,
};

export function spawnInterval(layout: Layout): number {
	return (TIMING.stay - TIMING.overlap * TIMING.fade) / layout.visible;
}

export function easeInOut(x: number): number {
	return x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2;
}

export function cardOpacity(age: number): number {
	const { stay, fade } = TIMING;
	if (age <= 0 || age >= stay) return 0;
	if (age < fade) return easeInOut(age / fade);
	if (age > stay - fade) return easeInOut((stay - age) / fade);
	return 1;
}

/** px from the frame's centre; the frame is 4:3. */
export function spotOffset(
	layout: Layout,
	spot: number,
	t: number,
	frameWidth: number,
): { x: number; y: number } {
	const angle = -Math.PI / 2
		+ (spot * 2 * Math.PI) / layout.spots
		+ (t * 2 * Math.PI) / TIMING.turn;
	return {
		x: layout.rx * frameWidth * Math.cos(angle),
		y: layout.ry * frameWidth * Math.sin(angle),
	};
}

// Alternate spots so the still cards sit apart rather than bunched together.
export function stillSpots(layout: Layout): number[] {
	return [0, 2, 4, 1, 3]
		.filter((spot) => spot < layout.spots)
		.slice(0, layout.visible);
}

export interface OrbitCard {
	id: number;
	label: number;
	spot: number;
	born: number;
}

export class Orbit {
	#layout: Layout;
	#labelCount: number;
	#random: () => number;
	#interval: number;
	#cards: OrbitCard[] = [];
	#deck: number[] = [];
	#nextId = 0;
	#nextSpawn: number;
	#lastEmptied: number | undefined;

	/**
	 * `first` labels the prefilled cards, in `stillSpots` order, so a page
	 * already showing the still cards can hand them to the orbit unchanged.
	 */
	constructor(
		layout: Layout,
		labelCount: number,
		random: () => number = Math.random,
		first: readonly number[] = [],
	) {
		this.#layout = layout;
		this.#labelCount = labelCount;
		this.#random = random;
		this.#interval = spawnInterval(layout);

		// The given labels count as dealt from the first deck, so none of them
		// comes round again before every other label has shown.
		const given = new Set(first.slice(0, layout.visible));
		if (given.size > 0) {
			this.#deck = this.#shuffled().filter((label) => !given.has(label));
		}

		// Start full: the oldest card is already partway through its stay, so the
		// first load looks like any later moment.
		const spots = stillSpots(layout);
		for (let k = layout.visible - 1; k >= 0; k--) {
			this.#add(spots[k], -(TIMING.fade + k * this.#interval), first[k]);
		}
		this.#nextSpawn = this.#interval - TIMING.fade;
	}

	get cards(): readonly OrbitCard[] {
		return this.#cards;
	}

	/** `t` is seconds of motion time and must not decrease. */
	advance(t: number): void {
		// After a long gap, only the latest `visible` spawns would still be on
		// screen; skipping the rest keeps a returning visitor from a burst.
		if (this.#nextSpawn <= t) {
			const due = Math.floor((t - this.#nextSpawn) / this.#interval) + 1;
			const skipped = due - this.#layout.visible;
			if (skipped > 0) this.#nextSpawn += skipped * this.#interval;
		}

		// Spawns and removals interleave in time order so the "just emptied" spot
		// is the one a viewer would have seen empty.
		for (;;) {
			const oldest = this.#cards[0];
			const removeAt = oldest ? oldest.born + TIMING.stay : Infinity;
			if (this.#nextSpawn <= t && this.#nextSpawn <= removeAt) {
				this.#add(this.#pickSpot(), this.#nextSpawn);
				this.#nextSpawn += this.#interval;
			} else if (removeAt < t) {
				this.#cards.shift();
				this.#lastEmptied = oldest.spot;
			} else {
				break;
			}
		}
	}

	#add(spot: number, born: number, label = this.#drawLabel()) {
		this.#cards.push({
			id: this.#nextId++,
			label,
			spot,
			born,
		});
	}

	#pickSpot(): number {
		const taken = new Set(this.#cards.map((c) => c.spot));
		const free = Array.from({ length: this.#layout.spots }, (_, s) => s)
			.filter((s) => !taken.has(s));
		const fresh = free.filter((s) => s !== this.#lastEmptied);
		const choices = fresh.length > 0 ? fresh : free;
		return choices[Math.floor(this.#random() * choices.length)];
	}

	#drawLabel(): number {
		if (this.#deck.length === 0) this.#deck = this.#shuffled();
		// A fresh deck may open with a label still on screen from the last one;
		// taking the next label instead keeps two identical cards from showing.
		const onScreen = new Set(this.#cards.map((c) => c.label));
		const index = Math.max(
			0,
			this.#deck.findIndex((label) => !onScreen.has(label)),
		);
		return this.#deck.splice(index, 1)[0];
	}

	#shuffled(): number[] {
		const deck = Array.from({ length: this.#labelCount }, (_, i) => i);
		for (let i = deck.length - 1; i > 0; i--) {
			const j = Math.floor(this.#random() * (i + 1));
			[deck[i], deck[j]] = [deck[j], deck[i]];
		}
		return deck;
	}
}
