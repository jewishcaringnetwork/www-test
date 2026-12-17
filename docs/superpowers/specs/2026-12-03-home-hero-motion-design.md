# Home hero motion — design

Issue #81, second half. The first half (a larger illustration) shipped in #97 by
cropping `src/assets/images/home-hero.svg` to its artwork.

## Why

The client saw the spinning mark on the earlier Claude-built prototype
(claude-site) and asked for the home illustration to be "maybe interactive".
What we want from it is narrower and more useful than interactivity: **show the
range of what JCN does**. A visitor who glances at the hero should come away
with "they help with everything, all the time". The motion should feel
**constant and consistent**, the way JCN's services are meant to feel: always
something arriving, nothing sudden.

## Goals

- The whole circle (white disc, dashed ring, mark) turns slowly as one piece.
- Service cards, one service each, orbit the circle on fixed spots, fading in
  and out so a few are visible at a time and the set keeps changing.
- The soft gold glow behind the circle drifts and breathes.
- Works on phones too, below the buttons.
- Meets WCAG 2.2 AA.

## Non-goals

- The cards are not links and not a carousel. Nothing in the animation is
  information a visitor needs: the services are listed in "How we help" and on
  `/services`.
- No hover effects. Hover-to-pause was tried and rejected.
- No change to the hero on any other page (Tikva House uses a photo).

## Anti-goals (a failure even if it works)

- Pulling attention away from the heading and the "Give now" / "Need support?"
  actions. Motion stays slow and soft; a card change should read as a shimmer,
  not an event.
- Anything that flashes, jumps or snaps.
- A screen reader announcing cards as they change.
- Pushing the heading or actions below the fold, or shifting layout as cards
  come and go.

## Constraints

- **WCAG 2.2 AA.** 2.2.2 Pause, Stop, Hide: the motion starts by itself and
  lasts more than 5s next to other content, so a visible pause control is
  required (reduced-motion handling alone isn't enough). 2.3.1: no flashing.
  1.4.1: groups are told apart by icon, not color alone. 1.4.11: the pause icon
  needs 3:1 against the page. 2.4.7: visible focus. 2.5.8: 24px targets.
- **Color.** Red, green and amber are status colors (danger, success, warning)
  and must not be used decoratively. Decorative color is brand blue and brand
  gold. Among buttons, gold means Donate, so no control here is filled gold. No
  neutral-colored tiles (they read as disabled).
- **Repo rules (AGENTS.md).** CUBE CSS, tokens only, semantic tokens over
  primitives (ask before using a primitive or inventing a token), logical
  properties, comments say why. Pages are plain Astro (ADR 9).
- **Visual tests** (`tests/visual/`, Playwright) run with `reducedMotion:
  'reduce'` and snapshot `/`. The reduced-motion state is what they capture, so
  it must be stable.

## Approaches

How the cards move (the user picked **A**):

- **A · Orbit (picked).** Cards ride fixed spots that turn with the circle.
  Spacing never changes, so cards can't collide, and the motion is one calm
  rotation that sits well beside the hero text.
- **B · Drift outward.** Cards appear at the circle's edge and float outward as
  they fade, "coming from JCN". More expressive, but each card moves in its own
  direction, which is busier next to the text and harder to keep from
  overlapping.

How it's built (Claude's call; the user talked outcomes, not tooling):

- **One small client script on a single clock (picked).** A
  `requestAnimationFrame` loop drives the spin, glow and cards from one time
  value, so pause, reduced motion and off-screen handling stop everything at
  once. Card scheduling lives in a pure module that `node --test` can cover.
- **CSS animations for spin and glow, script only for cards.** Less script, but
  two clocks to keep in step for pause and resume, and the crossfade timing
  still needs the script.
- **An animation library.** Not needed for transforms and opacity; adds a
  dependency for no gain.

## The design

### Where it lives

- A new component, `src/components/home-hero-art.astro`, renders the animated
  illustration. It's home-only.
- `hero.astro` gets a `media` slot so the home page can pass this component in
  place of `image`. The slot is wrapped in the same `.media` frame (4:3,
  `justify-self: end`, height cap of half the viewport) as an image.
- Unlike an SVG `image`, the slotted art is **shown on narrow screens**, below
  the actions (the grid already stacks there).
- `home-hero.svg` stays: the share card in `site/head.astro` is made from it.
  The disc, ring and mark move into the component as inline SVG so they can
  rotate as one; the three static icon tiles from the SVG are not used.

### Content

- One card per service, from `/services` (21), plus one **Tikva House** card: 22
  labels in six groups. Service labels use the Services page wording exactly.
  "Tickets to Concerts, Plays, Amusement Parks & Sporting Events" is too long
  for a card, so the user changed it to **"Tickets to Shows & Games"** on both
  the card and the Services page (that item only; no other Services wording
  changes without the user's say-so). Tikva House isn't on `/services`; its one
  card says just "Tikva House" (agreed: it's its own group with a single label,
  not the full name).
- Groups, icons (Phosphor, `bold` weight) and tile colors:

  | Group                  | Icon          | Tile |
  | ---------------------- | ------------- | ---- |
  | Care & Counseling      | `heartbeat`   | blue |
  | Meals & Household Help | `cooking-pot` | gold |
  | For Children           | `student`     | blue |
  | Respite & Retreats     | `sun-horizon` | gold |
  | Outings & Events       | `ticket`      | gold |
  | Tikva House            | `house-line`  | blue |

  Tiles use semantic tokens only, and the tone is a data attribute
  (`data-tone="secondary"` for gold):

  - **Blue:** `--color-surface-accent` / `--color-text-accent`, the existing
    pair the "How we help" icons use (blue-600 on blue-50, 6.8:1).
  - **Gold:** a new pair in `src/css/global/tokens.css`, next to the blue one:
    `--color-surface-accent-secondary` (gold-50) and
    `--color-text-accent-secondary` (gold-700), 5.0:1. Under
    `[data-scheme='brand']` both fall back to the blue pair's brand values, so
    dark gold can't land on blue.

  Gold is fine here because the tiles are decoration. Among buttons, gold means
  Donate; nothing interactive in this illustration is filled gold.
- The list sits in one data module next to the component, with a comment
  pointing at `src/pages/services.astro` so the two stay in step.

### Layout

|                | Desktop (frame ≈ 448×336)  | Phone (frame ≈ 343×257)  |
| -------------- | -------------------------- | ------------------------ |
| Spots          | 5                          | 4                        |
| Cards visible  | 3 (4 during a crossfade)   | 2 (3 during a crossfade) |
| Card max width | ~150px                     | ~132px                   |
| Label size     | the site's small text step | 12px minimum             |

- Spots are evenly spaced on an ellipse a little outside the disc's edge (cards
  may overlap the disc; they must never overlap each other or leave the frame).
  The mockups used radii of 140×116 (desktop) and 100×86 (phone).
- Which layout applies is decided by the **frame's width**, not the viewport,
  and rechecked on resize.
- Cards stay upright while their spots turn.

### Timing (agreed in the mockup)

- Circle and spots: one turn every **90s**, linear.
- Each card is on screen **6.5s** in total, including its fades.
- Fades: **1.75s**, ease-in-out (`x<.5 ? 2x² : 1-(-2x+2)²/2`).
- A new card's fade-in starts when the oldest card is two-thirds through its
  fade-out (**overlap of a third** of a fade). With three visible that makes a
  new card every **(6.5 − 1.75/3) / 3 ≈ 2.0s**; with two visible, every **≈
  3.0s**. Something is always fading.
- A new card goes to a free spot, **never the spot that was just emptied**.
- Labels come from a shuffled deck; every label shows once before any repeats.
- **Start full:** on load, the visible cards are already placed at staggered
  points in their lives, so the hero never looks empty.
- Glow: a gold radial gradient that drifts slowly around behind the circle and
  rises and falls in strength over several seconds. No hard edges, no flashing.

### Pausing and accessibility

- The whole illustration is one `<button>`: the big target is easy on phones and
  reachable by keyboard. Its name is "Pause animation", with `aria-pressed`
  showing whether it's paused. It shows the site's focus ring.
- A small, quiet pause/play icon sits in a corner of the frame as the visual
  hint (outlined, no fill or shadow, at least 3:1 against the page). It's a hint
  only; the 24px target is the whole button.
- Click toggles pause. No hover behavior.
- The cards and the art are `aria-hidden`; only the button is exposed.
- **Reduced motion** (`prefers-reduced-motion: reduce`): fully still. No spin,
  glow drift or swapping. A fixed starting set of cards (one each from three
  different groups, the same every load, so visual snapshots stay stable) sits
  on fixed spots. No pause button (nothing moves). Claude's call: an earlier
  idea of a random set per load was dropped for snapshot stability.
- **Off screen or hidden tab:** the clock stops when the frame scrolls out of
  view (`IntersectionObserver`) or the tab is hidden, and resumes where it left
  off.
- **Remember a pause:** if a visitor pauses, it stays paused on their next visit
  (browser storage, wrapped in try/catch; it's a convenience, so it must work
  without storage).
- **Without JavaScript:** the server-rendered state is the reduced-motion state,
  so the hero looks complete. The button only acts once the script runs.
- Only `transform` and `opacity` change, so no layout shift.

## Left to the builder

- The exact tokens for the small label text step and card spacing.
- Exact ellipse radii and card widths, as long as the no-overlap, no-clipping
  rule holds at both layouts. A unit test should check it.
- Glow path and strength, within "slow, soft, no edges".
- Unit tests (`node --test`) for the scheduler: never reuses the just-emptied
  spot, respects the visible count, deck repeats nothing early.
