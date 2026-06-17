# Critique, Failband (RPC Resilience Kit)

**Command:** `impeccable critique` (Phase 6, Evaluate)
**Date:** 2026-06-14
**Agent:** critique-runner (opus), mediated, read-only
**Method:** the two isolated assessments, run without a dev server.
- **Assessment A (LLM design review):** Nielsen 10 heuristics + cognitive-load checklist + persona red flags, from the source (`app/`, `components/`, `app/globals.css`, `lib/`), `PRODUCT.md`, `DESIGN.md`, `briefs/*`, `.portfolio-factory/client-decisions.md`, and the route-walk screenshots in `.portfolio-factory/screens/` (route-walk at 375/834/1440 for all routes + `motion-hero` / `motion-playground` / `motion-status`; the 4 re-walked routes' screenshots are current).
- **Assessment B (deterministic detector):** `npx impeccable --json app components`.

The build already passes (Phase 5: `npm run build` 29/29 routes, tsc + lint clean). Live performance is Phase 8; this critique does not measure runtime perf.

---

## Design Health Score

| # | Heuristic | Score | Key Issue |
|---|-----------|-------|-----------|
| 1 | Visibility of System Status | 4 | Live status console (honest 99.94/99.96/99.93%, never 100), per-provider pills+sparklines, multi-step intake "Step 1 of 4", deterministic Playground demos, copy-confirm. Best-in-class for this brand. |
| 2 | Match System / Real World | 4 | Speaks the engineer's language exactly: real `429`, "more than 10000 results", real CU costs, named incidents (Blast shutdown), real provider names in mono. The field-manual metaphor is sustained, not skin-deep. |
| 3 | User Control and Freedom | 3 | Docs mobile drawer has Escape + backdrop + close control; Playground RUN/RESET; contact Back/Next. Minor: no breadcrumb on deep docs/blog; no "undo" on contact submit (server action, low-stakes). |
| 4 | Consistency and Standards | 3 | One toolbox (`components/ui/`), token-bound throughout, Two-Ambers rule held, radius/hairline discipline consistent. Docked one point: shared `.chip-select` selected-label contrast is inconsistent across consumers (contact/blog override it correctly; library tabs inherit the failing default), see P1. |
| 5 | Error Prevention | 4 | Disabled-until-valid Next on contact (a real `disabled` + `aria-disabled`, genuinely inert neutral fill); diagnostic field errors in voice; getLogs "halving the range and retrying" instead of a bare 429. |
| 6 | Recognition Rather Than Recall | 4 | Numbered sections, stamped labels, glyph+label status pills (never color-alone), visible left-nav + scroll-spy in docs, named adoption paths. Nothing relies on memory. |
| 7 | Flexibility and Efficiency | 3 | Keyboard-operable intake + Playground; SDK/package-manager tabs; copy buttons. No power-user shortcuts (acceptable for a brand/marketing+docs surface), so a 3 not a 4. |
| 8 | Aesthetic and Minimalist Design | 4 | Genuinely distinctive: warm-paper ground, ink-blue type, single ochre accent, schematic SVG doing real work. Passes the AI-slop test and the category-reflex check cleanly. No ornament standing in for content. |
| 9 | Error Recovery | 3 | Page-level error states present (status error, contact retry, blog/docs not-found); diagnostic copy. Docked one: the gateway/contact submit error paths read well but were not re-exercised live in this read-only pass (Phase 8 will confirm). |
| 10 | Help and Documentation | 4 | A full docs system is part of the product (quickstart, per-SDK adapters, getLogs, self-host, reference), with copyable real code. Help is first-class, not an afterthought. |
| **Total** | | **36/40** | **Excellent (capped to 8.5/10 by the one P1 fidelity-floor item, see below).** |

**Score: 36/40 raw. Effective: 8.5/10.** One genuine WCAG-AA-on-interactive-state miss (the shared `.chip-select` selected label at 4.21:1 on paper-1) is a fidelity-floor failure, which by the runner contract is at minimum P1 and caps the score: this build is not a clean 9 until that one control state clears AA. Everything else is at or near the top of the band. This is an honest 8.5, not a flattering 9.

---

## FIDELITY-FLOOR CHECKLIST (each item by name)

1. **Every imagery slot rendered + visible (inline schematic SVG per `imagery-plan.md`, not rasters): PASS.** This brand ships zero stock photos by design (schematic system: 38 schematic-svg slots + 1 css, 0 photos). Verified the schematics are visibly present and load-bearing, not blank boxes: the home hero failover-band + Section 02 routing schematic, the four asymmetric capability schematics on `/library`, the docs "failure thesis" diagram, the Playground failover topology (shared `#node-*`/`#router-core` ids), and per-provider sparklines on `/status` and the Gateway preview all render at legible size, not at a token 2 to 5% opacity. Confirmed in `home-1440`, `library-375`, `docs-1440`, `playground-1440`, `status-1440`, `gateway-1440`.

2. **Dark surfaces have correct dark treatment + dark-ochre contrast fix in: PASS.** The three dark surfaces (`/status`, the Gateway dashboard preview, the Playground instrument panel) render on the warm charcoal-blue ground (`#141B21`) with light text (`#E7E2D6`) and lit-not-neon signals; no light asset sits on a dark panel. The dark-ochre fix is present: `app/globals.css:184` `.dark { --color-brick: oklch(70.0% 0.140 45.0) }` (measured 5.49:1 on panel / 6.19:1 on ground), so the resting onward-links in `console-states.tsx` and the Gateway preview hover:text-brick now clear AA on dark. (Tracked debt: mirror this dark override into `.impeccable/design.json` + DESIGN.md's dark section, runtime fix already in `globals.css`.)

3. **Text collisions / overlap / overflow / clipped panels at 375/834/1440: PASS (the route-walk's 4 finds are FIXED; re-walk section is stale).** The route-walk.md "Re-walk (post-fix)" block reports `/` and `/library` still FAIL at 375, but that block predates the final fix. The current source confirms the fix landed: `app/page.tsx` carries `min-w-0` on the Section 01 grid (line 122) and the Section 02 `lg:grid-cols-12` col-span children (lines 132/133/150); the real culprit was the section grids, not the table/`PRE` (per the final log entry, measured 375 scrollWidth = 375 on both). The refreshed `home-375` and `library-375` screenshots show full-width, in-bounds rendering with no horizontal clip. The other two finds are confirmed fixed: `/docs` has a working mobile nav (`docs-mobilenav-open.png`, full-height drawer + Escape + backdrop + close); `/about` founder cards are single-column with full bios at 375. No remaining collision/overflow/clip at any width.

4. **WCAG AA on every interactive control state incl disabled: ONE FAIL (P1).** The three named token fixes are confirmed in: disabled button label is ink on neutral-3 ~5.2:1 (`button.tsx` `disabled:bg-[--color-neutral-3] disabled:text-[--color-ink]` + `cursor-not-allowed` + `pointer-events-none`, reads genuinely inert, not a washed-out ochre); dark-ochre 5.49:1 on panel; signal-amber light `#915B02` AA (text 5.01/4.58 on paper). **The miss:** the shared `.chip-select` *selected* state sets the label text to `--color-brick`, which is 4.21:1 on the paper-1 chip ground (client-decisions.md:224 records this exact ratio as "UI-component / large-text use only"). The chip label is the 11px tracked Archivo (small text), so 4.21:1 misses AA's 4.5:1 for the selected-state label. Contact (`groups.tsx`) and blog already override this correctly (label stays `ink-strong` 14.3:1, brick used only on the >=3:1 border/underline/glyph). **Live failure: `/library` SDK/package-manager tabs (`code-tabs.tsx:94`) inherit the bare `.chip-select` default** and any other future consumer that does. Selection is still signaled three ways (border + 1px underline rule + glyph), so it is not a color-alone failure, purely a text-contrast-on-the-selected-label shortfall. This is the one item that caps the score. Fix is small and already scoped (Phase 7 deferred note).

5. **Focus-demanding dialogs are centered modals where used, inline where right: PASS.** The docs mobile nav is a full-height slide-in drawer with backdrop dim, focus management, Escape, click-outside, and a close control (the correct focus-trapping pattern, not a clipping popover). Contact is correctly a centered *page*, not a modal. The Gateway sign-up and the Pricing spend calculator are correctly *inline* panels. `/status` correctly has no modal. The Playground provider picker is inline and would escalate to a centered modal only if it clipped (it does not). Modal-vs-inline is decided by what each moment needs, exactly per the contract.

6. **No long prose in cards, no broken images, no em dashes: PASS (with one tracked nit).** Cards carry short scannable copy (adoption paths, service tiers, founder tiles, contact service options); long reading prose lives in proper text blocks (docs/blog Source Serif columns, the about origin block), never stuffed into a card. No broken images (no rasters at all by design; every schematic resolves). Em dashes: the shipped UI text is clean; `node scripts/find-em-dashes.mjs` reports 11 hits, **all in code comments** (`globals.css:5`, `container.tsx:32`, `dialog.tsx:15-22`, `section.tsx:13`), which are the known Phase 9 deferred items, not user-facing copy. No em dash renders anywhere on screen.

**Fidelity-floor result: 5 of 6 PASS; item 4 (WCAG AA on interactive states) has one P1 failure (the `.chip-select` selected label at 4.21:1). Its fix is named in the follow-up plan.**

---

## Anti-Patterns Verdict

**Does this look AI-generated? No, and convincingly so.**

**LLM assessment:** This is the rare generated site that has a real point of view. The warm manual-stock ground, deep ink-blue type, a single committed ochre, near-square corners, hairline-not-shadow structure, numbered sections, and schematic SVG that carries actual information add up to a coherent "network-operations field manual" that is unmistakably not web3-neon, not glassmorphism, not the eRPC/Alchemy/dRPC/QuickNode dark-violet-glass house style, and not the over-corrected bloodless all-white devtool either (the brief's explicit traps, all avoided). The honesty discipline (real error strings, real CU costs, uptime that is never 100%, named incidents, deterministic live demos) is itself a brand differentiator a generic generator would never reach for. Layout is asymmetric and content-driven, not a row of identical icon-heading-blurb cards. If someone said "AI made this," I would not believe them.

**Deterministic scan:** `npx impeccable --json app components` returned `[]` (zero findings, exit 0). The 27-pattern detector found no AI-slop tells: no gradient text, no dark glow, no glassmorphism, no hero-metric template, no identical card grid, no banned fonts. This agrees fully with the LLM read.

**Where they agree:** both assessments find a genuinely distinctive, on-brand interface with no slop. **Where the detector adds nothing:** it is clean, so the only substantive findings are from the design review (the chip-select AA miss, which is a contrast-on-a-specific-state issue the static markup scanner does not compute). No false positives to flag.

---

## Overall Impression

A strong, shippable build that holds its deliberate aesthetic across all 10 surfaces and treats honesty as the conversion mechanism the way the brief demands. The single biggest opportunity is not a redesign: it is to close the one remaining WCAG-AA gap on the selected chip label so the fidelity floor is unambiguously clear, then let `polish` tighten the two known 375px density nits. The product surfaces (the Playground signature, the status console) are the highest-fidelity parts and earn the credibility the marketing promises.

## What's Working

1. **The instrument is genuinely the hero.** The Playground failover topology and the `/status` console are real, deterministic, and honest (pill flips, relay throw, probe-back-in; uptime never 100%). This is the brand's whole thesis made tangible, and it is the strongest part of the build.
2. **The field-manual system is coherent and anti-generic.** Warm paper + ink + one ochre + hairline structure + schematic SVG + the two-track type (Archivo signage / Source Serif reading / JetBrains mono data) reads as serious SRE tooling from any cropped screen. Detector confirms zero slop.
3. **Honesty discipline as design.** Real `429`, "more than 10000 results", real provider economics, named Blast-shutdown incident, a spend calculator with an honest crossover and no decoy tier. Every claim resolves to a checkable artifact, exactly per Design Principle 2.

## Priority Issues

### [P1] Shared `.chip-select` selected-label fails WCAG AA (4.21:1 on paper-1)
- **What:** the selected state of the shared chip (`app/globals.css` `.chip-select.selected { color: var(--color-brick) }`) renders the 11px tracked label in brand-ochre, which is 4.21:1 on the paper-1 chip ground. Small text needs 4.5:1. Live on `/library` SDK/package-manager tabs (`components/library/code-tabs.tsx:94`); contact and blog already override it correctly.
- **Why it matters:** it is a real interactive-control-state contrast failure, and per the fidelity floor any such failure caps the score. Low-vision users reading the active tab label are below AA.
- **Fix:** match the contact pattern in the shared rule: keep the selected chip's *label* at `--color-ink-strong` (14.3:1) and carry the ochre on the border + 1px underline rule + glyph only (all >=3:1 UI affordances, so selection stays signaled three ways and never color-alone). Then drop the now-redundant per-page overrides in contact/blog. One change to `globals.css`, one to `code-tabs.tsx` (remove any local label color if needed).
- **Suggested command:** `$impeccable harden` (a11y/contrast pass, scope: the shared `.chip-select` selected state and its consumers).

### [P2] Two known 375px density nits (schematic node-labels; Gateway preview inner table)
- **What:** at 375 the hero/Playground failover-band schematic node-label text is tight (labels sit close to node-box edges), and the Gateway dark dashboard-preview inner provider table (METHOD/STATUS/LATENCY/RPS) is in-bounds but visually cramped.
- **Why it matters:** both are legible and neither overflows (not a fidelity-floor failure), but the tightness slightly undercuts the "calm, breathing" marketing-surface density the system calls for at the smallest width.
- **Fix:** at <=375 increase the schematic node-label padding / step the label down one size; consider a card reflow for the Gateway preview inner table below 640px (the same pattern `/status` already uses).
- **Suggested command:** `$impeccable layout` (responsive density at 375 for the two schematic/table spots), then `$impeccable polish`.

### [P2] Base UI `nativeButton` console warning on `/`, `/library`, `/gateway`
- **What:** 4 warnings per route: a Base UI `Button` rendered via a non-`<button>` `render` prop while `nativeButton` stays true, which drops native button semantics.
- **Why it matters:** non-fatal at runtime and invisible in production (it surfaces only via the dev error-overlay, which is the red "4 Issues" pill seen in some 375 captures), but it is a genuine a11y regression (lost button semantics affects AT and forms).
- **Fix:** set `nativeButton={false}` on the CTA buttons that render as a `Link`/non-button, or render a real `<button>` in the render prop. Already tracked for Phase 8.
- **Suggested command:** `$impeccable harden` (fold into the same a11y pass as the chip fix).

### [P3] Dark-ochre override not mirrored into the design sources
- **What:** the `.dark { --color-brick }` override (the 5.49:1 fix) lives in `app/globals.css` but is not reflected in `.impeccable/design.json` or DESIGN.md's dark section.
- **Why it matters:** documentation drift; a future `document`/`colorize` pass reading the sidecar would not know the dark surface re-tints the ochre. Runtime behavior is correct.
- **Fix:** add the dark `--color-brick` / `--color-brick-pressed` values to the design.json colorMeta + DESIGN.md "Dark Operator Palette" section.
- **Suggested command:** `$impeccable colorize` (token-sync only) or a doc edit in Phase 9.

## Persona Red Flags

Selected from the project's own audience (PRODUCT.md), since `## Design Context` exists.

**Dana Mwangi (solo dApp dev, the OSS-first entry):** mostly clean. She lands on `/library`, sees the 3-line install and the four capability schematics, and the path to `/playground` is obvious. **Red flag:** when she switches the SDK/package-manager tab, the active tab's label is the 4.21:1 ochre (P1); if she has any low-vision setup, the "which tab am I on" label is below AA (though the underline rule still tells her). Otherwise no jargon-without-explanation, no forced modal, no hidden pricing (the exact things her brief says she hates are absent).

**Sang-woo Park (indexer lead, the getLogs/cost buyer):** clean. The getLogs doc names the 10,000-result cap and the 2,000-block range cap he hits constantly; the Playground getLogs walker idles honestly ("BACKFILL CONSOLE LOADING") rather than faking output; the pricing comparison + spend calculator give his CFO a real number. No red flag on his primary path.

**Eli Brandt (bot operator, the status-console power reader):** clean and well-served. `/status` shows the composite uptime as 99.94% (never 100), per-provider p50/p99 + RPS + 429-rate, sparklines that move, and an incident timeline with open + resolved entries. The dark surface reads as a real ops board. No red flag; this is the surface built for him.

## Minor Observations

- The route-walk.md "Re-walk (post-fix)" section is stale (it reports home/library still failing at 375); the final fix landed after it and the refreshed screenshots + current source confirm in-bounds rendering. Worth a one-line note in route-walk.md so a later reader is not misled.
- Em-dash scanner flags 11 code-comment hits only; shipped UI is clean. Already deferred to Phase 9.
- The floating "N" badge in some screenshots is a browser-extension capture artifact, not part of the app.

## Questions to Consider (formulated, then answered from the on-disk contract)

impeccable's `critique` asks the user 2 to 4 targeted questions before the action plan. Per the runner contract these are answered from `PRODUCT.md` / `DESIGN.md` / `client-decisions.md` where derivable; all three were derivable, so there is **no delegation request to the Client**.

1. *What is the interface trying to accomplish, and for whom?* Answered: PRODUCT.md, a `brand`-register product site doing four jobs (sell the consulting, convert OSS readers to Gateway sign-ups, host the real docs, prove the tech through interactive surfaces) for three named engineer personas (Dana, Sang-woo, Eli).
2. *Is the clinical / operational / restrained tone intentional, or should it be warmer/bolder?* Answered: intentional and binding. DESIGN.md north star is "the network-operations field manual"; PRODUCT.md voice is "an SRE incident review and an aviation checklist, not a crypto launch." The restraint is the brand, so do not `bolder`/`delight` it away.
3. *Which findings are in scope for the upcoming refine pass vs already deferred?* Answered: client-decisions.md + state.json `deferred`, Phase 7 owns the chip-select 4.21:1 + the two 375 density nits; Phase 8 owns the `nativeButton` warning; Phase 9 owns the em-dash code comments + the dRPC date + the design.json dark-ochre mirror. This critique feeds Phase 7.
4. *How much scope now?* Answered by the pipeline: this is the Phase 6 gate feeding a targeted Phase 7 refine, not a redesign. Fix the one P1, then the P2s, then `polish` last.

---

## Recommended Actions (the follow-up plan, impeccable commands)

Ordered by impact; the P1 first because it caps the score, `polish` last per impeccable.

1. **`$impeccable harden`** (a11y/contrast): raise the shared `.chip-select` selected-label to `ink-strong` and carry ochre only on the border/underline/glyph (fixes the P1 AA miss on `/library` tabs); fold in the Base UI `nativeButton={false}` fix on the `/`, `/library`, `/gateway` CTA buttons (P2 a11y). Then drop the redundant contact/blog chip overrides.
2. **`$impeccable layout`**: tighten the two 375px density spots, schematic node-label padding/size on the home + Playground failover-band, and a card reflow for the Gateway preview inner table below 640px (P2).
3. **`$impeccable colorize`** (token-sync, optional / can be a Phase 9 doc edit): mirror the `.dark --color-brick` 5.49:1 override into `.impeccable/design.json` + DESIGN.md's Dark Operator Palette section (P3).
4. **`$impeccable polish`** (run last): final pass over the refined surfaces, confirm the `--ease-needle` overshoot stayed subliminal on the operator surfaces, and re-check the fidelity floor at 375/834/1440 in light and dark.

> Re-run `$impeccable critique` after the harden + layout fixes; the score should move from 8.5 to a clean 9 once the `.chip-select` selected label clears AA.
