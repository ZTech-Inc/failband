# Dead Code Report (Phase 8 Wave A)

## Confirmed Dead

1. **components/ui/card.tsx** - All exports (Card, CardHeader, CardFooter, CardTitle, CardAction, CardDescription, CardContent)
   - File: /Users/rainbow/Documents/ZTech/failband/components/ui/card.tsx
   - Reason: No imports of Card or any Card* exports found anywhere in app/ or components/. This was a scaffolder template that was superseded by inline div-based layouts in actual pages.
   - Confidence: HIGH (grep verified zero references)

2. **tw-animate-css (package.json dependency)**
   - File: /Users/rainbow/Documents/ZTech/failband/package.json:27
   - Reason: Package never imported or referenced anywhere in the codebase. Not used in tailwind config, CSS, or any component. It was likely added speculatively and never used.
   - Confidence: HIGH (0 references found across entire codebase)

## Verified Clean

- Phase 5 extract: No dangling imports to deleted reveal.tsx files (section-rise, price-rise, about-rise, blog-rise). All pages correctly import from consolidated components/ui/reveal.tsx.
- Phase 7 changes: All motion exports (buildRelayThrow, buildPillFlip, etc.) are used. Dialog component is wired in provider-picker. No chip-override or provider-table ARIA orphans found.
- lib/motion.ts exports (staggerSec, pxToken, etc.): All used in home-motion.tsx
- lib/playground/* exports: All motion and state functions used in their respective components
- Dialog.tsx: Used by provider-picker.tsx (DialogTrigger, DialogContent, DialogHeader, etc.)

## Uncertain

None identified.

## Summary

2 confirmed-dead items: unused card.tsx component and unused tw-animate-css dependency. No Phase 5/7 orphans detected.
