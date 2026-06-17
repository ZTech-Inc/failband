# components/ui

The Failband component toolbox: every primitive here references DESIGN.md tokens through CSS custom properties. No magic numbers, no stock colors, no out-of-system radii.

## Token sources

Colors, radii, type scale, spacing, motion, and shadow tokens all live in `app/globals.css` under `:root` (light) and `.dark, [data-theme="dark"]` (the operator surfaces). Tailwind v4 exposes them via `@theme inline` so you can use them as `bg-[var(--color-paper-0)]`, `text-[var(--color-brick)]`, etc. Never reach past these into hardcoded hex values.

The canonical token values come from `DESIGN.md` and `.impeccable/design.json`. If a value is wrong, fix it there and in `globals.css`; do not patch it inline in a component.

## Accessibility commitments

Every interactive component is keyboard-operable and shows a visible `2px` `--color-brick` focus ring at `2px` offset on `:focus-visible`. Focus rings are never suppressed. Disabled controls are visibly disabled: `--color-neutral-3` fill, reduced-contrast label, `cursor: not-allowed`. Color is never used as the sole signal: every semantic state carries a glyph or label alongside its color (the never-color-alone rule from DESIGN.md). Touch targets are `44 x 44px` minimum. All components meet WCAG AA contrast in every state.

## Modal vs inline panel

**Dialog** (`dialog.tsx`) is a Radix-style centered modal: backdrop dim, focus trap via Base UI's Dialog primitive, Escape and click-outside to dismiss. Use it for actions that require full attention and cannot be dismissed by scrolling away. On mobile it renders as a full-screen bottom sheet.

**Inline panels** (the Gateway sign-up form, the contact intake steps, the docs left-nav on mobile) are page-level affordances, not modals. The modal-as-first-thought reflex is banned: reach for a focused page section, a disclosure, or a slide-in panel before reaching for Dialog.

## Field-manual grid

The grid is strict, visible, and structural: `Container` provides max-width and fluid gutters. `Section` provides the ruled 1px hairline dividers and vertical rhythm. `NavBar` and `Footer` carry the shared shell. The engineering grid (numbered sections, ruled dividers, wide gutters, airy-structural density for marketing, packed-and-tabular for data) is built compositionally using these primitives, not via one-off utility accumulation in page components.

## Component list

| File | What it is |
|---|---|
| `button.tsx` | CVA button with primary, secondary, ghost, destructive, link variants; Base UI `ButtonPrimitive` base |
| `card.tsx` | Paper-0 card with header, title, description, action, content, footer slots |
| `dialog.tsx` | Base UI Dialog: centered modal, full-screen sheet on mobile |
| `section.tsx` | Field-manual section: stamped eyebrow, ruled top border, breathing vertical rhythm |
| `container.tsx` | Max-width + fluid gutters; tracks: default (1280px), prose (768px), wide (1440px), full |
| `nav-bar.tsx` | Site navigation: brand mark, route links, ochre CTA, mobile sheet |
| `footer.tsx` | Ruled footer: studio line, nav columns, MIT note |
