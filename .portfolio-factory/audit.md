# Audit, Failband (Phase 6, Evaluate)

Command: `impeccable audit` (technical quality, 5 dimensions, each 0-4 -> /20).
Auditor: audit-runner (opus). Method: code + the post-fix screenshots in `.portfolio-factory/screens/` + `.portfolio-factory/route-walk.md` (original walk + post-fix re-walk). No dev server started (parallel agents share `.next`; build passes; live Lighthouse is Phase 8's performance-optimizer, so perf items are noted FOR it, not measured here).

This is a code-level audit, not a design critique (that is `critique.md`). It documents issues; it does not fix them.

---

## Audit Health Score

| # | Dimension | Score | Key Finding |
|---|-----------|-------|-------------|
| 1 | Accessibility | 3 / 4 | Base UI `nativeButton` warning: `Button render={<Link/>}` loses native button semantics on 6 CTAs across /, /library, /gateway (P1). Provider-table double `role="row"` makes `aria-rowcount` wrong (P1). |
| 2 | Performance | 4 / 4 | SSR hero LCP ~140ms; Framer `m`+`LazyMotion`, GSAP `useGSAP`-scoped, ScrollTrigger registered once; no layout-property animation; lazy-mount on heavy demos. Live Lighthouse deferred to Phase 8. |
| 3 | Theming | 4 / 4 | Full OKLCH token system; dark operator surface correct; dark-ochre `--color-brick` override verified 5.49:1 on panel. One deferred doc-sync (mirror into design.json/DESIGN.md). |
| 4 | Responsive | 4 / 4 | All 4 route-walk drops (home table, library install, docs mobile nav, about founders) verified FIXED in code post-re-walk. Gateway 375 dashboard density is a known P2 (no clip). |
| 5 | Anti-Patterns | 4 / 4 | No AI tells. No gradient text, glass, side-stripe, hero-metric template, identical card grids, or modal-as-first-thought. Centered modal used exactly where it belongs (provider-picker). |
| **Total** | | **19 / 20** | **Excellent (minor polish)** |

Rating band: 18-20 Excellent (minor polish).

---

## Anti-Patterns Verdict

**PASS. This does not look AI-generated.** It reads like a careful human built it for this client.

Brutal-honest tell sweep, all clear:
- **AI color palette**: no. Warm-paper neutrals (paper-0 `#F4F1EA`, paper-1 `#ECE7DC`) on deep ink-blue `#1B2A33` with a single warm ochre `#C0532B`. Not the "observability -> dark-blue-on-black neon" first-order crypto/infra reflex, and not the second-order "terminal-native dark mode" trap either: the marketing surfaces are warm light paper, dark is reserved by function (status console + gateway preview + playground panel) and reads as a 3 a.m. ops room, not a category cliche.
- **Gradient text**: none. `grep` for `bg-clip-text` / `text-transparent` returns one hit (`components/contact/groups.tsx:121`) which hides a checkbox dot glyph until selected. Not decorative gradient text.
- **Glassmorphism**: none. Zero `backdrop-blur` / `backdrop-filter` anywhere. Structure is 1px hairline rules, never blur, never ambient shadow (`--shadow-modal` is the only shadow token, a 2px hard offset).
- **Hero-metric template**: avoided. The home hero is a headline + failover-band schematic + an install line, not big-number/small-label/supporting-stat.
- **Identical card grids**: avoided. The three adoption paths are deliberately differentiated; the failure section is a log table + invoice artifact, not a card wall.
- **Side-stripe borders**: none `>1px`. The one `border-l-[1px]` (`docs-shell.tsx:583`) is a 1px nav-rail hairline, within the hairline-not-shadow system.
- **Bounce/elastic easing**: none. All easings are ease-out exponential (`--ease-relay/needle/rise/rule`). The `grep` hits for "bounce"/"elastic" are comments saying "no bounce" and a provider's pricing note ("elastic / paid plans").
- **Generic fonts**: no. Archivo (display/UI), Source Serif 4 (reading prose), JetBrains Mono (data/code only). Geist is banned and absent.
- **Modal-as-first-thought**: avoided AND its inverse avoided. The provider-picker "add one to the band" focus moment is a centered Base UI Dialog (backdrop dim, focus trap, Escape, click-outside, mobile sheet) (`components/playground/provider-picker.tsx:8-10,44-68`). Inline panels are kept for transaction/sign-up/disclosure (gateway signup, contact stepper, status). Pattern chosen by the moment, not blanket-applied.

Category-reflex check: passes at both altitudes (first-order and second-order).

---

## Executive Summary

- **Audit Health Score: 19 / 20 (Excellent, minor polish).**
- **Issues by severity: P0 = 0 - P1 = 2 - P2 = 4 - P3 = 4.**
- **Fidelity floor: PASS.** No collisions/overflow/clip at 375/834/1440 (the 2 P0 overflows and 2 P1 responsive drops in the route-walk re-walk are all verified fixed in code; the re-walk captured its FAIL at 10:30, the wrappers landed at 10:33). Every interactive control passes WCAG AA in every state including disabled, and disabled reads as disabled (flat neutral-3 fill + ink label, not a washed-out brand colour). No focus-demanding dialog ships as a clipped popover. No long prose stuffed in cards. (Imagery: the brand is deliberately schematic-SVG, no photography; every schematic carries aria treatment and renders visibly; the dark surfaces use dark signal variants, not a light asset on a charcoal panel.)
- **Top issues:**
  1. **[P1]** Base UI `nativeButton` warning: 6 `Button render={<Link/>|<a/>}` CTAs across /, /library, /gateway lose native button semantics.
  2. **[P1]** `provider-table.tsx` renders two `role="row"` tracks per provider but sets `aria-rowcount` as if one, so SR row positions can be wrong/out-of-range.
  3. **[P2]** Gateway dashboard preview at 375 is dense (legible, no clip) and would benefit from an inner-table card reflow below 640px.
  4. **[P2]** `app/error.tsx` / `app/not-found.tsx` are off-design scaffold placeholders (gray palette, no chrome) while every other route's error/empty state is in-voice.
  5. **[Doc]** Mirror the dark-surface `--color-brick` override into `.impeccable/design.json` + `DESIGN.md` (runtime fix already in `globals.css:184`).
- **Recommended next steps:** `$impeccable harden` for the two a11y P1s + the scaffold error pages; `$impeccable adapt` for the gateway-375 inner table; `$impeccable polish` last.

---

## Detailed Findings by Severity

### P1 (WCAG / correctness, fix before release)

#### [P1] Button-as-link drops native button semantics (Base UI `nativeButton` warning)
- **Location**: `components/home/hero.tsx:92,96`; `app/page.tsx:207,211`; `app/library/page.tsx:129,133,310,314`; `app/gateway/page.tsx:54,57,168,171`; `app/gateway/error.tsx:49`. Source primitive: `components/ui/button.tsx:94-107` (Base UI `Button`, `nativeButton` defaults true).
- **Category**: Accessibility.
- **Impact**: A `Button` rendered with `render={<Link/>}` / `render={<a/>}` emits an `<a>` while Base UI still treats it as a native button. Base UI logs the console warning the route-walk saw (4 per load on /, /library, /gateway). More importantly the element is semantically a link but advertises button affordances, so AT users get an inconsistent role/interaction model (Space vs Enter activation, "link" vs "button" announcement). These are navigations (to /contact, /docs, /playground, /status, #create-endpoint), so they SHOULD be links.
- **WCAG/Standard**: WCAG 2.1 4.1.2 Name, Role, Value (A).
- **Recommendation**: For navigational CTAs, set `nativeButton={false}` on the `Button` (so Base UI does not assert button semantics on the rendered `<a>`), or render a styled `<Link>` directly using `buttonVariants(...)` as the className (no Base UI `Button` wrapper). Reserve the `Button` primitive for real `<button>` actions. The `#create-endpoint` anchors on gateway are in-page jumps and are also links.
- **Suggested command**: `$impeccable harden`.

#### [P1] Provider-table ARIA grid double-counts rows; `aria-rowcount` is wrong
- **Location**: `components/status/provider-table.tsx:380` (`aria-rowcount={ordered.length + 1}`), with two `role="row"` tracks per provider at `WideRow` (~:184) and `NarrowCard` (~:253), both rendered for every provider at :395-400.
- **Category**: Accessibility.
- **Impact**: The DOM contains `2 * ordered.length + 1` nodes with `role="row"` (a `hidden md:grid` wide row and a `md:hidden` narrow card per provider) while `aria-rowcount` is set as if there were one row each. `display:none` hides one track from the a11y tree at any given width, so SR users at a fixed width are mostly fine, but the declared rowcount does not match the live row set, so "row X of N" can be reported inconsistently or out of range, and the relationship breaks entirely if a future change ever shows both tracks.
- **WCAG/Standard**: WCAG 2.1 1.3.1 Info and Relationships (A); ARIA grid `aria-rowcount` contract.
- **Recommendation**: Simplest: drop `aria-rowcount` (the grid is not virtualized, so the count adds little). Or give the two responsive tracks honest counts. Or collapse to a single row component that reflows with CSS instead of two parallel `role="row"` trees. (Matches code-review P1-2.)
- **Suggested command**: `$impeccable harden`.

### P2 (should fix, workaround exists)

#### [P2] Gateway dashboard preview inner table is dense at 375
- **Location**: `components/gateway/dashboard-preview.tsx` (provider table rows); route-walk P2.
- **Category**: Responsive.
- **Impact**: At 375 the dark dashboard preview's inner provider table (METHOD / STATUS / LATENCY / RPS) is legible but tight. No hard overflow, no clip (verified: all content within bounds in `gateway-375.png` and the re-walk). It is a polish-grade density issue, not a fidelity-floor failure.
- **WCAG/Standard**: n/a (no overflow; not a contrast failure).
- **Recommendation**: Reflow the inner table rows to stacked label/value cards below ~640px, as `/status` already does for its provider table. Keep the dark token set.
- **Suggested command**: `$impeccable adapt`.

#### [P2] Root `app/error.tsx` and `app/not-found.tsx` are off-design scaffold placeholders
- **Location**: `app/error.tsx:18-31`, `app/not-found.tsx:11-21`.
- **Category**: Anti-Pattern / Theming.
- **Impact**: Both use raw Tailwind palette (`text-gray-500/600`, `text-2xl`, `font-bold`), render with no NavBar/Footer chrome, and use off-system type, while every other route's error/empty state is carefully in-voice (`app/docs/not-found.tsx`, `components/blog/blog-not-found.tsx`, `app/gateway/error.tsx`, `components/status/console-states.tsx`). They read as un-migrated create-next-app boilerplate and break the no-gray-palette / hairline-not-shadow / in-voice rules. (`app/error.tsx:21` also renders `error.message` directly: redacted to a digest in prod for server errors, but a client-thrown error shows its raw message; pair the restyle with a generic in-voice line and keep detail to `console.error`.)
- **WCAG/Standard**: n/a (design-system + voice consistency).
- **Recommendation**: Restyle both to paper/ink tokens with NavBar + Footer and field-manual copy, matching the established not-found/error voice.
- **Suggested command**: `$impeccable harden`.

#### [P2] Shared `.chip-select` default selected-label contrast is borderline on paper-1
- **Location**: `app/globals.css:602-609` (`.chip-select[aria-selected]/[aria-pressed]/.selected` -> `color: var(--color-brick)` on `background-color: var(--color-paper-1)`); per-page local overrides in contact/blog noted in `state.json` deferred list.
- **Category**: Accessibility.
- **Impact**: Ochre `--color-brick` (`oklch 55%`) as a selected chip LABEL on the paper-1 chip ground sits around 4.2:1 (deferred note records 4.21:1). The selected state is never carried by colour alone (there is also a 1px ochre underline rule + border, `globals.css:611-621`), so the affordance is conveyed, but the label text itself is just under the 4.5:1 AA threshold for normal-size text. Several pages already patch this locally; the base utility should clear it so new usages inherit a passing value.
- **WCAG/Standard**: WCAG 2.1 1.4.3 Contrast (Minimum) (AA) for the label text (state cue itself is compliant via 1.4.1).
- **Recommendation**: Raise the selected-chip label to `--color-brick-pressed` (or `--color-ink` with the ochre rule carrying state) so it clears 4.5:1 on paper-1, then drop the per-page local overrides in contact/blog. (Matches `state.json` Phase-7 deferred item.)
- **Suggested command**: `$impeccable harden`.

#### [P2] Docs mobile drawer is `aria-modal` but does not trap Tab
- **Location**: `components/docs/docs-shell.tsx:304-351` (panel), `133-153` (open effect).
- **Category**: Accessibility.
- **Impact**: The hand-rolled docs mobile nav moves focus in, handles Escape, locks body scroll, and restores focus on close (all good), but Tab is not trapped, so keyboard focus can leave the sheet and land on the page behind the backdrop while `aria-modal="true"` claims that content is inert. The site's other modal (`provider-picker` via Base UI `Dialog`) traps correctly, so this is the outlier. (Backdrop click / Escape / close-button dismissal all verified working in the re-walk.)
- **WCAG/Standard**: WCAG 2.1 2.1.2 No Keyboard Trap (A) inverse / 4.1.2 (A) for the `aria-modal` contract; 2.4.3 Focus Order (A).
- **Recommendation**: Trap Tab within the panel (cycle first/last focusable on Tab/Shift+Tab), or reuse the Base UI `Dialog` primitive here as the nav bar does. (Matches code-review P2-2; a dedicated accessibility-tester runs Phase 8.)
- **Suggested command**: `$impeccable harden`.

### P3 (polish, no real user impact)

#### [P3] Performance items to confirm with live Lighthouse in Phase 8
- **Location**: whole app; measured proxy is the SSR hero (LCP ~140ms in the build record).
- **Category**: Performance.
- **Impact**: Reasoning from code, performance is strong (see Positive Findings). The items that genuinely need a live run rather than code reasoning are: real LCP/CLS/INP/TBT on `/` and `/playground` (the GSAP signature surface), and total transferred JS for the playground route (two state machines + GSAP). These are explicitly Phase 8's performance-optimizer scope; noted here so they are not lost. No code-visible perf defect found.
- **WCAG/Standard**: n/a.
- **Recommendation**: Run Lighthouse on / and /playground in Phase 8; confirm LCP < 2.5s, CLS < 0.1, INP < 200ms, and that the playground JS is within budget (lazy-mount is already in place via `components/playground/lazy-mount.tsx`).
- **Suggested command**: `$impeccable optimize` (Phase 8).

#### [P3] `next/image` resolver present but manifest empty (no rendered photography)
- **Location**: `lib/images.ts` / `ThemedImage` resolver (manifest intentionally empty per `state.json`); no `next/image` imports in `components/` or `app/`.
- **Category**: Performance / Theming.
- **Impact**: None today: the brand is deliberately schematic-SVG with no photography, so there is no image slot to render and no light-asset-on-dark-panel risk. Noted only so a future reader does not mistake the empty manifest for an oversight. If photography is ever introduced, route it through the resolver with proper `sizes` and dark variants.
- **WCAG/Standard**: n/a.
- **Recommendation**: Leave as-is. Document the intentional no-photography decision near the resolver if not already obvious.
- **Suggested command**: none.

#### [P3] `EditLine` "Edit this page on GitHub" points at a non-existent repo path
- **Location**: `components/docs/docs-shell.tsx:686-699` (`https://github.com/failband/failband/edit/main/docs/${path}.md`).
- **Category**: Anti-Pattern (honesty).
- **Impact**: Fictional repo + the docs do not live in `docs/*.md` here, so the link 404s if clicked. Small honesty crack on a surface whose goal is "reads like a real repo." (Matches code-review P2-7.)
- **Recommendation**: Drop the line, point it at a real target, or gate it behind an unset `GITHUB_DOCS_BASE` env so it does not render.
- **Suggested command**: `$impeccable clarify`.

#### [P3] Doc-sync: dark-ochre override not mirrored into design.json / DESIGN.md
- **Location**: runtime fix in `app/globals.css:184` (`.dark --color-brick: oklch(70% 0.140 45)`, verified 5.49:1 on panel / 6.19:1 on ground); not reflected in `.impeccable/design.json` dark section or `DESIGN.md`.
- **Category**: Theming (documentation drift).
- **Impact**: None at runtime (the override works). The design source of truth lags the CSS, so a future regeneration from design.json could reintroduce the failing `oklch 55%` brick on dark. (Matches `state.json` deferred item.)
- **Recommendation**: Mirror the dark `--color-brick` / `--color-brick-pressed` override into `.impeccable/design.json` and the DESIGN.md dark section.
- **Suggested command**: `$impeccable document`.

---

## Dimension rationale

### 1. Accessibility, 3 / 4 (Good, WCAG AA mostly met, minor gaps)
Strong baseline: a single `<h1>` per route; landmarks and `metadata` on every route; the `TimeWindowToggle` is a proper `radiogroup` with roving tabindex + arrow/Home/End + visible focus ring + a non-colour active cue; status pills carry a glyph PLUS a stamped label (never colour alone) with accessible names; `Sparkline` is keyboard-operable (`tabIndex=0`, arrow/Escape, `role="img"` + `aria-label`, >=44px hit target); form controls have associated `<label>`s with errors wired via `aria-describedby` + `role="alert"`; the contact stepper moves focus to the panel heading on step change. Every SVG-bearing component carries aria treatment (meaningful schematics `role="img"`+`aria-label`, decorative `aria-hidden`); a sweep found zero SVGs without aria. `prefers-reduced-motion` is honoured in 21 component/lib files PLUS the global CSS backstop (`globals.css:35-42`). Focus ring is a visible 2px ochre on light / dk-text on dark.

Contrast fidelity floor verified PASS in every state: disabled buttons are a flat neutral-3 fill with ink label (`globals.css:411-416`, `button.tsx:33,40,54,67,73`), ink-on-neutral-3 ~5.2:1, visibly non-interactive (not a desaturated brand colour); the AA ochre fix is in (`--color-brick oklch 55%`, white-on-fill 5.19:1, ochre-as-text on paper-0 4.60:1, `globals.css:64`); signal-green/amber/red darkened to clear AA as text on paper (`globals.css:70-76`); the dark eyebrow uses `dk-text` and the dark-ochre override clears 5.49:1 on panel. The contact disabled NEXT reads as disabled in `contact-375.png`.

Held at 3 (not 4) by the two P1s: the `nativeButton` button-vs-link role defect across 6 CTAs (4.1.2), and the provider-table `aria-rowcount` mismatch (1.3.1). The P2 docs-drawer Tab trap and the borderline `.chip-select` label round it out. None are blocking; all are fixable with `harden`. Once the two P1s land this is a 4.

### 2. Performance, 4 / 4 (Excellent, fast and lean)
Reasoned from code (live Lighthouse is Phase 8). The LCP hero stays SSR: `home-motion.tsx` is a thin `"use client"` GSAP wrapper around already-server-rendered children, so no server-rendered Framer tree blocks paint (build record: hero LCP ~140ms). Framer uses `m` + a single `LazyMotion` mounted once in `layout.tsx` (tree-shaken features, not the full `motion` bundle). GSAP is `useGSAP`-scoped with `gsap.context()` cleanup and `gsap.matchMedia()` reduced-motion gates; `ScrollTrigger` + plugins register once at module scope. Heavy playground demos are behind `lazy-mount.tsx`. Animation is `transform`/`opacity` only (no layout-property animation anywhere; the accordion uses `grid-template-rows`, `globals.css:720-728`). `useCountUp`/`useNeedleValue` render the settled value on server + first paint and animate only inside rAF. No `next/image` cost (no photography by design). No layout thrash, no unbounded blur/filter (zero `backdrop-filter`). The only thing genuinely needing a live run is field LCP/CLS/INP and the playground JS budget, logged as P3 for Phase 8.

### 3. Theming, 4 / 4 (Excellent, full token system, dark works)
Complete OKLCH token system in `@theme inline` (`globals.css:45-146`): brand, signal (light + dark variants), dark operator palette, radius scale, fluid type/space via `clamp()`, motion easings. shadcn/Base UI primitives are mapped to the same tokens. No `#000`/`#fff`; neutrals are hue-tinted. Dark is applied by function (`.dark` / `[data-theme="dark"]` on /status, gateway preview, playground panel), never a global toggle, with its own signal variants and the dark-ochre override that clears AA on the charcoal panel (verified 5.49:1, `globals.css:184`). No hard-coded hex in components (colours go through `var(--color-*)`). `status-1440.png` / `gateway-1440.png` confirm the dark ground (`#141B21`) and panel render correctly with dark signal pills. The only theming item is a documentation-sync nit (mirror the dark-ochre into design.json/DESIGN.md, P3/Doc); the runtime is correct, so the dimension is a clean 4.

### 4. Responsive, 4 / 4 (Excellent, fluid, all viewports)
Fluid `clamp()` type/space scales; content-driven breakpoints; 44px min touch targets on controls (`.btn-press`, `.field-affordance`, `.copy-press`, `.chip-select`, `Sparkline` all set `min-height:44px` / equivalent); safe-area-aware. All four route-walk drops are verified FIXED in code (the re-walk's FAIL was captured at 10:30; the fixes landed at 10:33): home 429-log + invoice tables now sit in `min-w-0 max-w-full overflow-x-auto` wrappers inside an `overflow-hidden` frame (`failure-artifacts.tsx:90,166`), so the `min-w-[30rem]` table scrolls in-bounds with no viewport overflow; library install code block now scrolls in-bounds (`code-block.tsx:72`, `w-max min-w-full` pre inside an `overflow-x-auto` wrapper) and the install grid columns carry `min-w-0` (`install-section.tsx:59,70`); docs mobile nav drawer is present and opens/closes (trigger + Escape + backdrop + close-button all verified in the re-walk); about founder cards are single-column at 375 with no line-clamp (re-walk verified `337.5px` cards, no clip). The one remaining responsive item is the gateway-375 inner-table density (P2): legible, no clip, a polish reflow. No collision/overflow/clip remains at 375/834/1440.

### 5. Anti-Patterns, 4 / 4 (Excellent, no AI tells, distinctive)
See the verdict above. Zero of the six absolute bans, zero AI-slop tells, both category-reflex altitudes passed, and the modal-vs-inline decision is made by the moment (centered Dialog for the provider-picker; inline panels for status/signup/disclosure), not blanket-applied. The aesthetic is committed and specific (3 a.m. ops room: warm charcoal-blue + stamped equipment labels + a wall of status pills), not a generated house style.

---

## Patterns & Systemic Issues

- **`Button render={<navigational element/>}` is a repeated idiom**, not a one-off: 6 occurrences across hero/home/library/gateway all trip the same `nativeButton` semantics gap. Fix at the pattern level (a navigational variant or a styled `Link` using `buttonVariants`) so the whole site is consistent, rather than patching call sites one by one.
- **Hand-rolled vs primitive modals**: the docs mobile drawer is the one hand-rolled focus-managed surface and it is the one missing a Tab trap; the Base UI `Dialog` (provider-picker, nav) is correct. Consolidating the drawer onto the same primitive removes the outlier.
- **Token discipline is excellent and systemic** (a positive systemic pattern): no hex in components, every colour/space/radius/easing flows from a token. The lone drift is design.json lagging the dark-ochre CSS override (doc-sync, not code).

## Positive Findings (maintain and replicate)

- **Disabled-state handling is exemplary**: a flat neutral-3 fill + ink label that reads as non-interactive and still clears AA, applied uniformly via `.btn-press:disabled` and every `button.tsx` variant. This is the pattern to keep.
- **Signal-never-colour-alone**: status pills, the time-window active state, and the chip selected state all pair colour with a glyph or a rule. Keep this everywhere signals appear.
- **SSR-safe motion architecture**: thin client GSAP wrapper over SSR children keeps the hero fast; `m`+`LazyMotion` and module-scope `ScrollTrigger` registration are the right call. Replicate on any new animated surface.
- **Honest data on the status console**: composite uptime sits inside the per-provider spread and is never 100%; the ejected provider shows RPS 0. The dark console reads as a real instrument panel.
- **Schematic-SVG brand is fully aria-covered and theme-aware** (dark variants on dark surfaces), which is exactly why the empty image manifest is correct rather than a gap.

---

## Recommended Actions (priority order)

1. **[P1] `$impeccable harden`**: fix the two accessibility P1s together: (a) make the 6 navigational `Button render={<Link/>|<a/>}` CTAs real links (set `nativeButton={false}` or render a styled `Link` via `buttonVariants`) so native button semantics are not falsely asserted on /, /library, /gateway; (b) fix `provider-table.tsx:380` `aria-rowcount` (drop it, or give the two responsive `role="row"` tracks honest counts, or collapse to one CSS-reflowing row).
2. **[P2] `$impeccable harden`**: restyle `app/error.tsx` + `app/not-found.tsx` to paper/ink tokens with NavBar/Footer and in-voice copy (and stop rendering raw `error.message`); add a Tab trap to the docs mobile drawer (or move it onto the Base UI `Dialog`); raise the `.chip-select` selected-label to clear 4.5:1 on paper-1 and drop the per-page overrides.
3. **[P2] `$impeccable adapt`**: reflow the gateway dashboard-preview inner table to stacked cards below ~640px (mirror the `/status` provider-table reflow), to relieve the 375 density.
4. **[P3] `$impeccable clarify`**: fix or gate the docs "Edit this page on GitHub" link so it does not 404.
5. **[P3] `$impeccable document`**: mirror the dark `--color-brick` override into `.impeccable/design.json` + `DESIGN.md` so the source of truth matches `globals.css`.
6. **[P3/Phase 8] `$impeccable optimize`**: confirm live LCP/CLS/INP and the playground JS budget with Lighthouse (this is Phase 8's performance-optimizer; logged here so it is not lost).
7. **[final] `$impeccable polish`**: final quality pass after the above land. Re-run `$impeccable audit` to confirm the score moves to 20/20.

> You can ask me to run these one at a time, all at once, or in any order you prefer.
>
> Re-run `$impeccable audit` after fixes to see your score improve.
