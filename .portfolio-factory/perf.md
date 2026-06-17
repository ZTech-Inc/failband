# Perf + Verify: Phase 8 Wave C findings

Date: 2026-06-14

---

## Bug fixed (blocking all pages)

`app/gateway/actions.ts` exported `EMAIL_RE` (a non-async const) from a `"use server"` file.
Next.js 16 forbids non-async exports from `"use server"` modules. This caused a module error
that propagated as a `pageerror` on every page load (the gateway page chunk is pre-loaded globally).

Fix: moved `EMAIL_RE` to `components/gateway/format.ts` (the existing shared formatter module),
updated `app/gateway/actions.ts` to import it from there, and updated `components/gateway/signup-panel.tsx`
to import from `format.ts` instead of `actions.ts`. TSC and lint both pass clean after the fix.

---

## Part 1: Live verification results

### About founders at 375 (grid layout)

RESOLVED (no change needed). The `CrewBoard` grid in `components/about/crew-board.tsx` is
`grid-cols-1 lg:grid-cols-2`. Computed style confirmed `gridTemplateColumns: "repeat(1, minmax(0px, 1fr))"`.
Cards render 1-per-row at 375px; 2-across only at >=1024px (Tailwind lg). The earlier
report of "2-across cramped" was incorrect.

### Playground signature plays

PASS. Headless Playwright test confirmed:
- "Run" and "Reset" buttons present after hydration.
- Clicking Run: pills advance to HEALTHY/DEGRADED/EJECTED/PROBING states within 3s (state machine ticking).
- Arming a 429-storm fault: pill states shift correctly on next tick cycle.
- Backfill Walker: "Run backfill" button present; after run, readouts show e.g. "18,998,999 logs fetched, 50%, 312 CU".
- Simulate crash: phase pill flips correctly.
- Zero console errors throughout. Zero pageerrors.
- `registerSeed -> useEffect` change confirmed correct (no mutation during React 19 concurrent render).

### Status numbers reconcile

PASS. Per-provider RPS from seed data: 62+8+38+0+45+29+53 = 235, which matches the composite
`rpsCurrent: 235` field exactly. After a 5s ambient tick the composite held at 235 (static mock data,
no live drift). The 429-rate ticked from 0.70% to 0.78% as expected from the ambient update.

### Contact retry flow

PASS (from code). The `IntakeForm` controller in `components/contact/intake-form.tsx`:
- `hadError` state: set to `true` on first error, never reset until success. `NetworkErrorPanel`
  mounts only when `hadError === true` and stays mounted through subsequent retries (`AnimatePresence`
  does not unmount it while `hadError` is true).
- `retrying={status === "submitting"}` shows the in-flight state on the Try Again button.
- The "Try again" button is `disabled={retrying}` during in-flight, preventing double-submit.
- `role="alert"` on `NetworkErrorPanel` ensures screen readers announce the error immediately.
Form stepped correctly through all 4 stages in headless test. Zero errors.

### Console clean sweep (all 9 pages)

ALL PASS after the `EMAIL_RE` fix. Zero console errors, zero nativeButton warnings on:
/, /library, /gateway, /status, /playground, /contact, /about, /docs, /blog.

---

## Part 2: Performance findings

### Hero LCP

112ms (measured headless, Playwright PerformanceObserver). Well under the prior ~140ms reading.
The LCP element is the hero body paragraph (the P element carrying the sub-headline), which
is server-rendered text, no image LCP dependency.

### Bundle composition

GSAP is correctly split into its own chunks and NOT on the home critical path:
- `0ob9ktpvxxpgj.js` 80k (GSAP + ScrollTrigger + useGSAP)
- `1w5v6gc73yu1l.js` 52k (GSAP playground motion)
- `3vkg3gtzyamat.js` 52k (GSAP with ScrollTrigger, signatures)

Framer Motion is correctly split via `LazyMotion`:
- `3pteq2203t3a6.js` 42k, `1nr5rwdqmejss.js` 38k, `203g8r2kndft_.js` 38k (feature chunks)

No `motion.*` (full bundle) found; `m.*` + `domAnimation` pattern is correct throughout.

### Playground heavy interactivity

Already gated by `LazyMount` (IntersectionObserver, 200px rootMargin) in `components/playground/lazy-mount.tsx`.
Both `FailoverSimulator` and `BackfillWalker` mount only on scroll-near (or when the region
intersects). No `next/dynamic` wrapping needed; `LazyMount` serves the same purpose and is
already in place. The approach is hydration-safe via `useMounted` (`useSyncExternalStore`).

### Schematic SVG sizing

Both `components/schematics/failover-band.tsx` and `getlogs-walker.tsx` use `width="100%"`
on their SVG roots with a computed viewBox, scaling responsively. No static pixel width
that could cause overflow or misrepresented sizes at narrow viewports.

### next/image usage

No `<img>` tags found anywhere in `app/` or `components/`. Remote image patterns are
configured for Unsplash and Pexels in `next.config.ts`. No missed `next/image` opportunities.

### Animation layer: transform/opacity only

Confirmed. On page load, animated elements use only `opacity: 1` (Framer settle).
All GSAP signatures use `transform` and `opacity` properties exclusively (relay throw,
pill flip, healthcheck probe, range split, checkpoint stamp, crash drop, needle settle).
The only non-composited transition is `.disclosure-wrapper { transition: grid-template-rows }`,
which is interaction-only (docs nav accordion) and not on any page load path. Modern
Chrome optimizes this pattern. No layout-property animations on load.

### Fonts

All three fonts (`Archivo`, `Source Serif 4`, `JetBrains Mono`) load with `display: swap`
via `next/font/google`. No FOIT. No custom font-face declarations outside Next.js font API.

---

## Cheap wins applied

One fix only: the `EMAIL_RE` export bug (see above). This was the blocking issue.

No other code changes applied. Specific reasons:
- `grid-template-rows` accordion: interaction-only, acceptable.
- `background-size` on `.link-underline-draw`: hover-only, not on-load paint. Changing to
  `background-position` would alter the draw direction and is not worth the churn.
- `will-change: transform` on `.nav-rule::after`: marginal gain on a pseudo-element hover;
  would increase memory consumption for all nav items. Not worth it.
- No `next/dynamic` wrapping added: playground already has `LazyMount`; other pages
  do not have components heavy enough to warrant it.
- No image optimization: no `<img>` tags present to optimize.

---

## tsc + lint status

Both clean (zero errors, zero warnings) after the `EMAIL_RE` fix.

```
npx tsc --noEmit   -> (no output, clean)
pnpm run lint      -> (no output, clean)
```
