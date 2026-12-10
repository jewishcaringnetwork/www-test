# 10. Svelte for form components

- Status: accepted
- Date: 2026-12-10
- Related: jewishcaringnetwork/www-test#40

## Context

The form field component is being rewritten from scratch, driven by the custom
donate form (#40), and every form will move onto it. A field has to tie its
label, hint and error to its control through ids and ARIA attributes. A wiring
mistake doesn't break anything visible; it only breaks the form for screen
reader users, so it should fail the type check instead of shipping.

The field generates those attributes and the control has to receive them. In
Astro, a component can only hand values to its children through slot arguments,
and those aren't type-checked.

## Decision

- Form components are written in Svelte and rendered on the server through
  `@astrojs/svelte`. The field passes its attributes to the control through a
  typed snippet, so `svelte-check` rejects a control that takes the wrong ones.
  It runs in `lint:types`.
- Everything else stays in Astro. Reach for Svelte elsewhere only when it would
  be simpler and clearer than the Astro version, both for composing markup and
  for client-side JavaScript.
- The repo stays on TypeScript 6 until TypeScript 7 can type-check Astro and
  Svelte files.

## Alternatives rejected

- **Astro slot arguments:** one component format and no new dependency, but the
  arguments' types can drift from what the field passes, and a control that
  forgets to spread them fails silently. Catching that needs a custom build-time
  check plus axe tests. The workarounds were worse: a props object shared by the
  field and its control means declaring every field's props up front, and an
  `as={Component}` prop is loosely typed.

## Consequences

- Wiring mistakes in forms fail the type check rather than shipping.
- Default content with an override is built into snippets, so simple fields stay
  one tag.
- Rendered on the server only, Svelte components ship no JavaScript, and Netlify
  still detects the forms. If a form is ever hydrated, the same components work
  as islands without a rewrite.
- The repo has two component formats, and contributors need the rule above for
  choosing between them.
- Astro components can't go inside Svelte ones, so anything a form needs from
  Astro, such as the Phosphor icon, needs a Svelte version.
- TypeScript was downgraded from the 7 beta to 6; type checking, including
  snippet types, works there.
