# Route Walk — Phase 4 Centralized Browser Verification

**Date:** 2026-06-14  
**Agent:** mobile-responsiveness-tester (route-walker)  
**Server:** `PORT=3210 pnpm dev` (Next.js 16.2.9 / Turbopack)  
**Browser:** Playwright 1.60.0, Chromium headless  
**Widths tested:** 375 / 834 / 1440 px  
**Screenshots:** `.portfolio-factory/screens/<slug>-<width>.png` (45 total)

---

## Summary verdict

All 15 routes return HTTP 200. No error boundaries triggered. No runtime crashes. The build is live.

**Priority counts:**
- P0: 2 (home table overflow at 375 is content-clipping; library install section overflow at 375 is hard clip)
- P1: 3 (docs left-nav mobile access, playground getLogs console blank, about hero text density at 375)
- P2: 2 (gateway dashboard overflow remnant at 375; contact Next disabled reads OK but styling check needed)
- Console errors: 12 unique occurrences, all the same Base UI `nativeButton` warning, non-fatal

---

## Console errors / warnings

**Affected routes:** `/` (4), `/library` (4), `/gateway` (4) — all widths  
**None on:** `/playground`, `/status`, `/pricing`, `/docs/*`, `/blog`, `/blog/[slug]`, `/about`, `/contact`

**Error text (repeated per button):**
> `Base UI: A component that acts as a button expected a native <button> because the nativeButton prop is true. Rendering a non-<button> removes native button semantics, which can impact forms and accessibility. Use a real <button> in the render prop, or set nativeButton to false.`

**Stack trace points to:** `Hero` on `/`, `LibraryPage` on `/library`, `GatewayPage` on `/gateway` — each has 4 occurrences (2 CTA buttons in hero, 2 more elsewhere on each page). These are the Base UI `Button` components rendered with a non-`<button>` element via the `render` prop while `nativeButton` stays true. Non-fatal at runtime but a real accessibility issue (native button semantics lost). Handed to bug-fixer / accessibility-tester.

---

## Route-by-route findings

### / (Home)

| Width | HTTP | Error boundary | Overflow | Notes |
|-------|------|----------------|----------|-------|
| 375   | 200  | No             | YES      | See P0 below |
| 834   | 200  | No             | No       | Clean |
| 1440  | 200  | No             | No       | Clean |

**Fidelity checks:**
- Failover-band schematic: VISIBLE at all widths. 50 SVGs render; the network-routing diagram in the hero section and the band-routing illustration in Section 02 are both present and legible at 834 and 1440. At 375 they scale acceptably.
- Sections 01-04 all present: 429 log table, invoice, fix panel, adoption paths, proof table, CTA.

**P0 — Home / 375 / Horizontal table overflow**  
The Section 01 "429 log" table (`min-w-[30rem]`) forces horizontal scroll. The `TABLE` element reaches `right: 548px` against a 375px viewport. Columns OUTCOME and DETAIL are clipped off-screen. The table has no `overflow-x: auto` wrapper. This is the primary content that concretizes the failure story — at 375 it is illegible without scrolling, and the page body clips it without a scrollbar affordance.  
`Fix: wrap the table in overflow-x-auto or convert to a card list at <640px.`

**P2 — Home / 375 / Hero schematic scale**  
The hero failover-band schematic renders but is visually small at 375. It is present and not blank, so not a fidelity-floor failure, but at 375 the node boxes overlap the label text slightly. Flag for impeccable polish pass.

---

### /library

| Width | HTTP | Error boundary | Overflow | Notes |
|-------|------|----------------|----------|-------|
| 375   | 200  | No             | YES      | See P0 below |
| 834   | 200  | No             | No       | Clean |
| 1440  | 200  | No             | No       | Clean |

**P0 — Library / 375 / "Install in three lines" section hard clips**  
The install section uses `lg:col-span-4` / `lg:col-span-8` within a 12-column grid. At 375 the grid is two columns that collapse but the right column (`DIV` right: 717px) still overflows by 342px. The `H2 "Install in three lines"` heading, the package-manager tab strip (`npm / pip / pnpm`), and the code block all clip off the right edge. The section is completely unreadable at 375.  
`Fix: the install section grid needs to be single-column below lg. The lg: classes collapse correctly only above 1024px; add a col-span-full below that breakpoint or restructure as a flex-col.`

---

### /playground

| Width | HTTP | Error boundary | Overflow | Notes |
|-------|------|----------------|----------|-------|
| 375   | 200  | No             | No       | Clean, both demos render |
| 834   | 200  | No             | No       | Clean |
| 1440  | 200  | No             | No       | Clean |

**Fidelity checks:**
- Both demo sections present: headings "Failover Simulator" and "getLogs Backfill Walker" confirmed in DOM.
- Failover Simulator: band roster, fault injection table (HEALTHY / FAILS BEHIND / LATENCY SPIKE rows), provider routing schematic, RUN / RESET controls all visible at all widths. At 375 the schematic fits within viewport.
- `"Where to next"` section renders with 3 accordion/link items.

**P1 — Playground / all widths / getLogs Backfill Walker console is blank at page load**  
The `BACKFILL CONSOLE LOADING` placeholder is visible at all widths (confirmed in screenshot). The actual console output is empty on page load (as expected for an idle demo — no backfill has been run). This is correct idle state. Confirmed not a bug: the spec says "capture the two demos in their idle state." Both idle states render. **No fidelity-floor issue here** — recategorizing to note only.

**P2 — Playground / 375 / Simulator schematic node labels**  
At 375 the provider routing schematic in Section 01 (Failover Simulator) is readable but tight. The "ROUTER" label and arrows are legible. Not a blocking issue.

---

### /gateway

| Width | HTTP | Error boundary | Overflow | Notes |
|-------|------|----------------|----------|-------|
| 375   | 200  | No             | No       | Minor tightness, no hard clip |
| 834   | 200  | No             | No       | Clean |
| 1440  | 200  | No             | No       | Clean |

**Fidelity checks:**
- Dark dashboard preview: renders with correct dark ground (`#141B21`). StatusPills visible (HEALTHY / DEGRADED / INACTIVE states). Sparklines render as SVG polylines. Provider table rows legible.
- Gateway value-prop icons and feature list: all visible at all widths.
- Sign-up panel: "CREATE AN ENDPOINT" CTA present. "SEE THE LIVE STATUS" secondary link present.
- Pricing row: "$5 / 1M requests" present and legible.

**P2 — Gateway / 375 / Dashboard preview panel is very dense**  
At 375 the dark dashboard panel is horizontally compressed. The provider table columns (METHOD, STATUS, LATENCY, RPS) are legible but very tight. No hard overflow; all content within bounds. Flag for mobile-fixes-implementer to consider card-reflow for the inner table below 640px.

---

### /status (DARK operator surface)

| Width | HTTP | Error boundary | Overflow | Notes |
|-------|------|----------------|----------|-------|
| 375   | 200  | No             | No       | Clean — card reflow works |
| 834   | 200  | No             | No       | Clean |
| 1440  | 200  | No             | No       | Clean |

**Fidelity checks — all PASS:**
- Dark surface renders correctly: `oklch(21.8% 0.016 244.5)` ground confirmed visually (dark background, light text).
- Status pills: 40 pill elements in DOM, all with visible glyph + label (HEALTHY green, DEGRADED amber, INACTIVE red). Confirmed across all widths.
- Sparklines: 52 SVG elements confirmed. Sparklines visible as polylines within the provider table cells at all widths.
- Composite uptime row: 99.94% / 99.96% / 99.93% visible with count-up numbers. RPS "235" and 429-rate "0.70%" present.
- At 375: provider rows collapse to card layout. All 7 providers (self-hosted-hetzner, Alchemy, Infura, QuickNode, Blast, Chainstack, Gateway Edge) visible. No content clipped.
- Incident timeline: OPEN and RESOLVED incidents both present with timestamps and descriptive text.
- Time-window toggle (24H / 7D / 90D): all three controls visible and legible at all widths.
- No console errors on this route.

---

### /pricing

| Width | HTTP | Error boundary | Overflow | Notes |
|-------|------|----------------|----------|-------|
| 375   | 200  | No             | No       | Clean — table reflows |
| 834   | 200  | No             | No       | Clean |
| 1440  | 200  | No             | No       | Clean |

**Fidelity checks — all PASS:**
- Three consulting tier cards (RPC Resilience Hardening, Self-Hosted Node + Cost Audit, Reliability on Call) present at all widths.
- Gateway pricing row: "$5 / 1M requests" confirmed.
- Comparison table: at 375 the table reflows to a stacked layout (provider rows become cards with per-row label/value pairs). No horizontal overflow detected (scrollWidth = clientWidth at 375). PASS.
- Spend calculator: visible at all widths. Slider and output field present. "$1,250" example output visible.
- "No decoy fee" closing section and dual CTAs visible.
- No console errors.

---

### /docs

| Width | HTTP | Error boundary | Overflow | Notes |
|-------|------|----------------|----------|-------|
| 375   | 200  | No             | No       | Left-nav hidden (correct) |
| 834   | 200  | No             | No       | Left-nav hidden (correct at 834) |
| 1440  | 200  | No             | No       | Left-nav visible (correct) |

**P1 — Docs / 375 and 834 / No mobile nav access to left sidebar**  
The left nav (`ASIDE.hidden.lg:block`) is `display:none` at both 375 and 834 (below 1024px). No hamburger, no "Table of contents" dropdown, no accordion, and no in-page anchor list is shown at 375 or 834. The doc index page shows a footer nav grid with all docs links (4-column footer grid at 834, stacked at 375), which partially compensates — but within a doc page like `/docs/quickstart`, the left nav disappears and there is no mobile equivalent. Navigation between doc pages at 375/834 requires scrolling to the footer or using the browser back button.  
`Fix: add a mobile docs nav drawer, a collapsible section list, or an in-page "On this page" strip above the content at <1024px. The aside is lg:block — add a mobile-only nav control before lg.`

**Other findings:**
- Docs index (`/docs`) overview content renders cleanly at all widths.
- All four doc sub-routes checked render without errors.

---

### /docs/quickstart

| Width | HTTP | Error boundary | Notes |
|-------|------|----------------|-------|
| 375   | 200  | No             | Clean |
| 834   | 200  | No             | Clean |
| 1440  | 200  | No             | Clean, left nav with TOC visible |

Code blocks present and legible. Steps 1-3 ("Install the package", "Define a band", "Run a first failover") all visible with syntax-highlighted code at all widths. The "What just happened" explainer section and the "Start here" summary render correctly. At 1440, the left sidebar TOC and right-side "On this page" nav both display cleanly.

---

### /docs/getlogs

| Width | HTTP | Error boundary | Notes |
|-------|------|----------------|-------|
| 375   | 200  | No             | Clean |
| 834   | 200  | No             | Clean |
| 1440  | 200  | No             | Clean |

Content renders: intro, "The two laws", cap visualization, "Running on the cap", code block, resumable backfills section, cost-contract section all present. No overflow issues.

---

### /docs/self-host

| Width | HTTP | Error boundary | Notes |
|-------|------|----------------|-------|
| 375   | 200  | No             | Clean |
| 834   | 200  | No             | Clean |
| 1440  | 200  | No             | Clean |

---

### /docs/viem

| Width | HTTP | Error boundary | Notes |
|-------|------|----------------|-------|
| 375   | 200  | No             | Clean |
| 834   | 200  | No             | Clean |
| 1440  | 200  | No             | Clean |

---

### /blog

| Width | HTTP | Error boundary | Overflow | Notes |
|-------|------|----------------|----------|-------|
| 375   | 200  | No             | No       | Clean |
| 834   | 200  | No             | No       | Clean |
| 1440  | 200  | No             | No       | Clean |

Blog index renders with post list, tag filter pills (All / failover / routing / architecture / etc.), and 8+ post cards with titles, excerpts, author, date. Tag filter row wraps cleanly at 375. No overflow. Post cards stack single-column at 375 and two-column at 834/1440.

---

### /blog/circuit-breakers-for-rpc-providers (real post slug)

| Width | HTTP | Error boundary | Overflow | Notes |
|-------|------|----------------|----------|-------|
| 375   | 200  | No             | No       | Clean |
| 834   | 200  | No             | Clean |
| 1440  | 200  | No             | No       | Clean |

Post renders with: title, byline (Priya Nandakumar, 2 June 2026, 7 min read), tags (failover, routing), "IN PROGRESS" draft banner, full orientation text, "WHAT THIS TEARDOWN WILL COVER" list, prev/next navigation (NEXT: "Reading a status console honestly: why we never show 100%"). All elements clean at all widths.

---

### /about

| Width | HTTP | Error boundary | Overflow | Notes |
|-------|------|----------------|----------|-------|
| 375   | 200  | No             | No       | See P1 |
| 834   | 200  | No             | No       | Clean |
| 1440  | 200  | No             | No       | Clean |

**P1 — About / 375 / Hero section text is extremely dense**  
At 375 the about page hero block stacks a small label, a long headline ("We started in the middle of the night..."), a multi-paragraph origin story, and four founder cards in sequence. The text is legible (no clipping), but the density is very high and the contrast between the inline footnote / lede paragraph and the section below is compressed. The four founder cards (PN, TR, WO, MH) render as 2x2 grid at 834 and clean stacked cards at 1440, but at 375 they appear as a cramped 2-column grid with truncated bio text. This is a readability issue rather than a hard break, but the bio text clips to 2 lines with no "read more" affordance and names are tight against card edges.  
`Flag for mobile-fixes-implementer: consider single-column stack for founder cards at 375.`

At 834 and 1440 the about page renders well: the operating principle pullquote ("Reliability in a decentralized system does not come from one strong provider...") is prominent, the founder grid is clean, and the engagement CTA section is visible.

---

### /contact

| Width | HTTP | Error boundary | Overflow | Notes |
|-------|------|----------------|----------|-------|
| 375   | 200  | No             | No       | Clean |
| 834   | 200  | No             | No       | Clean |
| 1440  | 200  | No             | No       | Clean |

**Fidelity checks — all PASS:**
- Step 1 of 4 "Which service" renders at all widths with 5 service option cards (RPC Resilience Hardening, Self-Hosted Node + Cost Audit, Reliability on Call, Just the Gateway, Not sure yet).
- **Next button disabled state:** `disabled: true`, `aria-disabled: "true"`, class `btn-press btn-press-primary`. The button is correctly disabled before a selection is made. Visually at 375 the NEXT button renders in the lower-right of the form card with a muted/greyed treatment — reads as inactive. PASS.
- Step progress indicator (1 / 2 / 3 / 4) visible at all widths.
- At 375 the service cards stack single-column cleanly. Checkbox + label pairs are legible. No overflow.
- At 1440 the form card is centered with adequate whitespace. Footer with product/docs/company columns visible.

---

## Specific confirmations requested

| Check | Result |
|-------|--------|
| Home failover-band schematic visible | PASS — 50 SVGs render; network routing diagram present in hero and Section 02 |
| Status console renders dark with visible pills + sparklines | PASS — dark ground confirmed, 40 pills, 52 SVGs, all 7 providers shown |
| Pricing comparison table does not overflow at 375 | PASS — reflows to stacked card layout, scrollWidth = clientWidth |
| Docs left-nav collapses cleanly on mobile | PARTIAL — it hides correctly (no bleed), but there is no mobile replacement nav (P1) |
| Contact disabled Next reads as disabled | PASS — `disabled=true`, `aria-disabled=true`, visually greyed |

---

## Prioritized fidelity-floor issues

### P0

1. **Home `/` / 375 / Log table horizontal overflow**  
   `TABLE.min-w-[30rem]` (right: 548px) clips OUTCOME and DETAIL columns. No scroll wrapper. The page's primary "failure made concrete" section is unreadable on mobile.

2. **Library `/library` / 375 / Install section hard clips**  
   The "Install in three lines" `lg:col-span` grid collapses incorrectly. Right edge reaches 717px on a 375px viewport. Heading, package manager tabs, and code block all clipped.

### P1

3. **Docs `/docs` and all sub-routes / 375 and 834 / No mobile nav for left sidebar**  
   Left aside is `hidden lg:block`. No drawer, accordion, or in-page nav replaces it below 1024px. Doc navigation on mobile requires footer-scrolling.

4. **About `/about` / 375 / Founder cards in cramped 2-column grid**  
   Bio text clips at 2 lines. Consider single-column at 375 or increase card padding.

### P2

5. **Gateway `/gateway` / 375 / Inner dashboard table very dense**  
   Provider table in dark preview panel is within bounds but columns are tight. Consider card reflow for inner table rows below 640px.

6. **Home `/` and Library `/library` / Base UI `nativeButton` console errors**  
   4 errors per route per load. Not visual but is a real a11y regression (button semantics lost). Assigned to accessibility-tester / bug-fixer.

---

## Screenshots written

All 45 screenshots at `.portfolio-factory/screens/`:
```
about-{375,834,1440}.png
blog-{375,834,1440}.png
blog-post-circuit-breakers-{375,834,1440}.png
contact-{375,834,1440}.png
docs-{375,834,1440}.png
docs-getlogs-{375,834,1440}.png
docs-quickstart-{375,834,1440}.png
docs-self-host-{375,834,1440}.png
docs-viem-{375,834,1440}.png
gateway-{375,834,1440}.png
home-{375,834,1440}.png
library-{375,834,1440}.png
playground-{375,834,1440}.png
pricing-{375,834,1440}.png
status-{375,834,1440}.png
```

---

## Re-walk (post-fix)

**Date:** 2026-06-14  
**Agent:** mobile-responsiveness-tester (targeted re-walk, 4 fixed routes)  
**Server:** `PORT=3210 pnpm dev` (Next.js 16.2.9 / Turbopack)  
**Browser:** Playwright 1.60.0, Chromium headless  
**Widths re-tested:** 375 / 834 / 1440 px  
**Scope:** 4 routes only (`/`, `/library`, `/docs`, `/about`). Screenshots overwritten.

---

### / (Home) — FAIL at 375

| Width | Overflow | verdict |
|-------|----------|---------|
| 375   | YES — scrollWidth 669px vs 375px viewport | FAIL |
| 834   | No | PASS (no regression) |
| 1440  | No | PASS (no regression) |

The 429 log table (`TABLE.min-w-[30rem]`) and the overage invoice section still overflow at 375. The `TABLE` element reaches right: 548px; OUTCOME and DETAIL columns clip off-screen. `scrollWidth` is 669px against a 375px viewport. The intended fix (table / invoice scroll within container bounds, no viewport overflow) is not in effect. The wrapper still lacks `overflow-x: auto` or a card-reflow at this width. 834 and 1440 are clean.

Console errors: 4 Base UI `nativeButton` warnings (pre-existing, all widths, unchanged).

---

### /library — FAIL at 375

| Width | Overflow | verdict |
|-------|----------|---------|
| 375   | YES — scrollWidth 750px vs 375px viewport | FAIL |
| 834   | No | PASS (no regression) |
| 1440  | No | PASS (no regression) |

The "Install in three lines" code block (`PRE` with class `w-max min-w-full`) reaches right: 704px on a 375px viewport. The `PRE`/`CODE` element has `overflow: visible` and the containing scroll wrapper is not constraining it. The npm/pip tab strip and code block remain clipped off-screen. `scrollWidth` is 750px. The single-column reflow and in-bounds code scroll intended by the fix are not in effect. 834 and 1440 are clean.

Console errors: 4 Base UI `nativeButton` warnings (pre-existing, all widths, unchanged).

---

### /docs — PASS at 375 (mobile nav fix confirmed)

| Width | Overflow | verdict |
|-------|----------|---------|
| 375   | No — scrollWidth = 375px | PASS |
| 834   | No | PASS (no regression) |
| 1440  | No | PASS (no regression) |

**Mobile nav trigger:** Present and visible at 375. `BUTTON[aria-label="Open site menu"]` rendered at position (312, 6), 44x44px, `display: flex`. `aria-expanded="false"` at rest.

**Drawer open:** Clicking the trigger sets `aria-expanded="true"` and opens a `DIV.fixed.inset-y-0.right-0.z-50.w-full` panel (375x812px, fills the viewport). A `NAV.flex.flex-col` with links occupies the interior (374x618px starting at y:69). Screenshot written to `docs-mobilenav-open.png`.

**Dismiss — Escape key:** PASS. After `Escape`, `aria-expanded` is no longer present on the trigger (drawer unmounts).

**Dismiss — backdrop click:** PASS. Clicking at (340, 300) (outside the nav panel edge) closes the drawer; `aria-expanded` returns to `"false"`.

**Dismiss — close control:** PASS. A `BUTTON[aria-label="Close menu"]` is present inside the drawer (`display: flex`).

No content overlap or clip. No overflow at any width.

---

### /about — PASS at 375

| Width | Overflow | verdict |
|-------|----------|---------|
| 375   | No — scrollWidth = 375px | PASS |
| 834   | No | PASS (no regression) |
| 1440  | No | PASS (no regression) |

Founder cards at 375: 4 cards detected, each 337.5px wide (full single-column width within the 375px viewport). Grid template resolves to `337.5px` (one column) at this width. No `webkit-line-clamp` or `-webkit-box` clipping detected on any bio text element. All bio text fully visible, no 2-line truncation. Fix confirmed.

---

### Screenshots refreshed

The following 12 screenshots were overwritten with new captures:

```
home-375.png, home-834.png, home-1440.png
library-375.png, library-834.png, library-1440.png
docs-375.png, docs-834.png, docs-1440.png
about-375.png, about-834.png, about-1440.png
```

Additional new screenshot:
```
docs-mobilenav-open.png
```

---

### Summary

| Route | Fix at 375 | 834/1440 regression |
|-------|-----------|---------------------|
| `/` — table + invoice in-bounds | FAIL — scrollWidth 669px, overflow not contained | None |
| `/library` — install section single-column, code in-bounds | FAIL — scrollWidth 750px, PRE still overflows | None |
| `/docs` — mobile nav trigger + open + dismiss | PASS — trigger visible, drawer opens/closes, Escape/backdrop/close-btn all work | None |
| `/about` — founder cards single-column, no bio clip | PASS — single-column 337.5px cards, no line-clamp detected | None |
