# Motion Plan, Failband (RPC Resilience Kit)

Phase 3.6 (plan mode). Written by the motion-designer from BRIEF.md (motion feel: operational, procedural, instrument-like), PRODUCT.md, DESIGN.md (the motion tokens), `.portfolio-factory/client-decisions.md` (§6 motion feel = relay-switch / needle-settle, signature budget concentrated in the two Playground demos), and all ten `briefs/*.md`. The imagery plan was not yet on disk at write time; it is not needed here because the signature element is code and SVG (the failover-band reroute), and `briefs/playground.md` already pre-specced the named SVG ids and `data-motion` wrappers, which this plan adopts verbatim and extends.

This plan is the contract for two later phases:
- **Phase 3.7 (scaffold-finalize)** implements the **motion-token block** (section 0) and the **hover/press utility classes** (section 4) in `app/globals.css`, mechanically, from the specs here.
- **Phase 4** craft runners lay down the **structural markup** named in section 1 (the SVG ids and `data-motion` wrappers) so Phase 4.5 can attach motion without restructuring.
- **Phase 4.5 (motion implement)** walks this plan item by item: GSAP for the items marked GSAP (loading the bundled `gsap-core` / `gsap-timeline` / `gsap-scrolltrigger` / `gsap-react` skills first), impeccable `animate` / `delight` for the Framer Motion and CSS items.

The whole site moves like an instrument responding to an operator: a relay switching, a needle settling, a console scrolling. It is deterministic, honest, and never a decorative loop. Nothing pulses, nothing glows, nothing floats, nothing drifts on scroll. The hero paints fast. `prefers-reduced-motion: reduce` is honored everywhere and every demo stays fully usable without motion.

The stack is fixed (CLAUDE.md, `package.json`): GSAP 3.15 + `@gsap/react` 2.1 for the signature and any scroll-driven or multi-cue work; Framer Motion 12 (driven via impeccable `animate`) for hover/press, simple reveals, micro-states, and the delight pings; CSS transitions (authored by Phase 3.7) for the named hover/press utility classes and one-off element-local effects.

---

## 0. Motion-token contract (Phase 3.7 writes these into `app/globals.css`)

These tokens are the single source of truth for every duration and easing on the site. They are derived from DESIGN.md §6-equivalent motion guidance and client-decisions §6. Phase 3.7 adds this block to `:root` alongside the color, type, space, and radius tokens it fills from DESIGN.md. GSAP code in Phase 4.5 reads these at runtime via `getComputedStyle(document.documentElement).getPropertyValue('--ease-relay')` and friends (or a small typed mirror in `lib/motion.ts` if the craft runner exposes one), so the timelines and the CSS never disagree.

```css
:root {
  /* Easings. Ease-out exponential family only. No bounce, no elastic, no overshoot
     except the single tiny needle settle. */
  --ease-relay:  cubic-bezier(0.2, 0, 0, 1);     /* the relay-switch settle: fast out, hard stop */
  --ease-needle: cubic-bezier(0.16, 0.84, 0.3, 1); /* needle settle: at most one tiny overshoot, instrument reading */
  --ease-rise:   cubic-bezier(0.22, 1, 0.36, 1);   /* ease-out-quint, the scroll-reveal section-rise */
  --ease-rule:   cubic-bezier(0.2, 0, 0, 1);       /* underline-draw and ruled-border shifts (same curve as relay) */

  /* Durations. Short and procedural. */
  --dur-instant:   90ms;   /* press states, chip select, the firm equipment click */
  --dur-flip-fast: 120ms;  /* status pill flip, copy-confirm swap, smallest state flips */
  --dur-flip:      200ms;  /* default state flip / micro-state crossfade */
  --dur-flip-slow: 260ms;  /* the schematic edge re-route, range-bar split, the slower mechanical flip */
  --dur-rise:      420ms;  /* the section-rise scroll reveal */
  --dur-settle:    520ms;  /* needle-settle of a value / sparkline (within the 300 to 600ms band) */
  --dur-load-step: 300ms;  /* one step of the Home page-load sequence */
  --dur-load-total: 600ms; /* the whole orchestrated Home page-load, cap */

  /* Stagger. */
  --stagger-relay: 60ms;   /* between staggered parts on page-load and between log rows */

  /* Distances (kept tiny; transform-only). */
  --rise-y: 16px;          /* section-rise translateY start */
  --settle-y: 8px;         /* hero text settle translateY start (LCP-safe, see section 2) */
}

/* Global reduced-motion floor. Every mechanism also honors this in its own layer
   (Framer Motion's reducer, GSAP's matchMedia), but this is the CSS backstop so the
   hover/press utility classes and any CSS transition collapse to near-instant. */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

Notes for Phase 3.7:
- These names are referenced by every class in section 4 and every item below. Do not rename them; the craft runners and Phase 4.5 resolve motion by these exact names.
- The `@media (prefers-reduced-motion: reduce)` global block is a backstop. It does not replace per-mechanism handling: Framer Motion items rely on its built-in reducer (so impeccable `animate` output respects it), and GSAP items rely on `gsap.matchMedia({ "(prefers-reduced-motion: no-preference)": ... })` so the relay and needle animations simply never build for reduced-motion users while the state machines still reach the same end state.
- No `filter`, no `box-shadow` transitions on hover anywhere (DESIGN.md No-Glow + Hairline-Not-Shadow rules). Transitions touch `transform`, `opacity`, `color`, `background-color`, `border-color`, `text-decoration-color`, and `grid-template-rows` only.

---

## 1. Signature element

**What it is.** The **failover-band reroute**, the mechanical heart of the brand, rendered as a live SVG schematic that an engineer drives by hand. It lives in two fidelities:

- **Full signature, `/playground` (the budget goes here).** Two deterministic, in-browser state machines, each with its own motion layer attached on top of the static instrument the craft runner builds:
  1. **Failover Simulator reveal (the marquee).** The reader arms a fault on a provider node. The deterministic model reaches the ejection threshold; then, in one composed timeline: the failing node's status pill flips `HEALTHY` green to `EJECTED` red (glyph and label change, not just hue); the schematic's **active edge re-routes** from the ejected node to the next healthy provider by the canon rule (highest block height, then lowest latency, then lowest cost) with the measured feel of a relay throwing; the router block registers a firm settle; the request log stamps the diagnostic line and the new routed calls scroll in like a real console; after the modeled cool-down the ejected node's pill goes `PROBING` info-slate (the dashed health-check return path activates), then back to `HEALTHY` green when its block height catches up, and the edge can re-balance. Every readout that changes (block height, latency, RPS) does a small **needle-settle**, never a tween that pulses.
  2. **getLogs Backfill Walker (the second signature).** The reader runs a backfill over a chosen block range. In one composed timeline per chunk: the walker issues `eth_getLogs`; on a modeled "more than 10000 results" cap the **range bar mechanically halves** the offending chunk (the chunk splits into two stamped sub-chunks); it retries down to a size that returns; on success a **checkpoint marker stamps** onto the last committed block and the readout (logs fetched, percent complete, checkpoint block) needle-settles forward. On **simulate crash**, the in-flight chunk state visibly drops to a stamped `CRASHED` state; on **resume**, the walker restarts from the saved checkpoint block, not from genesis, and continues. This is the single most load-bearing proof on the site, so its motion must read as a real instrument resuming, never as a replayed animation.

- **Home teaser (`/`, smaller).** A confident static failover-band schematic that, once, plays a single reduced reroute (one node flips and one edge re-routes) when section `02` scrolls into view, plus a hover-preview on the "Watch it reroute" affordance that shows a hint of the relay-switch feel and links to `/playground`. The full deterministic, repeatable, hand-driven simulator is only on `/playground`; Home shows the gesture and sends the reader to drive it.

**Mechanism.**

| Piece | Mechanism | GSAP modules |
|---|---|---|
| Failover Simulator reveal (`/playground`) | **GSAP timeline** | `gsap-core`, `gsap-timeline`, `gsap-react` |
| getLogs Backfill Walker (`/playground`) | **GSAP timeline** | `gsap-core`, `gsap-timeline`, `gsap-react` |
| Home teaser reroute (`/`) | **GSAP timeline** triggered once by **GSAP ScrollTrigger** (trigger-only, `once: true`, no scrub, no pin) | `gsap-core`, `gsap-timeline`, `gsap-scrolltrigger`, `gsap-react` |

Why GSAP for all three: each is a real multi-cue timeline (well over three cues: pill flip, edge re-route, router settle, log stamp, log scroll, probe, recover for the simulator; issue, split, retry, checkpoint-stamp, readout-settle, crash, resume for the walker), and the simulator is the signature element. This is exactly the high-craft custom work GSAP exists for. The everyday layer (hover, press, reveals, micro-states) stays on impeccable / Framer and is not in this table.

**Trigger.** User-driven on `/playground` (the reader arms a fault or runs a backfill; the deterministic model advances on a fixed seeded internal clock so it is reproducible, never random, and the motion is bound to the model's state transitions, not to a wall clock). Scroll-into-view, auto-once on Home (the teaser), plus a hover-preview on the "Watch it reroute" affordance. Nothing on either surface auto-loops; nothing animates unless the reader started it or it is the calm steady-state log of a running demo.

**Performance budget.** Animate `transform` and `opacity` only (edges re-route by animating `transform` / `stroke-dashoffset` / `opacity` on pre-laid SVG paths, never by re-laying geometry or animating `x1/y1/x2/y2` in a way that triggers layout; pill flips are `opacity` crossfades between the two glyph+label states plus a `color` change). The request log auto-scroll uses `transform: translateY` on the log inner track, not `scrollTop` thrash, and caps the rendered buffer to a rolling window (about 200 rows) with trimmed-row count noted, so the DOM stays light during a long run. Target a steady-state cadence of about 1 to 3 routed calls per second while running, with a fault reaching ejection within a couple of seconds so the reveal is legible. The Playground demo components are `"use client"` and below the fold relative to the page header; they are lazy-hydrated (`next/dynamic` with `ssr: false` for the heavy instrument, or an `IntersectionObserver` mount guard) so the page shell paints before the simulator boots. No `filter`, no `box-shadow` animation, no glow (DESIGN.md No-Glow). GSAP `ScrollTrigger` is registered once at module scope; the Home teaser's trigger calls `ScrollTrigger.refresh()` only if layout mutates after mount.

**Reduced motion.** Wrapped in `gsap.matchMedia({ "(prefers-reduced-motion: no-preference)": (ctx) => { ... } })`. For reduced-motion users the relay-switch and needle-settle timelines never build; the state machines still run and **hard-cut to the identical end state** (the failover still ejects and reroutes, the walker still halves and checkpoints and resumes), the log appends without the auto-scroll tween, and the schematic snaps the active edge to the new route. No essential information is conveyed by motion alone (the pill carries glyph + stamped label, the log carries the diagnostic line, the readout carries the number). The `matchMedia` `add()` callbacks revert automatically if the media query changes.

**Structural markup the craft runner must lay down (Phase 4).** This is the contract that lets Phase 4.5 attach motion without a rewrite. It adopts every name `briefs/playground.md` already specced and fixes the full set so the simulator, the Home teaser, and the docs/blog schematics all share one id vocabulary.

Failover-band schematic SVG (one clean inline `<svg>`, ink-on-paper on light / inverted on dark, 1 to 1.5px strokes, right-angled routing). Named ids, all stable and unique:
- Provider nodes (labeled stamped rectangles), one per canon provider used in the band: `#node-alchemy`, `#node-drpc`, `#node-grove`, `#node-quicknode`, `#node-chainstack`, `#node-selfhosted` (and `#node-goldsky` where Goldsky Edge appears, e.g. the Status/Gateway grammar). Use the provider id as the suffix so they resolve programmatically from the data.
- The router: `#router-core`.
- Edges: one path per provider from its node to the router, `#edge-alchemy`, `#edge-drpc`, `#edge-grove`, `#edge-quicknode`, `#edge-chainstack`, `#edge-selfhosted`; plus the single highlighted live path `#edge-router-active` (the one that re-routes on failover; it is the path whose `stroke-dashoffset` / `opacity` the relay timeline drives).
- The health-check return path (dashed): `#healthcheck-loop`.
- Per-node status pill groups (so a pill can flip independently of its node): `#pill-alchemy`, `#pill-drpc`, ... matching the node suffixes. Each pill group contains a glyph element and a label `<text>` so the flip swaps glyph + label, not only color.

`data-motion` wrappers (a wrapper element with the attribute, so Phase 4.5 selects regions without coupling to layout classes):
- `data-motion="failover-reveal"` on the whole Failover Simulator console region (the scope GSAP `useGSAP` binds to).
- `data-motion="relay-switch"` on the active-edge + router group (the relay throw).
- `data-motion="needle-settle"` on each readout / sparkline that settles to a new value (used on Playground readouts and reused on Status and the Pricing calculator and Gateway preview).
- `data-motion="range-split"` on the Backfill Walker range-bar track (the chunk that halves).
- `data-motion="checkpoint-stamp"` on the checkpoint marker element.
- `data-motion="log-scroll"` on the request-log scroll viewport (its inner track is what translates).

Additional contracts:
- Each animatable region functions on `transform` / `opacity` only at rest, so reduced-motion can hard-cut to the same end state by toggling a class or setting final values with `gsap.set`.
- The Home hero schematic uses the **same** ids (`#edge-router-active`, the `#node-*` and `#pill-*` set) so the Home teaser timeline and the Playground timeline share one target vocabulary; the Home schematic simply contains fewer nodes/edges.
- The status-console and gateway-preview sparklines expose a `data-motion="needle-settle"` wrapper and a stable id per series (`#spark-<provider>-p50`, `#spark-<provider>-p99`, `#spark-composite`) so the value-settle micro-state (section 5) can target them.

No imagery slot is required for the signature (it is hand-built SVG, per client-decisions §10). **No delegation request to the Creative Director.**

---

## 2. Page-load orchestration

**One** well-staged reveal, on **Home (`/`)** only. The other light surfaces (Library, About, Pricing, Gateway, Contact) get at most a single quiet settle of their header that reuses the `section-rise` recipe (section 3) on first paint; they are not separately choreographed. Docs, Blog, and Status do **not** run an entrance sequence (a reference surface and an operator console arrive populated and still; Status only does the one-time uptime count-up delight in section 6).

**The Home sequence (a short relay-settle stagger).** Order, all transform/opacity, total within `--dur-load-total` (600ms cap), each step offset by `--stagger-relay` (60ms):

1. **Hero text (eyebrow, display headline, subhead).** Renders at **full opacity immediately** and settles upward from `--settle-y` (8px) to 0 over `--dur-load-step` (300ms) with `--ease-relay`. The headline is the LCP element, so it is never held at `opacity: 0` and never sits behind a delay; the only motion on it is the small upward settle, which does not block paint. (This is the LCP guard: the largest text paints on first frame.)
2. **Primary CTA + secondary CTA.** Fade and settle in, offset by one stagger step after the subhead.
3. **Failover-band schematic.** The ink-on-paper strokes draw and settle: provider nodes stamp in (opacity), then the edges draw via `stroke-dashoffset` from hidden to drawn, then `#edge-router-active` settles to its resting live route. Offset to begin while the hero text is finishing, so the schematic feels like it is being stamped onto the page.
4. **Live status band.** The per-provider pills stamp in left to right (a `--stagger-relay` micro-stagger), each landing on its honest state (at least one non-healthy so the board is not all-green), and the small sparklines do a single needle-settle into their resting shape. This is the last step and lands the composed sequence.
5. After step 4: **stillness.** The status band then ticks with the restrained ambient instrument motion described in section 5 (that is not part of the load sequence; it is the steady state).

**Timing.** Each step ~300ms with `--ease-relay`, steps overlapped by the 60ms stagger so the whole thing reads as one composed settle and completes by ~600ms. Nothing on load is heavy: no blur, no filter pass, no layout thrash, no synchronous expensive work, no giant image (the hero is SVG + text + a code strip).

**Mechanism.** **GSAP timeline** (`gsap-core`, `gsap-timeline`, `gsap-react`). Why GSAP and not impeccable here: this is a composed multi-cue sequence (more than three cues, with the schematic stroke-draw and the staggered status-band stamp) that shares the signature's relay-and-stamp vocabulary and its token-bound easings; a single GSAP timeline orchestrates the order and overlap cleanly, and it sits next to the Home teaser timeline in the same component scope. Gated on `gsap.matchMedia({ "(prefers-reduced-motion: no-preference)": ... })`.

**Perf note.** The timeline is built inside `useGSAP(() => { ... }, { scope: heroRef })` so it cleans up on unmount. It runs once on mount; it does not re-run on resize. `stroke-dashoffset` draw is GPU-cheap on the small hero schematic and is the only non-opacity/transform property used (it is bounded to the schematic paths). The hero ships server-rendered HTML so the content is present and the LCP text is paintable before hydration; the GSAP settle enhances an already-painted hero.

**Reduced motion.** The whole sequence is skipped; the hero, schematic, and status band render in their final state instantly. No information is conveyed by the sequence (it is pure enhancement). The CSS global reduced-motion backstop (section 0) plus the `matchMedia` gate both apply.

---

## 3. Scroll-reveal vocabulary

**The shared recipe: `section-rise`.** As a section enters the viewport, it rises and fades in once: `transform: translateY(var(--rise-y))` to `0` and `opacity: 0` to `1`, over `--dur-rise` (420ms) with `--ease-rise` (ease-out-quint). Threshold: trigger when about 12 to 15 percent of the section is in view (IntersectionObserver `rootMargin` tuned so it fires a touch before the section is fully on screen, never late). **Once only**: it never re-animates on scroll-up (the observer unobserves after firing / Framer's `whileInView` uses `viewport={{ once: true }}`). Subtle, ease-out, no parallax, no scroll-jacking, no per-section confetti, no floating cards. Sections reveal in document order; a section with several child blocks may stagger its children by `--stagger-relay` (60ms), capped so a long section never ripples for more than a few hundred ms.

**Mechanism.** **Framer Motion `whileInView`** (driven via impeccable `animate`) for the standard reveal, or an **IntersectionObserver-based CSS** class toggle where a component is already a server component and does not want a Framer wrapper (both read the same `--rise-y` / `--dur-rise` / `--ease-rise` tokens, so they are visually identical). This reads as **CSS transition / Framer Motion** in the audit, not GSAP. **GSAP ScrollTrigger is used only as a trigger-only `once` hook for the Home teaser reroute (section 1)**; there is **no `scrub` and no pinning anywhere on the site**. A scrubbed or pinned walk of the failover sequence was considered and is deliberately rejected: it would betray the brand's binding anti-parallax, anti-scroll-jacking stance (BRIEF Visual-vision; client-decisions §6). The failover sequence is driven by the reader's hand on `/playground`, not by the scrollbar.

**Per page, which sections use `section-rise`:**

- **Home (`/`):** sections `01` (the failure made concrete: the 429 log excerpt and the overage invoice), `02` (the fix / status band, after the hero load sequence has settled), `03` (the three adoption paths, children staggered), `04` (proof / testimonials), and the closing CTA band. The hero itself is the page-load sequence (section 2), not a scroll reveal.
- **Library (`/library`):** the header settles on load; then sections `01` (install), `02` (the four capability blocks, staggered), `03` (SDK adapters), `04` (repo proof), and the closing band rise on scroll.
- **Gateway (`/gateway`):** the pitch band settles on load; the value-prop blocks, the dark dashboard-preview panel, the pricing statement, the sign-up panel, and the closing band rise on scroll. The dashboard preview rises as one block, then does its single one-time value settle (section 5), never a perpetual loop.
- **Pricing (`/pricing`):** intro settles; the three tier cards (staggered), the Gateway statement, the comparison table, the calculator, and the closing band rise on scroll.
- **About (`/about`):** header settles; the origin story, the operating principle (a calm rest stop, no special motion), the four founder blocks (staggered, a gentle in-document reveal), the OSS-vs-paid explainer, and the closing band rise on scroll.
- **Contact (`/contact`):** header settles; the stepper and the active step panel appear without a scroll reveal (the page is short and focused; step transitions are a micro-state, section 5). No scroll choreography.
- **Blog index (`/blog`):** the masthead settles; the post-list entries rise in document order (staggered, capped). The tag-filter reflow is a micro-state (section 5), not a scroll reveal.
- **Blog post (`/blog/[slug]`):** the article header settles; an in-line schematic diagram may do **one** shot of `section-rise` (or a one-shot ink draw that respects reduced motion by rendering instantly) as it enters; prose and code do not separately animate. Near-still by design.
- **Docs (`/docs` + sub-routes):** **no entrance choreography** (a reference surface arrives populated). The only motion is the copy-confirm tick, the nav/anchor hover rule, the `grid-template-rows` group-collapse, and smooth-scroll to an anchor (all in sections 4 and 5).
- **Status (`/status`):** **no entrance choreography** beyond the loading skeleton resolving and the one-time composite-uptime count-up delight (section 6). The board then ticks with ambient instrument motion (section 5).

---

## 4. Hover and press utility classes (the handoff to Phase 3.7)

Phase 3.7 implements each class below in `app/globals.css`, mechanically, from this spec. Every craft runner then applies them **by name** so every interactive surface on the site shares one vocabulary. All of these read as **CSS transition** in the audit (they go through Phase 3.7's CSS, not Framer Motion, even though Framer is in the stack). All are instrument-like and restrained: a relay click, not a bounce. All use the section 0 tokens. All honor `prefers-reduced-motion` (the global backstop plus, where noted, an explicit collapse). All keep tap targets at least 44x44px and degrade gracefully on coarse pointers (no hover-only affordance is ever the only signal of interactivity).

### `.link-underline-draw` (purpose: underline-draw on text links)
- **Selector / applies to:** inline action links in body and UI copy, in-text links in blog/docs prose, onward-path links, footer links. (The brand-ochre action link.)
- **Properties (token-backed):** color `var(--color-brick)`; the underline is drawn with `text-decoration-color` from transparent to `currentColor`, or a `background-image` linear-gradient underline whose `background-size` animates from `0%` to `100%` width, transitioned over `--dur-flip` with `--ease-rule`. No layout shift (reserve the underline space).
- **`:hover`** the underline draws in left to right. **`:focus-visible`** shows the 2px brand-ochre focus ring at 2px offset (the underline may also be shown for redundancy). **`:active`** color steps to `var(--color-brick-pressed)`. **`@media (pointer: coarse)`** the underline is shown at rest (static), since there is no hover on touch, so the affordance never depends on hover. **`prefers-reduced-motion`** the underline appears instantly (no draw).

### `.nav-rule` (purpose: the ruled 1px underline on nav items, active and hover)
- **Selector / applies to:** top-nav links, docs left-nav items, the docs anchor-rail items, blog tag chips' active-rule variant if a chip uses a rule rather than a fill. (DESIGN.md Navigation: a single rule appearing, never a pill or fill.)
- **Properties:** a 1px rule under the item (`border-bottom` or a pseudo-element) whose `transform: scaleX(0)` to `scaleX(1)` (origin left) animates over `--dur-flip-fast` with `--ease-rule`, color `var(--color-ink)` on light / `var(--color-dk-grid)`-to-text on dark; the **active** item shows the ochre rule (`var(--color-brick)`) persistently.
- **`:hover`** the rule wipes in. **`:focus-visible`** ochre ring at 2px offset. **`:active`** no extra (nav items navigate). **`@media (pointer: coarse)`** the active item's rule is always shown; hover wipe is a no-op (touch has no hover). **`prefers-reduced-motion`** the rule appears instantly.

### `.btn-press` (purpose: the ochre CTA press, and the secondary button)
- **Selector / applies to:** primary (ochre) buttons, secondary (1px-ink-border) buttons, the "Next / Submit" controls, "Create an endpoint", "Start an engagement", "Get the Gateway", etc.
- **Properties:** primary background `var(--color-brick)`; on hover steps to `var(--color-brick-pressed)` over `--dur-flip-fast` with `--ease-relay`; on active a firm inset, expressed as `transform: translateY(1px)` (at most a 1px move) over `--dur-instant`, never a scale bounce. Secondary shifts its `background-color` to `var(--color-paper-1)` on hover. No shadow, no glow.
- **`:hover`** background step (primary) / ground step (secondary). **`:focus-visible`** 2px ochre ring at 2px offset (a Dark Text ring `var(--color-dk-text)` on dark surfaces). **`:active`** the 1px inset press. **`@media (pointer: coarse)`** keep the active press (it fires on tap); no hover dependency. **`prefers-reduced-motion`** the background step is instant and the inset is removed (state changes only). **Disabled** (not a hover state but specified for completeness): `var(--color-neutral-3)` fill, reduced-contrast label, `cursor: not-allowed`, no hover/active response, AA-checked, never a faded ochre that still looks clickable.

### `.block-rule-shift` (purpose: a restrained ruled-border / ground shift on cards and blocks, NOT a float)
- **Selector / applies to:** actionable cards and blocks: the three adoption-path blocks on Home, the capability blocks on Library, the tier cards on Pricing (the card as a unit, the CTA inside carries `.btn-press`), the founder blocks on About, blog index entries (the row as a whole, the title carries `.link-underline-draw`), the value-prop blocks on Gateway.
- **Properties:** on hover the 1px border steps from `var(--color-rule)` to `var(--color-ink)` (a firmer ruled boundary) and/or the ground steps from `var(--color-paper-0)` to `var(--color-paper-1)`, transitioned over `--dur-flip` with `--ease-rule`. **No `translateY`, no scale, no shadow, no glow** (DESIGN.md Hairline-Not-Shadow + the explicit "NOT a float" / "never a lift-and-float card" rule restated in every marketing brief). The shift is the ruled boundary tightening, the way a boxed section on a form reads as selected.
- **`:hover`** border firms / ground steps. **`:focus-visible`** (when the block is itself focusable) the 2px ochre ring at 2px offset. **`:active`** optional 1px ground darken. **`@media (pointer: coarse)`** the hover shift is a no-op; the block's interactivity is carried by its visible title link / CTA, never by the hover alone. **`prefers-reduced-motion`** the shift is instant.

### `.field-affordance` (purpose: form-field focus and hover)
- **Selector / applies to:** text inputs, textareas, the email input, the block-range inputs, the calculator number inputs (DESIGN.md input grammar: 2px radius, paper-0, ink-tinted border).
- **Properties:** border `var(--color-rule)`/ink-tinted at rest; on hover border steps to `var(--color-ink)`; on focus border shifts to `var(--color-brick)` plus a 2px brand-ochre ring at 2px offset, transitioned over `--dur-flip-fast` with `--ease-rule`. No glow. Error variant: 1px `var(--color-signal-red)` border with the diagnostic message below (the message itself is a micro-state, section 5).
- **`:hover`** border firms. **`:focus-visible`** ochre border + ring. **`:active`** no extra. **`@media (pointer: coarse)`** unchanged (focus still applies on tap); 44px min height enforced. **`prefers-reduced-motion`** border/ring changes are instant. **Disabled** `var(--color-neutral-3)` border and label, `cursor: not-allowed`.

### `.copy-press` (purpose: the copy-code button press; the confirm is a micro-state in section 5)
- **Selector / applies to:** the copy control on every code block and install-line chip (docs, blog, library, home, gateway endpoint URL, about if a token is shown), the copy control on the Gateway endpoint URL.
- **Properties:** a real `<button>`; on hover a quiet `background-color` step to `var(--color-paper-1)` (or `var(--color-dk-panel)` on dark) over `--dur-flip-fast`; on active a 1px inset (`translateY(1px)`). The confirmed state (label flips to `COPIED` + check glyph, signal-green, `aria-live="polite"`) is handled as a micro-state (section 5), not by this class.
- **`:hover`** ground step. **`:focus-visible`** 2px ochre ring (light ring on dark) at 2px offset. **`:active`** 1px inset. **`@media (pointer: coarse)`** the button is always visible (never hover-revealed-only on touch; if the design reveals it on hover at wide widths, it is persistently visible at coarse-pointer widths), 44px target. **`prefers-reduced-motion`** instant.

### `.chip-select` (purpose: the stamped select/press for chips, segments, tabs, and radio-cards)
- **Selector / applies to:** the Playground provider picker rows and fault switches, the Status time-window segmented control (24H/7D/90D), the Library/Docs install tabs (npm/pip) and SDK tabs, the Blog tag-filter chips, the Pricing/Contact tier radio-card rows and the Contact provider/chains chips, the Gateway sign-up qualifier if present. The shared "equipment switch / stamped label" affordance.
- **Properties:** at rest a 2px-radius stamped surface (paper-1 / dark panel), 1px rule border; on hover the border firms to `var(--color-ink)` over `--dur-flip-fast`; on **selected/active** the control carries a persistent affordance that is **never color alone**: a 1px ochre rule (for tabs and tag chips, per DESIGN.md "a single rule appearing") or a check glyph + filled marker (for radio-cards and multi-select chips), plus the ochre on the active segment of the time-window control. The press is a 1px inset (`translateY(1px)`) over `--dur-instant`, a firm equipment click, no bounce.
- **`:hover`** border firms. **`:focus-visible`** 2px ochre ring (light ring on dark) at 2px offset; groups (radio-cards, chips, segments, tabs) use roving tabindex so the group is one tab stop and arrow keys move selection. **`:active`** 1px inset. **`@media (pointer: coarse)`** the selected affordance (glyph/rule/fill) is always visible; the hover firm is a no-op; 44px targets preserved even in dense rows. **`prefers-reduced-motion`** selection and press changes are instant (no inset animation).

### `.pill` (purpose: status-pill base; display-only, documented as NO hover motion)
- **Selector / applies to:** the status pills (HEALTHY / DEGRADED / EJECTED / PROBING) on the status band, the status console, the gateway preview, the schematic node pills, the docs callouts, and any state stamp.
- **Properties:** a 2px-radius stamped rectangle (paper-1 / dark panel ground, 1px signal-colored border, signal-colored label in the 11px tracked Archivo label style) carrying its glyph + stamped text label. **It has no hover or press motion and no glow** (DESIGN.md No-Glow + Signal-Is-Status: a pill is an indicator, not a control). Its only motion is the **state flip** when the underlying status changes, which is a micro-state owned by the signature timeline (Playground) or the value-settle (Status), in sections 1 and 5, not a hover behavior.
- **`:hover` / `:active`** none (not interactive). **`:focus-visible`** only when a pill sits inside a focusable row (then the row, not the pill, owns the 2px ring). **`@media (pointer: coarse)`** unchanged. **`prefers-reduced-motion`** the state flip is instant (the glyph + label still change, so the state is never lost).

**Surface-to-class map (so every craft runner applies them by name):**
- **Links:** `.link-underline-draw`. **Nav items (top nav, docs left-nav, anchor rail):** `.nav-rule`.
- **Buttons / CTAs:** `.btn-press`.
- **Cards / blocks (adoption paths, capabilities, tier cards, founder blocks, value props, blog rows):** `.block-rule-shift` (with the inner link/CTA carrying its own class).
- **Form fields (inputs, textareas, calculator inputs, range inputs, email):** `.field-affordance`.
- **Copy-code buttons / copy-URL buttons:** `.copy-press`.
- **Provider chips, fault switches, time-window segments, tabs (npm/pip, SDK), tag chips, tier radio-cards, contact chips:** `.chip-select`.
- **Status pills and state stamps:** `.pill` (display-only; flips are micro-states).

---

## 5. Micro-state recipes

Each is mechanism + trigger + perf, with the briefs that need it. Unless noted, these are **Framer Motion (via impeccable `animate`)** because they are micro-state transitions (the surface impeccable's `animate` and `delight` recipes already cover), and they all honor reduced motion via Framer's built-in reducer (state changes become instantaneous, the information identical).

### 5.1 Copy-to-clipboard confirm (idle to copied to revert)
- **Mechanism:** Framer Motion (via impeccable `animate`) for the label/glyph crossfade; the button press itself is the `.copy-press` class (section 4). On click, `navigator.clipboard.writeText(rawSource)`; the control crossfades its label to `COPIED` + a check glyph in signal-green over `--dur-flip-fast`, holds ~1.5s, then crossfades back. The confirmed state is announced with `aria-live="polite"`. Copies raw source text, never highlight markup. On clipboard failure, a brief diagnostic (`Copy failed, select and copy manually`) rather than a silent no-op.
- **Trigger:** user click / Enter on the copy control.
- **Perf:** opacity-only crossfade on a tiny element; no layout shift (reserve the label width so `COPIED` does not reflow). Reduced motion: instant swap, no crossfade.
- **Briefs that need it:** docs (the single most important micro-state there), blog (in-article code), library (install + config + SDK teasers), home (hero install line), gateway (endpoint URL), about (the `failband` token / install line if shown).

### 5.2 Form submit: idle to submitting to success/error
- **Mechanism:** Framer Motion (via impeccable `animate`), with `AnimatePresence` for the panel swap. On submit, the primary button enters its submitting state (label to `Filing request...` / `Creating...`, genuinely `disabled`, an Info-Slate inline status with the ring glyph, the form locked so a double-submit is impossible); the server action runs through `getAdapter()`. On resolve, the form crossfades out and the success confirmation crossfades in in place (the green `RECEIVED` / endpoint-confirmation stamp, glyph + label, the honest next-step copy, the echo of what was sent); on reject, a Signal-Red diagnostic banner appears at the submit affordance with the entered values preserved and a `Try again` plus a human-email fallback. Validation is on blur/submit, not every keystroke; errors use the `.field-affordance` error variant with the diagnostic message below via `aria-describedby`, announced (`aria-invalid`).
- **Trigger:** user submit (and per-field blur for validation).
- **Perf:** opacity crossfades and a `grid-template-rows` reveal for any inline error message; no layout thrash; the submitting affordance is a static label under reduced motion (no spinner animation). Submitting state shows real progress then real result (no optimistic success: creating an endpoint and filing an engagement are not low-stakes likes).
- **Briefs that need it:** contact (the multi-step intake: per-step validation gate, back/next, submit, success, network-error, all required), gateway (the create-endpoint sign-up: idle/submitting/success/error). The **relay-click micro-confirm on success** is folded in here as a small on-brand ping (see section 6).

### 5.3 Filter / tab changes (FLIP-style, never pop)
- **Mechanism:** Framer Motion (via impeccable `animate`). For the **blog tag filter** and the **pricing calculator result reflow**, items that change position re-flow with a **layout animation (FLIP)** (`transform` only, never animating layout), so rows slide to their new positions rather than popping. For the **docs search filter**, the nav list filters in real time (client-side) with matched items remaining and non-matches removed via an `AnimatePresence` opacity/`grid-template-rows` collapse (kept snappy, no laggy debounce). For **tabs** (Library/Docs install npm/pip, SDK tabs), the active tab's content crossfades over `--dur-flip` and the active rule wipes via `.chip-select` / `.nav-rule`.
- **Trigger:** user selects a tag / tab, or types in the docs search; the pricing calculator recomputes on debounced input.
- **Perf:** FLIP is transform-only and GPU-cheap; cap any staggered reflow. Reduced motion: items snap to their new positions instantly (no slide), tab content swaps instantly. The blog filter may reflect the active tag in the URL (`?tag=`) for shareability; it works client-side regardless.
- **Briefs that need it:** blog (tag-filter reflow, `aria-pressed` on the chip), docs (search filter; `/` or Cmd/Ctrl-K focuses search, arrow-navigable results), pricing (result reflow as the verdict and ranges change), library + docs (the npm/pip and SDK tabs).

### 5.4 Accordion / disclosure via `grid-template-rows`
- **Mechanism:** CSS transition on `grid-template-rows` from `0fr` to `1fr` (the collapsed child wrapped in a `min-height: 0; overflow: hidden` grid item), over `--dur-flip` with `--ease-relay`. **Never animate `height`.** This reads as **CSS transition** in the audit (a one-off element-local effect, no orchestration), authored once as a small utility/pattern Phase 3.7 or the craft runner reuses.
- **Trigger:** user toggles the disclosure.
- **Perf:** `grid-template-rows` interpolation is cheap and avoids the `height: auto` problem; no JS measuring. Reduced motion: the row snaps open/closed instantly (the global backstop sets transition-duration to near-zero).
- **Briefs that need it:** docs (the left-nav group collapse/expand; the mobile "On this page" disclosure; the mobile left-nav slide-in uses the same row pattern or a transform), pricing ("How this is calculated" assumptions disclosure), contact (the "Other" provider free-text reveal, and any conditional field), gateway (none required, but available if a value-prop expands), blog/docs (mobile nav disclosures).

### 5.5 Status time-window toggle (24H / 7D / 90D)
- **Mechanism:** the segmented control is `.chip-select` (the active segment carries ochre + a stamped active label, keyboard-operable as a group). On change, the three composite-uptime figures, every provider's windowed-uptime column, and the sparkline ranges update with a **needle-settle** (Framer Motion via impeccable `animate`: each changed number tweens to its new value with `--ease-needle` over `--dur-settle`; the sparkline path re-tweens its points/`d` via a Framer motion value over the same duration). The three composite figures stay visible at once; the toggle changes which is emphasized and what detail the per-provider rows and sparklines reflect, so switching never hides information.
- **Trigger:** user selects a window segment (click / arrow keys + Enter/Space).
- **Perf:** number tweens and a bounded sparkline path re-tween; `transform`/`opacity` and the SVG `d`/points only; no layout shift (mono columns reserve width). Reduced motion: values and sparklines snap to the new window instantly.
- **Briefs that need it:** status (the one global control on the console; the only place global state is set).

### 5.6 Spend-calculator number settle (needle-settle)
- **Mechanism:** Framer Motion (via impeccable `animate`). On each recompute, the three result figures (pay-as-you-go, flat-rate, self-hosted ranges) settle to their new values with `--ease-needle` over `--dur-settle`, like a gauge needle finding its reading; the green `CHEAPEST` stamp (glyph + label) moves to the winning row with an opacity crossfade; the verdict sentence crossfades. Figures are ranges in mono, never a single false-precise number.
- **Trigger:** user types in the requests / getLogs-share inputs (debounced ~150ms) or presses an explicit Estimate control.
- **Perf:** number tween only; no layout shift (mono ranges reserve width); the verdict is a short opacity crossfade. Reduced motion: figures snap to final, the `CHEAPEST` stamp and verdict swap instantly. The calculator is pure client-side arithmetic, no fetch.
- **Briefs that need it:** pricing (the interactive centerpiece; states C flat-wins, D self-host-wins, E pay-as-you-go-fine all settle the same way).

### 5.7 Ambient instrument liveness (Status console and the live status band on Home)
- **Mechanism:** a deterministic interval (seeded, not random) updates the mock values on a plausible cadence; each change needle-settles via Framer Motion (via impeccable `animate`) exactly as 5.5, and the "last updated" timestamp advances. Pills flip with the section-1 vocabulary if a modeled state changes. **Nothing pulses, nothing glows** (No-Glow). The board reads as live, never frozen, and never faked (it is modeled deterministic motion over mock data, not a real socket; the brief's reject-on-sight forbids sparklines that do not move and a 429-rate that never changes during an incident, so the seeded incident state does visibly worsen).
- **Trigger:** mount (the console / band starts ticking); deterministic interval thereafter.
- **Perf:** bounded number tweens and sparkline re-tweens on a small set of values; the interval is cleared on unmount; reduced motion still updates the values (so the board stays honest and live) but **without tweening** (instant value changes, no needle animation).
- **Briefs that need it:** status (the whole board), home (the section-`02` live status band, with at least one non-healthy provider so the honesty reads).

### 5.8 Multi-step transitions (Contact stepper)
- **Mechanism:** Framer Motion (via impeccable `animate`) with `AnimatePresence`: the active step panel crossfades / slides a short distance to the next (`transform`/`opacity` only) as the reader advances or steps back; the progress markers update (the current step ochre, completed steps gain a check glyph) with a quick opacity change; focus moves to the new panel's heading so screen-reader users are oriented.
- **Trigger:** user presses Next / Back (only when the step validates).
- **Perf:** one panel in/out at a time, transform/opacity only; no layout thrash; the controller holds the full record in state so nothing re-fetches. Reduced motion: panels swap instantly, the progress marker changes instantly (no animated check, no slide).
- **Briefs that need it:** contact.

---

## 6. Delight moments (one or two, restrained, on-brand)

Two, both honest and instrument-flavored, plus one small success ping folded into the form micro-state.

### 6.1 Composite-uptime count-up, once, on the Status console
- **What:** on first reveal, the three composite-uptime figures (24h / 7d / 90d) count up once from a lower honest starting value to their real 99.9x readings, with the needle-settle easing, like an instrument warming up and finding its reading. It happens **once** per page load (not on every window toggle; the toggle uses the 5.5 settle). It always lands on the real, honest number and **never** implies 100 percent.
- **Mechanism:** Framer Motion (via impeccable `animate` / `delight`) count-up, gated to once. Reduced motion: the real figure is shown instantly (no count-up), so no information depends on the animation.
- **Trigger:** the console's uptime row entering view on first load.
- **Perf:** a single bounded number tween on three figures; no layout shift (mono width reserved). On-brand because it reads as the board coming up, and honest because it resolves to 99.9x, never 100 (the dedicated blog post is literally "why we never show 100 percent").

### 6.2 The 404 that reads like a status incident
- **What:** the not-found page (`app/not-found.tsx`, already scaffolded) is styled as an honest incident entry: a stamped severity tag (an `EJECTED`-style red stamp with glyph + label), an in-voice diagnostic line ("That route is not in the band. Rerouting you to a healthy page."), a mono "requested path" readout, and a primary link back to a healthy surface (home / docs / status). A small **relay-click** micro plays once on the "return to a healthy page" link affordance (the same relay-switch feel as the signature, in miniature), reinforcing the brand's "the board reroutes around the failure" idea at the exact moment the reader hit a dead route.
- **Mechanism:** mostly static + a small CSS/Framer relay-click on the link (the relay-switch vocabulary, one shot, reduced-motion-safe). Reads as **CSS transition / Framer Motion** in the audit.
- **Trigger:** the not-found route rendering.
- **Perf:** trivial; one small one-shot transform/opacity on a link. Reduced motion: the page is fully legible and the link works with no animation.

### 6.3 (Folded in) Relay-click micro-confirm on "Create an endpoint" / "Request received"
- **What:** when the Gateway sign-up or the Contact intake resolves to success, the confirmation stamp lands with a single firm relay-click settle (the green `RECEIVED` / endpoint stamp settles with `--ease-relay`, a stamped acknowledgement, never confetti, never "Woohoo!"). This is not a separate budget item; it is the success step of the form micro-state (5.2) given the brand's relay-click character.
- **Mechanism:** Framer Motion (via impeccable `animate`), part of 5.2. Reduced motion: the stamp appears instantly.
- **Trigger:** successful submit.
- **Perf:** one opacity/transform settle on the stamp.

No other delight. The brand is quietly confident; the live demos and the honest numbers are the delight, and the motion budget is concentrated there (client-decisions §6).

---

## 7. Decision audit per item

Each item: committed mechanism + a one-line why. The rule: **GSAP** for real timelines (more than three cues), scrubbing, pinning, the signature; **Framer Motion (via impeccable `animate`)** for hover/press, simple reveals, micro-states, and delight pings; **CSS transition** for one-off element-local effects (the hover/press utility classes go through Phase 3.7's CSS and so read as CSS transition); **SVG SMIL/JS** only where genuinely simplest (not used on this site; the schematic motion belongs to GSAP's timeline machinery and the small custom value tweens belong to Framer, so SMIL is never the simplest tool here).

**Signature (section 1)**
- Failover Simulator reveal (`/playground`) | **GSAP timeline** | a real multi-cue relay-and-needle timeline driven by a state machine; the signature element, the high-craft custom work.
- getLogs Backfill Walker (`/playground`) | **GSAP timeline** | a real multi-cue timeline (issue, split, retry, checkpoint-stamp, settle, crash, resume); the second signature.
- Home teaser reroute (`/`) | **GSAP timeline + GSAP ScrollTrigger (trigger-only, once, no scrub/no pin)** | a multi-cue reduced reroute fired once on scroll-into-view; shares the signature vocabulary, so GSAP, but ScrollTrigger is only a once-trigger because scrubbing/pinning would betray the anti-scroll-jack brand.

**Page-load (section 2)**
- Home orchestrated page-load | **GSAP timeline** | a composed multi-cue sequence (hero settle, schematic stroke-draw, staggered status-band stamp) sharing the signature easings; cleaner as one GSAP timeline next to the teaser, with the LCP text painting first.

**Scroll-reveal (section 3)**
- `section-rise` shared recipe (all listed sections, all light pages) | **Framer Motion `whileInView` (via impeccable `animate`) or IntersectionObserver CSS** | a simple, once, in-view reveal; exactly impeccable's `whileInView` surface, not worth GSAP. Both read the same tokens.
- (Deliberately not used) scrubbed/pinned failover walk | rejected | scrubbing/pinning contradicts the binding anti-parallax, anti-scroll-jack stance; the failover is hand-driven on `/playground` instead.

**Hover/press utility classes (section 4)**
- `.link-underline-draw`, `.nav-rule`, `.btn-press`, `.block-rule-shift`, `.field-affordance`, `.copy-press`, `.chip-select`, `.pill` | **CSS transition** (authored by Phase 3.7) | one-off element-local hover/press/focus effects with no orchestration; per my spec these go through Phase 3.7's CSS and read as CSS transition even though Framer is in the stack. Each is token-bound and reduced-motion-safe.

**Micro-states (section 5)**
- 5.1 Copy-to-clipboard confirm | **Framer Motion (via impeccable `animate`)** + `.copy-press` | a small timed label/glyph crossfade with `aria-live`; impeccable's micro-state surface.
- 5.2 Form submit idle/submitting/success/error | **Framer Motion (via impeccable `animate`, `AnimatePresence`)** | a stateful panel swap with presence transitions; Framer's `AnimatePresence` is the right tool, not GSAP.
- 5.3 Filter/tab changes (FLIP) | **Framer Motion (via impeccable `animate`) layout/FLIP** | positional re-flow must not pop; Framer's layout animation is purpose-built for FLIP, transform-only.
- 5.4 Accordion/disclosure | **CSS transition on `grid-template-rows`** | a one-off element-local collapse; the correct non-layout-animating idiom, no JS measuring, no GSAP needed.
- 5.5 Status time-window toggle | **`.chip-select` + Framer Motion (via impeccable `animate`) needle-settle** | a simple per-value settle on toggle; a micro-state, not a timeline, so Framer not GSAP.
- 5.6 Spend-calculator number settle | **Framer Motion (via impeccable `animate`)** | a needle-settle of a few figures on recompute; a micro-state, Framer's `animate` covers it.
- 5.7 Ambient instrument liveness | **deterministic interval + Framer Motion (via impeccable `animate`) needle-settle** | recurring simple per-value settles over mock data; a micro-state repeated, not a timeline; the determinism keeps it honest.
- 5.8 Contact stepper transitions | **Framer Motion (via impeccable `animate`, `AnimatePresence`)** | panel in/out with focus management; Framer's presence transitions, not GSAP.

**Delight (section 6)**
- 6.1 Composite-uptime count-up (once, Status) | **Framer Motion (via impeccable `animate` / `delight`)** | a single bounded count-up ping; impeccable's `delight` surface, reduced-motion shows the real number instantly.
- 6.2 404-as-incident relay-click | **CSS transition / Framer Motion (via impeccable `animate`)** | a one-shot element-local relay-click on a link; small enough for CSS/Framer, not a timeline.
- 6.3 Success relay-click stamp | **Framer Motion (via impeccable `animate`)**, part of 5.2 | the success step's stamped settle; folded into the form micro-state.

---

## 8. Performance and accessibility (non-negotiable, restated)

- **Transform / opacity only.** Animate `transform` and `opacity` everywhere; plus `color` / `background-color` / `border-color` / `text-decoration-color` on the hover/press classes, `grid-template-rows` for collapsibles, `stroke-dashoffset` bounded to the small hero/schematic paths, and the SVG `d`/points on the bounded sparklines. **Never** animate `width` / `height` / `top` / `left` / `margin` or any layout property. **Never** a `height` transition for a collapsible (use `grid-template-rows`). No `filter`, no `box-shadow` transitions (No-Glow + Hairline-Not-Shadow).
- **Reduced motion honored everywhere.** Framer Motion items rely on its built-in reducer (impeccable `animate` output respects it); CSS items on `@media (prefers-reduced-motion: reduce)` (the global backstop in section 0 plus per-class collapses); GSAP items on `gsap.matchMedia({ "(prefers-reduced-motion: no-preference)": ... })` so the relay/needle timelines never build for reduced-motion users while the state machines still reach the identical end state. No essential information is ever conveyed by motion alone (pills carry glyph + stamped label, logs carry the diagnostic line, readouts carry the number, the calculator shows the figure).
- **Ease-out exponential, no bounce, no elastic.** `--ease-relay`, `--ease-rise`, `--ease-rule` are ease-out curves; `--ease-needle` has at most one tiny overshoot for the instrument-reading character and nothing more. No spring that overshoots more than a hair, no elastic, no bounce, anywhere.
- **The hero is fast.** No multi-second hang, no blocking JS, no giant unoptimized image (the hero is SVG + text + a code strip). The LCP element (the Home display headline) paints on the first frame at full opacity and is never held behind a fade or a delay; the page-load settle enhances an already-painted hero. The Playground's heavy instruments are `"use client"` and lazy-hydrated below the page header (`next/dynamic` / `IntersectionObserver`) so the shell paints before they boot.
- **GSAP hygiene (Phase 4.5).** Every GSAP component is `"use client"`; timelines are built inside `useGSAP(() => { ... }, { scope: ref })` for automatic `gsap.context()` cleanup on unmount; `ScrollTrigger` is registered once at module scope and `ScrollTrigger.refresh()` is called only if layout mutates after mount; durations and easings are bound to the section 0 tokens (read via `getComputedStyle` or a `lib/motion.ts` mirror), never hardcoded, so the timelines and the CSS never disagree.
- **Tap targets and focus.** At least 44x44px on every interactive control even in the dense operator and data rows; a visible 2px focus ring (brand-ochre on light, Dark Text light ring on dark) at 2px offset on `:focus-visible`, never `outline: none` without a replacement; focus order follows the visible grid reading order; groups (radio-cards, chips, segments, tabs, the provider picker, the fault switches, the request log scroll region) are keyboard-operable (roving tabindex where they are a group).

---

## 9. Summary for the orchestrator and the next phases

- **Signature element:** the failover-band reroute, full fidelity on `/playground` (the Failover Simulator reveal + the getLogs Backfill Walker), a smaller auto-once teaser on Home. GSAP timelines (plus a trigger-only ScrollTrigger for the Home teaser). The structural-markup contract (named SVG ids `#node-*`, `#edge-*`, `#edge-router-active`, `#router-core`, `#healthcheck-loop`, `#pill-*`, `#spark-*`, and `data-motion` wrappers `failover-reveal` / `relay-switch` / `needle-settle` / `range-split` / `checkpoint-stamp` / `log-scroll`) is in section 1 for the craft runners.
- **Page-load:** one orchestrated relay-settle on Home only (hero text settles first for LCP, then the schematic strokes draw, then the status band pills stamp in), within 300 to 600ms, GSAP timeline, reduced-motion-safe.
- **Scroll-reveal:** the shared `section-rise` recipe (translateY 16px + opacity, ease-out-quint, ~12 to 15 percent threshold, once), Framer `whileInView` / IntersectionObserver CSS; no scrub, no pin anywhere.
- **Hover/press classes for Phase 3.7:** `.link-underline-draw`, `.nav-rule`, `.btn-press`, `.block-rule-shift`, `.field-affordance`, `.copy-press`, `.chip-select`, `.pill` (all CSS, token-bound, reduced-motion-safe, instrument-restrained, no float, no glow).
- **Micro-states:** copy-confirm, form submit, filter/tab FLIP, `grid-template-rows` disclosure, status time-window settle, calculator number settle, ambient liveness, contact stepper (Framer via impeccable, except the disclosure which is CSS).
- **Delight:** the once composite-uptime count-up on Status, the 404-as-incident relay-click, the success relay-click stamp (folded into form submit).
- **Motion tokens for Phase 3.7:** the section 0 block (`--ease-relay`, `--ease-needle`, `--ease-rise`, `--ease-rule`, the duration/stagger/distance tokens, and the global reduced-motion backstop).
- **Delegation requests:** none. No imagery slot is needed (the signature is hand-built SVG).
- **Client gate:** the signature-element pitch is relayed for one round of sign-off; everything else in this plan stands.

---

## 10. Implementation status (Phase 4.5, motion-designer in implement mode)

This agent implemented the SHARED INFRA + the SIGNATURE (both Playground demos) + the HOME motion (page-load + teaser) directly. The everyday-motion layer for the other eight pages (scroll-reveal, hover/press already in CSS, and the named micro-states) is delegated to per-page `animate-<page>` runners; the split briefs are returned to the orchestrator. `npx tsc --noEmit` is clean; `npx eslint` clean on every touched file; the em-dash guard reports nothing in the files this agent wrote. No dev server was started (per the orchestration plan, the centralized motion check + Phase 8 in-browser perf verify own that).

**Shared infra (done once)**
- `components/motion-provider.tsx` (new): one app-wide Framer Motion `LazyMotion features={domAnimation} strict` provider, plus `MotionConfig reducedMotion="user"`, mounted in `app/layout.tsx` around `children`. The everyday-motion runners use `m.*` under this provider and MUST NOT re-add `LazyMotion`/`domAnimation`. `strict` makes a stray heavy `motion.*` throw, so the bundle guarantee cannot silently regress.
- `lib/motion.ts` (new): the runtime bridge from the section 0 CSS tokens to GSAP. `durSec()` / `staggerSec()` / `pxToken()` read the duration/stagger/distance tokens off `:root` via `getComputedStyle`; `ease()` parses each `--ease-*` cubic-bezier and builds an exact-match `CustomEase` (bundled free in GSAP 3.15) so a GSAP curve equals the same-named CSS transition curve (verified: relay/needle/rise sample as monotone ease-out, the needle overshoot held subliminal). Exports `NO_PREFERENCE` and `prefersReducedMotion()`.
- GSAP + `@gsap/react` `useGSAP` confirmed working in `"use client"` components: every GSAP item uses `useGSAP(() => {...}, { scope, dependencies })` for automatic `gsap.context()` cleanup on unmount, and `ScrollTrigger` + `useGSAP` are registered once at module scope in `home-motion.tsx`.

**Signature, `/playground` (GSAP timelines driven by the existing state machines)**
- `lib/playground/failover-motion.ts` (new) + `lib/playground/walker-motion.ts` (new): pure paused-timeline builders for the relay throw (`#edge-router-active` stroke-dashoffset draw + `#router-core` firm settle), the pill state-flip stamp (`#pill-<id>`), the health-check probe wipe (`#healthcheck-loop`), the range split (`#chunk-<id>`), the checkpoint stamp (`#checkpoint-marker`), the crash drop (`[data-outcome="dropped"]`), and the readout needle-settle. Transform / opacity / stroke-dashoffset only; the caller owns the matchMedia gate.
- `components/playground/failover-simulator.tsx`: `useGSAP` scoped to the dark console fires the THREE legible beats on the reducer's transition edges (tracked via prev-value refs): beat 1 the pill flips to `EJECTED`, beat 2 the active edge throws to the new healthy route, beat 3 the ejected node is probed back in (health-check wipe + pill stamp). Simultaneous eject+reroute is lightly staggered so the beats never blur into one flash (client craft note 1). `gsap.matchMedia(NO_PREFERENCE)` gates everything; reduced-motion users get the re-rendered end state with no tween.
- `components/playground/backfill-walker.tsx`: `useGSAP` scoped to the dark console punctuates the walker on its `state.phase` edges (`cap-hit` halve, `checkpointing` stamp, `crashed` drop) plus a readout needle-settle when the figures advance. Each beat fires once per entry into that phase (prev-id / prev-checkpoint refs guard re-fires).
- `components/playground/request-log.tsx` + `components/playground/walker-log.tsx`: the console auto-scroll is now a GSAP `scrollTop` value tween (one numeric tween, no layout thrash) with a transform-only stamp on the newest row, gated by `gsap.matchMedia` (reduced-motion = instant pin, no stamp). The native keyboard-scrollable `role="log"` region and the scroll-up un-pin are preserved; a self-scroll guard stops the tween from reading as a manual scroll.

**Home, `/` (GSAP)**
- `components/home/home-motion.tsx` (new): a thin `"use client"` wrapper around the already server-rendered Home content (passed as `children`, so the hero stays SSR and the LCP headline paints on the first frame). On mount it runs the page-load relay-settle as one composed timeline: step 1 the headline + subhead settle UP from `--settle-y` with opacity LEFT ALONE on the headline (LCP guard), step 2 the CTA + install clusters fade + settle, step 3 the `data-home-schematic` strokes stamp, step 4 the `data-home-statusband` per-provider rows stamp in left-to-right, steps overlapped by `--stagger-relay` and finishing within `--dur-load-total` (600ms). It also creates ONE trigger-only `ScrollTrigger` (`once: true`, no scrub, no pin) that plays a single reduced relay throw + pill stamp on the hero schematic when the status band first enters view (the gesture that sends the reader to `/playground`). `gsap.matchMedia(NO_PREFERENCE)` gates both; reduced-motion gets the final Home instantly. `ScrollTrigger.refresh()` is called once after build.
- `app/page.tsx`: wraps the `<Container>` body in `<HomeMotion>`. `app/layout.tsx`: mounts `<MotionProvider>`.

**Per-item status**
- Signature, Failover Simulator reveal (GSAP timeline): DONE.
- Signature, getLogs Backfill Walker (GSAP timeline): DONE.
- Signature, Home teaser reroute (GSAP timeline + trigger-only ScrollTrigger): DONE.
- Page-load, Home orchestrated relay-settle (GSAP timeline): DONE.
- Scroll-reveal `section-rise` (Framer `whileInView` / IO CSS): DELEGATED to the per-page `animate-<page>` runners (see the split briefs).
- Hover/press utility classes (CSS, Phase 3.7): already shipped in `globals.css`; runners apply by name only.
- Micro-states 5.1 to 5.8 and delight 6.1 to 6.3 (Framer via impeccable, except the CSS `grid-template-rows` disclosure): DELEGATED per page (see the split briefs). NOTE: three Phase-4 components (`components/library/copy-button.tsx`, `components/library/code-tabs.tsx`, `components/about/copy-chip.tsx`) already implement copy-confirm / tab FLIP with their OWN nested `LazyMotion`; the library + about runners should drop those local `LazyMotion`/`domAnimation` imports now that the global provider exists (functionally harmless today, but it defeats the shared-bundle goal).

**Performance / accessibility honored**
- Animate transform / opacity / stroke-dashoffset only; no width/height/top/left/margin, no layout-property animation (grep-verified across every touched motion file). No filter, no box-shadow, no glow.
- `prefers-reduced-motion` honored in every mechanism: Framer via the provider's `reducedMotion="user"` + its reducer; GSAP via `gsap.matchMedia({ "(prefers-reduced-motion: no-preference)": ... })` so the relay/needle timelines never build and the state machines / SSR still reach the identical end state; the CSS section-0 backstop remains.
- Ease-out exponential only, bound to the tokens via `lib/motion.ts`; the single `--ease-needle` overshoot is kept subliminal on the operator surfaces (client craft note 2).
- The hero is fast: the LCP headline is SSR and full-opacity from frame one (only a transform settle), the Playground instruments stay lazy-hydrated behind `LazyMount`, and `HomeMotion` only enhances already-painted content.
