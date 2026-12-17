# Agent notes

Human-maintained. AI tools should never edit; propose changes in chat instead.

<!-- Every line should change agent behavior. If deleting it wouldn't, delete it. -->

## Commands

- New checks/lints: add as `lint:<what>` and append to the `lint` chain.

## Conventions

- Comments say why, not how. The "how" is for the code to demonstrate, and
  should be self-explanatory.
- Comments may briefly state the "what", as long as it's conceptual & not
  something which can be inferred.
- Components are Astro by default. Use Svelte only where the markup or
  client-side JS would be simpler and clearer than the Astro version. See
  ADR 10.

## Gotchas

- If `pnpm` errors about the virtual store, use `aube` with the same command.

## Content schemas (`src/schemas/`)

Schemas will be the MCP tool inputs, so write descriptions for a model reader.

- No `.transform()`: schemas must convert to JSON Schema.
- Never import `astro:content` at runtime in `src/schemas/`; take `SchemaFns`
  (breaks tests).
- `.meta()` replaces a shared schema's description. Pass context through the
  factory instead.
- Enforce content accessibility in the schema (e.g. required alt text), not by
  editor convention.

## CSS

CUBE CSS ([cube.fyi](https://cube.fyi)). Kochav provides the global and
composition layers and a baseline of utilities. Project utilities go in
`src/css/utility/`; project blocks go in `src/css/block/`.

- One-off styles stay in the component's scoped `<style>`.
- Before writing CSS for something, check `src/css/` and `@kochav/css` for an
  existing class. Add a new utility only for a single-purpose rule used by more
  than one block.
- Tokens only; no raw color, spacing, radius or shadow values. Components should
  reach for semantic tokens (`--color-text-muted`) over palette primitives. If
  no semantic token fits, ask instead of using a primitive or inventing one.
- Use Kochav's compositions (`stack`, `cluster`) for layout instead of
  hand-rolled flex and margins. Their config properties (`--stack-gap`,
  `--cluster-gap`) reset on direct children to stop nested compositions
  inheriting them, so set them on the composition element itself, not an
  ancestor. Each file's `Config:` comment lists them.
- Margin and padding utilities (`m-*`, `p-*`) are generated from `space.*`
  tokens by sugarcube. Don't hand-write them.
- Variants are data attributes (`data-size`, `data-tone`), not modifier classes.
- Block CSS opens with a brief comment on what it is, its variants and its
  custom properties.
- Prefer logical properties (`padding-inline`, `max-inline-size`).

## Page and UI changes

Work in this order: copy, then flow, then visuals.

1. **Copy.** Read the surrounding pages and shared components first, and take
   facts, numbers, and voice from the repo. Review the copy with the ux-copy
   skill. Keep it plain, warm, and short. Never invent facts or stats; leave a
   TODO and flag it instead.
2. **Flow.** Check section order and calls to action before touching layout.
   Each page should make clear who it's for and what the reader should do next.
   Show a summary of copy and structure changes before starting visual work.
3. **Visuals.** Run design-critique on the result, then fix what it flags with
   frontend-design. Reuse existing components and tokens, and don't add new
   patterns unless needed.

Keep diffs small and don't touch unrelated pages. When done, list what changed,
any TODOs, and anything skipped.

## Boundaries

- Accessibility target is WCAG 2.2 AA: visible focus styles, 24px minimum target
  size, contrast checked against token pairings.
- Only root `content/` is staff-editable.
- Locked identity (`name`, `legalName`, `ein`) stays in `src/config.ts`; never
  move it into editable content.
- Commits: `Assisted-by: AGENT:MODEL` trailer. Never `Co-Authored-By`.

## See also

- `docs/adr/`: read before changing an architectural decision.
- `docs/design/color-blocking.md`: read before changing section backgrounds,
  color pairings, or page-level color.
- `src/tokens/`: primitive design tokens. Read before adding a color, spacing,
  or type value; the DTCG comments say what each token is for.
- `src/css/global/tokens.css`: semantic design tokens. Read before using a color
  token.
- `node_modules/@kochav/css/`: read the doc comments before using or overriding
  a composition or utility.
