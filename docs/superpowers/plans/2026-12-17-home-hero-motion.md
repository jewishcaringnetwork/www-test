# Home Hero Motion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use
> superpowers:subagent-driven-development or superpowers:executing-plans to
> implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for
> tracking.

**Goal:** Replace the home hero's static illustration with a slowly turning
circle whose service cards orbit, fade in and fade out, with pause, reduced
motion and a phone layout.

**Architecture:** Pure, unit-tested TypeScript in `src/lib/` holds the orbit
math, the card scheduler and the motion clock. A home-only Astro component
server-renders the still state (also the reduced-motion and no-JS state) and a
small `<script>` drives it from one `requestAnimationFrame` clock. `hero.astro`
gains a `media` slot to host it.

**Tech Stack:** Astro 7, TypeScript run directly by `node --test` (imports use
`.ts` extensions), CUBE CSS with Kochav, sugarcube tokens, Phosphor icons via
`src/components/phosphor.astro`, Playwright visual tests.

**Spec:** `docs/superpowers/specs/2026-12-03-home-hero-motion-design.md`

## Global Constraints

- Timing: turn **90s** linear; stay **6.5s** total; fades **1.75s** ease-in-out
  `x<.5 ? 2x² : 1-(-2x+2)²/2`; fade overlap **1/3** of a fade.
- Layouts: wide = **5 spots, 3 visible**; narrow = **4 spots, 2 visible**;
  chosen by the frame's width, not the viewport.
- A new card goes to a free spot, never the one just emptied. Labels come from a
  shuffled deck; none repeats until all have shown.
- Start full: visible cards already placed at staggered ages on load.
- Only `transform` and `opacity` animate.
- Copy: Services page wording exactly, except the one item the user changed to
  **"Tickets to Shows & Games"** (on the card and on `/services`). Tikva House
  card says **"Tikva House"**. No other copy changes.
- Color: semantic tokens only. Blue tile = `--color-surface-accent` /
  `--color-text-accent`; gold tile = new `--color-surface-accent-secondary` /
  `--color-text-accent-secondary`, via `data-tone="secondary"`. Never red, green
  or amber; nothing interactive filled gold.
- A11y (WCAG 2.2 AA): whole art is one `<button>` named "Pause animation" with
  `aria-pressed`; cards and art `aria-hidden`; visible focus ring; reduced
  motion = fully still, fixed cards, button disabled; no hover behavior.
- Repo: tokens only, logical properties, data-attribute variants, comments say
  why (AGENTS.md). Commits end `Assisted-by: Claude:<model-id>`, never
  Co-Authored-By. If `pnpm` errors about the virtual store, use `aube`.

## Review Focus

1. **Rotating a phone / resizing across the layout threshold mid-animation:**
   the orbit restarts in the new layout with no overlapping or stale cards.
   Pinned by `layoutFor` boundary tests (Task 2) and the resize check (Task 6).
2. **Returning to a tab after minutes away:** no burst of cards, no jump. Pinned
   by the clock's step clamp and resume tests (Task 3) and a large-jump
   `advance` test (Task 2).
3. **Browser storage that throws** (private mode, blocked site data): the
   animation still runs and pause still works. Pinned in Task 3.
4. **User pauses, scrolls away, scrolls back:** stays paused (off-screen resume
   must not override the visitor's pause). Pinned by the pause-reason tests
   (Task 3).
5. **Reduced motion switched on while the page is open:** motion stops at once
   and the button disables. Pinned by the `change` listener and its browser
   check (Task 6).

---

### Task 1: Service card data and the Services wording

**Files:**

- Create: `src/lib/hero-services.ts`
- Test: `src/lib/hero-services.test.ts`
- Modify: `src/pages/services.astro` (one `<li>` only)

**Interfaces:**

- Produces:
  ```ts
  export type Tone = 'primary' | 'secondary';
  export interface ServiceCard {
  	label: string;
  	icon: string;
  	tone: Tone;
  }
  export const SERVICE_CARDS: readonly ServiceCard[]; // 22, grouped order
  export const STILL_CARDS: readonly number[]; // indices into SERVICE_CARDS
  ```

- [ ] **Step 1: Write the failing test** `hero-services.test.ts`:
  - `SERVICE_CARDS.length === 22`.
  - Every label in `src/pages/services.astro`'s `<li>`s (read the file, match
    `<li>(.*?)</li>`, decode `&amp;` and curly quotes as written) appears in
    `SERVICE_CARDS`, plus exactly one extra label, `'Tikva House'`.
  - Icons by group: heartbeat ×4, cooking-pot ×5, student ×4, sun-horizon ×5,
    ticket ×3, house-line ×1. Tone `'secondary'` exactly for cooking-pot,
    sun-horizon and ticket.
  - `STILL_CARDS` maps to `['Nursing Care', 'Complete Shabbat Meals', 'Tikva
    House']`, in that order (blue, gold, blue).
- [ ] **Step 2: Run** `pnpm test` → FAIL (module missing).
- [ ] **Step 3: Change** in `services.astro` the item "Tickets to Concerts,
      Plays, Amusement Parks & Sporting Events" to `Tickets to Shows & Games`.
      Nothing else on that page.
- [ ] **Step 4: Implement** `hero-services.ts`. Group order and labels as on
      `/services`, Tikva House last. Add a one-line comment that the labels
      mirror `src/pages/services.astro`.
- [ ] **Step 5: Run** `pnpm test` → PASS.
- [ ] **Step 6: Commit** `feat: service labels for the home hero cards`.

### Task 2: Orbit math and card scheduler

**Files:**

- Create: `src/lib/hero-orbit.ts`
- Test: `src/lib/hero-orbit.test.ts`

**Interfaces:**

- Produces:
  ```ts
  export interface Layout {
  	name: 'wide' | 'narrow';
  	spots: number;
  	visible: number;
  	minWidth: number; // px; smallest frame width this layout serves
  	rx: number;
  	ry: number; // ellipse radii as fractions of frame width
  	card: { w: number; h: number }; // px, the largest card box (max label)
  }
  export const LAYOUTS: readonly [wide: Layout, narrow: Layout];
  export function layoutFor(frameWidth: number): Layout;
  export const TIMING: { turn: 90; stay: 6.5; fade: 1.75; overlap: number }; // overlap = 1/3
  export function spawnInterval(layout: Layout): number; // (stay - overlap*fade) / visible
  export function easeInOut(x: number): number;
  export function cardOpacity(age: number): number; // eased; 0 outside [0, stay]
  export function spotOffset(
  	layout: Layout,
  	spot: number,
  	t: number,
  	frameWidth: number,
  ): { x: number; y: number }; // px from frame centre
  export function stillSpots(layout: Layout): number[]; // first `visible` of [0, 2, 4, 1, 3]
  export interface OrbitCard {
  	id: number;
  	label: number;
  	spot: number;
  	born: number;
  }
  export class Orbit {
  	constructor(layout: Layout, labelCount: number, random?: () => number);
  	readonly cards: readonly OrbitCard[];
  	advance(t: number): void; // seconds of motion time, non-decreasing
  }
  ```

Starting values (tune until the geometry test passes; the test is the gate):
wide `{spots 5, visible 3, minWidth 400, rx 0.3125, ry 0.26, card {w 150, h
52}}`, narrow `{spots 4, visible 2, minWidth 0, rx 0.29, ry 0.25, card {w 132, h
70}}`. Card heights assume `--font-size-s` (14px) on at most 2 lines (wide) and
3 lines (narrow); confirm against real cards in Task 6. Spot angle is `-π/2 +
spot·2π/spots + t·2π/turn`; frame height is `0.75 × width`.

Prefill (start full): the constructor places `visible` cards born at `-(fade +
k·G)` for `k = 0…visible-1` (G = `spawnInterval`) and schedules the next spawn
at `G - fade`. Spawning then happens every `G`; a card is removed once `t -
born > stay`, and its spot becomes "just emptied".

- [ ] **Step 1: Write the failing tests:**
  - `spawnInterval(wide) ≈ 1.972`, `spawnInterval(narrow) ≈ 2.958` (±0.001).
  - `easeInOut`: 0→0, 0.25→0.125, 0.5→0.5, 1→1.
  - `cardOpacity`: 0→0, 0.875→0.5, 1.75→1, 3.25→1, 6.5→0, -1→0, 7→0.
  - `layoutFor`: 399→narrow, 400→wide, 1200→wide, 280→narrow.
  - **Geometry:** for each layout, at frame widths `minWidth` (narrow: 288) and
    `minWidth + 200`, for 720 samples of `t` across one turn: no two spots' card
    boxes (centred on `spotOffset`) intersect, and every box lies inside the `w
    × 0.75w` frame.
  - **Scheduler,** with a seeded `random`, stepping `advance` at 1/60s for 300s:
    card count is always `visible` or `visible + 1`; no two cards share a spot;
    a spawned card's spot is never the spot emptied most recently; the first
    `labelCount` labels shown (prefill included) are all distinct.
  - **Large jump:** after `advance(10)`, `advance(610)` leaves at most
    `visible + 1` cards, all with distinct spots.
- [ ] **Step 2: Run** `pnpm test` → FAIL.
- [ ] **Step 3: Implement** `hero-orbit.ts`. On a large jump, spawn at most
      `visible` catch-up cards (only the latest due ones), so returning never
      bursts.
- [ ] **Step 4: Run** `pnpm test` → PASS.
- [ ] **Step 5: Commit** `feat: orbit scheduling for the home hero`.

### Task 3: Motion clock and remembered pause

**Files:**

- Create: `src/lib/motion-clock.ts`
- Test: `src/lib/motion-clock.test.ts`

**Interfaces:**

- Produces:
  ```ts
  export type PauseReason = 'user' | 'offscreen' | 'hidden' | 'reduced';
  export class MotionClock {
  	constructor(maxStep?: number); // seconds, default 0.05
  	pause(reason: PauseReason): void;
  	resume(reason: PauseReason): void;
  	has(reason: PauseReason): boolean;
  	readonly running: boolean; // no reasons held
  	readonly time: number; // seconds of motion so far
  	tick(nowMs: number): number; // advances time if running; returns time
  }
  export const PAUSE_KEY = 'jcn:hero-motion-paused';
  export function readStoredPause(getStorage: () => Storage): boolean;
  export function writeStoredPause(
  	getStorage: () => Storage,
  	paused: boolean,
  ): void;
  ```

- [ ] **Step 1: Write the failing tests:**
  - ticks at 0, 16, 32 ms → time ≈ 0.032; a tick 5000ms later adds only
    `maxStep`.
  - pause('user') then ticks → time unchanged; resume('user') then a tick 5s
    later adds 0 (the first tick after resuming only re-bases).
  - pause('user'), pause('offscreen'), resume('offscreen') → `running` false,
    `has('user')` true.
  - storage: a getter that throws, and a storage whose `getItem`/`setItem` throw
    → `readStoredPause` returns false, `writeStoredPause` doesn't throw; a
    working stub round-trips `true` and `false`.
- [ ] **Step 2: Run** `pnpm test` → FAIL.
- [ ] **Step 3: Implement** `motion-clock.ts`. Store `'1'` for paused; remove
      the key when unpaused.
- [ ] **Step 4: Run** `pnpm test` → PASS.
- [ ] **Step 5: Commit** `feat: motion clock with pause reasons`.

### Task 4: Gold accent tokens and a `media` slot on the hero

**Files:**

- Modify: `src/css/global/tokens.css`
- Modify: `src/components/hero.astro`

**Interfaces:**

- Produces: CSS custom properties `--color-surface-accent-secondary`,
  `--color-text-accent-secondary`; a `media` named slot in `Hero`.

- [ ] **Step 1: Add the tokens** exactly as approved: in `:root`,
      `--color-text-accent-secondary: var(--color-gold-700)` after
      `--color-text-accent`, and `--color-surface-accent-secondary:
      var(--color-gold-50)` after `--color-surface-accent`, each with a short
      why-comment; in `[data-scheme='brand']`, both point at the blue pair's
      brand values (`var(--color-text-accent)`, `var(--color-surface-accent)`).
- [ ] **Step 2: Add the slot.** When `Astro.slots.has('media')`, render it in
      the same `<div class="media">` frame instead of `<Image>` (no
      `data-illustration`, so it stays visible on narrow screens; the grid
      already stacks it under the actions). Update the doc comments on the
      component and on `image` to mention the slot. The `.hero:has(> .media)`
      rules must apply unchanged.
- [ ] **Step 3: Run** `pnpm lint` → PASS, and `pnpm test:visual` → the About and
      Tikva House heroes unchanged (home will change in Task 5).
- [ ] **Step 4: Commit** `feat: hero media slot and gold accent tokens`.

### Task 5: The still illustration (reduced-motion and no-JS state)

**Files:**

- Create: `src/components/home-hero-art.astro`
- Modify: `src/pages/index.astro` (drop the `image` prop, pass `<HomeHeroArt
  slot="media" />`; remove the now-unused `HeroImage` import)

**Interfaces:**

- Consumes: `SERVICE_CARDS`, `STILL_CARDS` (Task 1); `LAYOUTS`, `spotOffset`,
  `stillSpots` (Task 2); the `media` slot and tokens (Task 4).
- Produces (for Task 6), markup contract:
  - `button.art[type=button][aria-label="Pause animation"][aria-pressed=false]`,
    rendered `disabled` and `aria-hidden="true"`; the frame is a size container
    (`container-type: inline-size`).
  - Inside: `.glow`, `.disc` (the circle: a raised-surface disc with a token
    shadow, plus an inline SVG of the dashed ring and the mark, rotated as one
    via `transform` on `.disc`), `.cards`, and `.icon` (pause/play hint).
  - A `<template data-card>` holding one empty `.card`, and a `<template
    data-icons>` holding each of the six Phosphor icons once, keyed by
    `data-icon="<name>"`. The script clones these to build cards; the label list
    itself comes from importing `SERVICE_CARDS`.
  - Each `.card` is a `<span>` (buttons only allow phrasing content) with `--x`
    / `--y` (percent of frame width from centre) and optional
    `data-tone="secondary"`; CSS positions it with `translate: calc(-50% +
    var(--x) * 1cqi) calc(-50% + var(--y) * 1cqi)` from the frame centre.

- [ ] **Step 1: Build the markup and styles.**
  - Disc, ring and mark come from `src/assets/images/home-hero.svg` (the ring
    circle and the mark `<g>`); swap raw hex fills for tokens: disc
    `--color-surface-raised`, ring `--color-border-accent-subtle`, mark
    `--color-brand-blue` / `--color-brand-gold`. Keep `home-hero.svg` (the share
    card uses it).
  - Glow: a radial gradient of `--color-surface-accent-secondary` to
    transparent. If it reads too faint, stop and ask the user rather than
    reaching for a primitive.
  - Still cards: `STILL_CARDS` at `stillSpots`, rendered with both layouts'
    positions (`--x-wide`/`--y-wide`, `--x-narrow`/`--y-narrow`); an `@container
    (inline-size < 400px)` rule switches to the narrow set and hides the third
    card.
  - Card: `--color-surface-raised`, `--radius-m`, a `--shadow-*` token,
    `--font-size-s`, `--font-weight-medium`; max inline size from the layout's
    `card.w`; icon tile with `--radius-s`, blue tokens by default and the
    secondary pair under `[data-tone='secondary']`. Phosphor `weight="bold"`.
  - Corner icon: outlined, `--color-border-strong`, hidden while the button is
    `:disabled`.
  - Block comment at the top of the `<style>`: what it is, its variant
    (`data-tone`) and custom properties (`--x`, `--y`).
- [ ] **Step 2: Verify in the browser** (preview server, `/`): at 1440×900,
      1366×768 and 375×812 the hero shows the still state, the heading and
      actions stay above the fold, cards don't overlap or clip, nothing changes
      layout. `read_console_messages` clean.
- [ ] **Step 3: Run** `pnpm lint` and `pnpm test` → PASS.
- [ ] **Step 4: Commit** `feat: home hero still illustration`.

### Task 6: Motion

**Files:**

- Modify: `src/components/home-hero-art.astro` (add `<script>`)

**Interfaces:**

- Consumes: `Orbit`, `layoutFor`, `spotOffset`, `cardOpacity`, `TIMING` (Task
  2); `MotionClock`, `readStoredPause`, `writeStoredPause` (Task 3); the markup
  contract (Task 5).

Behaviour, each a step-sized change:

- [ ] **Step 1: Start.** If `matchMedia('(prefers-reduced-motion: reduce)')`
      matches, do nothing. Otherwise enable the button (remove `disabled` and
      `aria-hidden`), measure the frame, pick `layoutFor(width)`, replace the
      still cards with an `Orbit`'s prefilled cards, and start one rAF loop:
      `t = clock.tick(now)`; `orbit.advance(t)`; set `.disc`'s rotation to `t /
      TIMING.turn` turns; set each card's `--x`/`--y` from `spotOffset` and its
      `opacity` from `cardOpacity(t - born)`; add and remove card elements by
      `id`; move the glow along a slow closed path and ease its opacity between
      about 0.6 and 1 over several seconds.
- [ ] **Step 2: Pause.** Click toggles `clock.pause('user')` / `resume('user')`,
      flips `aria-pressed`, swaps the corner icon, and calls `writeStoredPause`.
      On start, `readStoredPause` true → begin paused.
- [ ] **Step 3: Stop when unseen.** `IntersectionObserver` on the frame →
      `pause/resume('offscreen')`; `visibilitychange` →
      `pause/resume('hidden')`. Stop the rAF loop while `!clock.running`;
      restart it on resume.
- [ ] **Step 4: Reduced motion live.** A `change` listener on the media query:
      on reduce, pause `'reduced'`, restore the still cards, disable the button;
      on clear, start as in Step 1.
- [ ] **Step 5: Resize.** A `ResizeObserver` on the frame; when `layoutFor`
      changes, build a new `Orbit` for the new layout (prefilled) and replace
      the cards.
- [ ] **Step 6: Verify in the browser:**
  - 1440×900 and 375×812: cards orbit, crossfade, never overlap or clip (sample
    card rects for 30s via `javascript_tool`, comparing every pair); measure the
    tallest real card against `card.h` from Task 2, and fix the layout constants
    if it's taller.
  - Click and Enter/Space pause and resume; `aria-pressed` flips; focus ring
    visible; reload keeps the pause.
  - Scroll the hero off screen and back: a paused hero stays paused.
  - Reduced motion: the in-app browser can't emulate it, so check it with `pnpm
    test:visual` (Playwright runs with `reducedMotion: 'reduce'`): the home
    snapshot shows the still cards and no corner icon.
  - Resize from 1440 to 375 wide mid-animation: switches to 2 cards, no overlap.
  - Console clean.
- [ ] **Step 7: Run** `pnpm lint` and `pnpm test` → PASS.
- [ ] **Step 8: Commit** `feat: home hero motion`.

### Task 7: Snapshots, review and PR

**Files:**

- Modify: visual snapshots under `tests/visual/` (home, desktop and mobile)

- [ ] **Step 1: Run** `pnpm test:visual` → home snapshots differ (new art;
      mobile now shows it). Inspect each diff image: only the home hero changed.
- [ ] **Step 2: Update** with `pnpm test:visual:update`; re-run → PASS.
- [ ] **Step 3: Design pass** (AGENTS.md "Page and UI changes"): run the
      design-critique skill on desktop and phone screenshots; fix anything it
      flags that's in scope, and list the rest.
- [ ] **Step 4: Commit** `test: update home snapshots for hero motion`.
- [ ] **Step 5: Open a draft PR** to `main`: what changed, the Services wording
      change, the new tokens, verification done, anything skipped. Body
      references #81 (closes it). End the body with the attribution line.
