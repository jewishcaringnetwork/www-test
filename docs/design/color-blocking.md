# Color blocking

How page sections are set apart by background (#21). Section headings already do
most of that work; backgrounds only help them. Paper is the page's background
and stays the base.

## Rules

1. **Bands only on landing pages.** A page with a hero header (Home, About,
   Tikva House) is a stack of blocks, and bands help tell them apart. A page
   with a plain header (History, Leadership, Services) is simpler or text-heavy,
   so it stays on paper throughout.
2. **The first open section after the hero is white,** and open sections
   alternate paper and white from there.
3. **Self-contained blocks stay on paper:** cards, the contact panel and CTAs.
   Their cards and panels already set them apart, and a white card on a white
   band loses its edge.
4. **Components never pick a background.** The page passes each section's
   `background`, so one page's choices can't leak into another's.
5. **Blue is for emphasis, not a default.** At most one blue band per page, and
   the open section after it is white.
6. **No gold band.** Gold is a secondary accent and the Donate button's fill,
   not a section background.

## Colors and contrast

The backgrounds are semantic tokens in `src/css/global/tokens.css`.

- **paper:** `--color-surface`, the page itself.
- **white:** `--color-surface-raised`, edged top and bottom with
  `--color-border-subtle`, since white is only 1.06:1 against paper.
- **blue:** `data-scheme="brand"`, for the impact block. The scheme redefines
  the same tokens, so a block's text, headings and links follow without knowing
  about bands:

| On the blue band | Token                      | Contrast |
| ---------------- | -------------------------- | -------- |
| Body and heading | `--color-text`             | 7.5:1    |
| Supporting text  | `--color-text-muted`       | 5.9:1    |
| Links            | `--color-text-interactive` | 7.5:1    |
| Focus ring       | `--color-focus-ring`       | 4.3:1    |

Links on blue are white like the body text, so they are always underlined.

Nothing switches the scheme back inside a band, so a light card can't sit on
blue as things stand.

## Tints

`--color-surface-accent` is a light blue for decorative emphasis inside a block:
an icon chip, a highlight panel. It isn't a section background, so it doesn't
count against rule 5. Rule 3 applies only when the tinted panel is the whole
block; a panel inside an open section leaves that section's background to rules
2 and 5.

The tint is only 1.11:1 on white and 1.04:1 on paper, so a tinted panel takes a
`--color-border-accent-subtle` edge (1.27:1 on white, 1.20:1 on paper), about as
strong as a card's `--color-border-subtle`. A small shape like an icon chip can
go without one. Every text token passes AA on the tint (`--color-text-muted` is
the lowest, at 6.0:1).

## Where it lives

- `src/components/blocks/section.astro` takes `background` (`paper`, `white` or
  `blue`) and sets `data-background`; blue also sets `data-scheme="brand"`.
- `src/css/block/section.css` paints the white band and its edges.
- `src/css/global/tokens.css` holds the brand scheme's token values.
- Backgrounds are set in each page's `.astro` file.
