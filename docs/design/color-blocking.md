# Color blocking

How page sections are set apart by background (#21). Section headings already do
most of that work; backgrounds only help them. Paper is the page's background
and stays the base.

## Rules

1. **Bands only on landing pages.** A page with a hero header (Home, Tikva
   House) is a stack of blocks, and bands help tell them apart. A page with a
   plain header (History, Leadership, Services) is simpler or text-heavy, so it
   stays on paper throughout.
2. **The first open section after the hero is white,** and open sections
   alternate paper and white from there.
3. **Self-contained blocks stay on paper:** cards, the contact panel and CTAs.
   Their cards and panels already set them apart, and a white card on a white
   band loses its edge.
4. **Components never pick a background.** Each page sets its sections'
   backgrounds.
5. **Blue is for emphasis, not a default.** At most one blue band per page, and
   the open section after it is white.
6. **No gold band.** Gold is a secondary accent and the Donate button's fill,
   not a section background.

## Colors and contrast

The backgrounds are the `color.section.*` tokens in `src/tokens/color.json`.

- **paper:** `surface.page`, the page itself.
- **white:** `neutral.0`, edged top and bottom with `border.subtle`, since white
  is only 1.06:1 against paper.
- **blue:** brand blue, for the impact block. The band swaps the text tokens for
  on-brand ones, and a `.card` inside swaps them back:

| On the blue band | Token                     | Contrast |
| ---------------- | ------------------------- | -------- |
| Body and heading | `text.on-brand` (white)   | 7.5:1    |
| Supporting text  | `text.on-brand-secondary` | 5.9:1    |
| Links            | `text.link-on-brand`      | 7.5:1    |
| Focus ring       | `brand.gold`              | 4.3:1    |

Links on blue are white like the body text, so they are always underlined.

## Where it lives

Backgrounds are set by hand for now.
