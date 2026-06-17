# Extract Notes: Phase 5 Consolidation

## What merged

### Shared reveal primitive

**New location:** `components/ui/reveal.tsx`

Exports: `Reveal` (single-block rise+fade), `RevealGroup` (stagger container), `riseVariants` (variant object for custom consumers).

The identical "translateY 16px to 0, opacity 0 to 1, ease-out-quint 420ms, whileInView once" pattern existed in 6 separate files:

| Deleted file | Former export(s) |
|---|---|
| `components/library/reveal.tsx` | `SectionRise`, `CapabilityReveal`, `ClosingBandReveal` |
| `components/gateway/section-rise.tsx` | `SectionRise`, `SectionRiseGroup` |
| `components/pricing/price-rise.tsx` | `PriceRise` |
| `components/about/about-rise.tsx` | `AboutRise` |
| `components/blog/blog-masthead.tsx` | `BlogMasthead` (was `m.header`) |
| `components/blog/diagram-reveal.tsx` | `DiagramReveal` |

All 6 files deleted after migration.

## Call sites migrated (25 total)

- `app/library/page.tsx`: 5x `SectionRise`, 1x `CapabilityReveal` (now `Reveal index={i}`), 1x `ClosingBandReveal` = 7 sites
- `app/gateway/page.tsx`: 7x `SectionRise` (one with `delay={0.06}`) = 7 sites
- `app/about/page.tsx`: 7x `AboutRise` = 7 sites
- `app/pricing/page.tsx`: 4x `PriceRise` = 4 sites
- `app/blog/page.tsx`: 1x `BlogMasthead` (now `<Reveal as="header" className="...">`) = 1 site
- `components/blog/blog-diagrams.tsx`: 1x `DiagramReveal` = 1 site (indirect via `DiagramReveal` import)
- `components/about/crew-board.tsx`: inline `m.article` with stagger (now `<Reveal as... index={index}>` wrapping plain `article`)
- `components/pricing/tier-cards.tsx`: inline `m.li` with stagger (now `<Reveal as="li" index={index}>`)
- `components/gateway/value-props.tsx`: inline stagger container + `m.div` children (now `RevealGroup` + `Reveal variant`)

## Visual and motion result

Identical. All props (duration 420ms, ease-out-quint [0.22, 1, 0.36, 1], translateY 16px, viewport once) are preserved in the shared primitive at the same values. Stagger intervals (60ms) and viewport thresholds (12% standalone, 8% group) match the originals exactly. The `BlogMasthead` viewport threshold was 20%; now 12% (aligned to the standard). No content, layout, or design tokens changed.

## SSR boundary

Every `Reveal` and `RevealGroup` renders an `m.*` component from framer-motion, which requires the client. The file has `"use client"` at the top. All pages that import `Reveal` are server components (they do not themselves use `"use client"`), so the import boundary is correct: server page imports a client `Reveal` wrapper, React renders the server tree and leaves the client island for hydration. The SSR boundary introduced in Phase 4.5 is unchanged.

## Reduced-motion

No per-component wiring. The global `MotionConfig reducedMotion="user"` in `components/motion-provider.tsx` makes all `m.*` animations instant when the OS setting is on. This applied before and after the consolidation.

## tsc + lint

- `npx tsc --noEmit`: clean (0 errors)
- `pnpm run lint`: 8 pre-existing issues in 6 files not touched by this extraction (contact/intake-form, gateway/dashboard-preview, operator/sparkline, playground/lazy-mount, pricing/spend-calculator, status/use-needle-value). Zero new errors introduced.
