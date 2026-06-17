# Client Decisions Log, RPC Resilience Kit (Failband)

This is the Client's persistent memory. Read it first on every spawn. Append new rulings under dated headings. Stay consistent.

## Aesthetic combination chosen (so a future me knows what to differ from next time)

One-line: **light-primary "engineering reliability handbook / network-operations field manual" look, ink on warm paper, with a strict visible engineering grid, a strictly-semantic green/amber/red operational-signal palette, near-square corners, technical-grotesque display + readable editorial body + mono scoped only to code/data, schematic SVG diagrams (no photography, no 3D), mechanical instrument-like motion, and dark reserved ONLY for the operator surfaces (status console, gateway dashboard) by function.** Deliberately rejects the whole web3/RPC category (neon-on-black, glassmorphism, gradient-mesh, blockchain cubes, the eRPC/Alchemy/dRPC/QuickNode dark-violet house style) AND the reflex over-correction (stark bloodless all-white one-mono-font devtool).

## 2026-06-14, invent: Visual vision (anchored, copied from BRIEF.md)

I want this to feel like an engineering reliability handbook and a network-operations field manual, the printed kind a telco or an airline keeps in the ops room, brought to the web with real taste. The deliberate move is to reject the entire crypto-infra category look and reach instead for the visual language of operational safety and redundancy engineering: status signals, checklists, structural grids, schematic diagrams. If you cropped a screenshot, the honest guess should be "serious infrastructure SRE tooling," never "web3," and never mistaken for eRPC, Alchemy, dRPC, or QuickNode.

- Theme: light-primary, with dark reserved for the operator surfaces by function. Warm structured light brand (printed-manual paper ground, not pure white) across marketing, library, pricing, docs, blog, about; genuinely dark operator surface only on the status console and gateway dashboard, because an always-on ops screen is honestly better dark. Playground live request log can be a dark instrument panel inside a light page. Theme follows the surface's job, never a novelty toggle.
- Color: ink on warm paper with a committed operational-signal palette doing real work. Warm off-white ground (manual stock / graph paper, not cold white). Structural ink is a deep near-navy / ink-blue workhorse for type and rules. Status-signal system used semantically and consistently like an ops console: signal-green (healthy/passing/routed), amber (degraded/rate-limited/warning), red (ejected/failed/429), never decorative. One warm accent (brick-orange / saturated ochre, amber family) carries brand + CTAs. Dark operator surface inverts: signals glow against deep charcoal-blue (warm-leaning, never crypto-black, never neon). Saturated and purposeful, opposite of both pastel-SaaS and neon-crypto.
- Corner radius: crisp, near-square, like a printed form field and a stamped label. Small tight radii, not pill, not knife-zero.
- Type: strong technical-grotesque / workhorse with engineering character leading; sturdy readable body with personality for long docs and prose; monospace scoped strictly to code, addresses, error strings, block heights, CU numbers. Mono never the brand voice, never the body. Design process picks actual faces off a real catalog, avoiding the reflex list (no Inter, DM Sans, Space Grotesk, Plus Jakarta, Syne, IBM Plex anything, Outfit, Instrument, Manrope, and friends).
- Layout: strict, visible engineering grid with schematic structure. Real felt grid, ruled lines, gridlines, section numbers, spec-sheet / wiring-diagram structure, confident on public surfaces, not loose editorial drift. Failover-band diagrams (provider nodes, router, health-check loop) drawn as clean SVG schematics, not glossy 3D. High/tabular density where data lives, generous/structural where the pitch lives. The grid is a feature.
- Imagery: schematic diagrams, status visualizations, and real code, not photography or 3D. Hero = failover-band schematic + live status visualization as precise SVG + small time-series, plus real syntax-highlighted code. Network topology diagram, request-routing schematic, provider-health sparkline, checklist. Halftone / subtle paper grain allowed for printed-manual feel. No stock photography, no 3D blobs, no rendered coins, no gradient-mesh, no node-graph-as-decoration. Human moment only on About (the four founders), warm and real, never stock.
- Motion: mechanical, instrument-like, earned by the demos. Signature = the failover reveal in the Playground: provider ejected, request reroutes, schematic updates with the measured mechanical feel of a relay switching and a needle settling, status pill flipping green->red->amber as the router probes it back, request log scrolling like a real console. Status console sparklines/pills update with restrained plausible motion, like an instrument reading. Single orchestrated restrained page-load on Home. No parallax drift, no floating cards, no neon pulse, no scroll-jacking.

I care most about: live Playground demos reading as genuinely real and honest (not faked animations); the status console reading like a tool an SRE actually keeps open with real uptime numbers and no "100 percent" lie; the signal palette staying strictly semantic and never tipping neon/decorative; docs reading like documentation engineers trust; the whole thing reading as serious infrastructure, never crypto, never one of the four named competitors. Open on: exact display/body faces, precise warm-paper and ink values and exact green/amber/red, schematic diagram style and data-viz forms, whether any additional surface goes dark by function, grain/halftone treatment, and the precise grid, as long as none of it drifts toward any anti-reference.

## 2026-06-14, invent: Reject on sight (anchored, copied from BRIEF.md)

- Any crypto-category reflex move: a neon cyan or magenta glow, an iridescent or violet gradient hero, a particle or grid-floor background, a glassmorphism panel, a "blockchain cube" or rendered coin, or a dark-violet palette that reads as eRPC / Alchemy / dRPC / QuickNode. Instant send-back; the trap the whole brief exists to dodge.
- Faked product surfaces: a "live" simulator that is a looping GIF or canned animation rather than a real deterministic model, a status console with frozen or impossible numbers (a flat "100 percent uptime," sparklines that do not move, a 429-rate that never changes during a modeled incident), or a cost calculator with fake precision.
- The reflex over-correction: a stark, bloodless all-white minimalist devtool with one mono font and a hairline grid and no warmth or signal color, OR a row of big-number-plus-three-identical-stat-cards. Light and structural is the brief; cold and empty is not.
- A "reliable / 99.99 percent" claim with no honest artifact behind it: an uptime badge that resolves to nothing, a status pill that is decorative, or provider names, block heights, CU costs, and error strings that are not monospace and not real.
- Inter, DM Sans, Space Grotesk, or any reflex-list face as the workhorse; monospace used for body copy; or stock developers-at-laptops photography, an abstract 3D blob hero, or a gradient-mesh background standing in for real schematic content.
- An em dash anywhere.

## 2026-06-14, invent: other anchored rulings

- Company/brand: **Failband** (legal: Failband Labs, Tallinn). Product family name on the site: **RPC Resilience Kit**. OSS library package name: **`failband`** (npm + pip). Hosted SaaS: **Failband Gateway**.
- Founders (fixed canon): Priya Nandakumar (routing/health-check core + hardening), Tomas Reinholt (node playbooks + gateway infra), Wesley Okonkwo (SDK adapters + docs + CLI), Marit Halvorsen (cost/quota audits + consult).
- Routing rule canon (must be consistent everywhere it appears): rank healthy providers by **highest block height, then lowest latency, then lowest cost-per-request**; eject on 429/timeout/falling-behind via circuit breaker; probe back in.
- Three service tiers (fixed prices): Hardening **$1,500 to $3,500**; Self-Hosted Node + Cost Audit **$2,500 to $5,000**; Reliability on Call retainer **$500 to $1,500/mo**. Gateway **$5 per million requests**.
- Provider economics canon: dRPC $6/M (flat 20 CU/req, as of 2025-06-02); Grove $1/M promo reverting to $5/M in 2026; Goldsky Edge $5/M; node-setup gigs $75 to $300 one-time; dedicated nodes $50 to $300/mo; production RPC API $50 to $500/mo. CU facts: `eth_getLogs` 75-plus CU/call vs 5 for `eth_chainId`.
- `getLogs` cap canon: "more than 10000 results" + 2,000-block-range caps; Backfill Walker hits 10,000-log threshold honestly, halves range, retries, checkpoints resumable backfill. Example block heights in ~18.9M to ~21M range.
- Status console numbers (plausible-range canon, must stay internally consistent): p50 40 to 220 ms, p99 300 to 1,200 ms, composite band uptime ~99.9 to 99.97 percent over 90 days (NEVER 100 percent), 429-rate spikes during modeled incident.
- Demand evidence canon: Blast API shutdown (Bware Labs, late Oct 2025, pre-Alchemy acquisition); GetBlock migration discount (50% off Enterprise, 40% off Pro, through Nov 20 2025).
- Surfaces (10): Home `/`, Library `/library`, Playground `/playground`, Gateway `/gateway`, Status `/status` (dark), Pricing `/pricing`, Docs `/docs` (+ `/docs/ethers`, `/docs/viem`, `/docs/web3py`, `/docs/self-host`, reference), Blog `/blog` (+ `/blog/[slug]`), About `/about`, Contact `/contact`.
- Theme ruling: light is the brand; dark ONLY on Status console + Gateway dashboard preview (Playground may use a dark instrument panel inside the light page). No global light/dark toggle for novelty; theme follows the surface's function.

## 2026-06-14, Discovery interrogation (Phase 2): full design contract

This section is the liftable contract for the discovery-facilitators (PRODUCT.md, DESIGN.md) and the per-surface shape-runners. Everything here is consistent with the Visual vision and Reject-on-sight above. Values are commitments, not suggestions. The facilitator running impeccable's brand.md procedure confirms the exact faces, but the direction below is decided.

### 1. Three physical brand-voice words (input to impeccable's font procedure)

**Machined. Ruled. Stamped.**

- **Machined**: cut to spec, exact, slightly mechanical; tight tolerances, no soft organic curves. The display face should feel turned on a lathe, not drawn by hand.
- **Ruled**: like a ruled engineering pad and a wiring diagram; straight baselines, hairline rules, a felt grid, numbered sections. Drives the gridlines, the tabular data, the schematic line weights.
- **Stamped**: an inked rubber stamp / a printed form field / a riveted equipment label; firm, high-contrast-of-presence, pressed into warm paper. Drives the near-square corners, the signal-pill treatment, the label-caps microtype.

(These replace "modern/clean/trustworthy" deliberately. They are the only three the font procedure should consume.)

### 2. Type system (all picks are OFF impeccable's ban list)

Ban-list reminder we are clearing: NOT Inter, DM Sans, Space Grotesk, Plus Jakarta Sans, Geist, Fraunces, Playfair, Cormorant, Syne, IBM Plex (any), Outfit, Instrument Sans/Serif, Newsreader, Manrope, or Söhne-clones.

- **Display / workhorse (one grotesque does both headline and UI), primary commitment: `Archivo` (Omnibus-Type, Google Fonts, open).** Archivo is a grotesque drawn explicitly for high-performance signage and small-space data; it is machined and slightly mechanical, has real character at large display sizes, and ships a variable weight axis plus `Archivo Expanded` for headline signage moments. It is off the ban list and freely loadable, so it is the default commitment. Rationale -> *machined + stamped*: it reads like serious manual signage, never a generic startup sans.
  - **Acceptable swaps if the facilitator prefers more bite (all off-ban, all real catalog):** `Hanken Grotesk` (warmer humanist grotesque with backbone), `Darker Grotesque` only for oversized display accents (not body), or commercial `Suisse Int'l` / `Basis Grotesque` if licensing is in scope. Do NOT substitute toward Inter/Helvetica-default neutrality; keep the grotesque character.
- **Body / long-form reading (docs + blog prose), primary commitment: `Source Serif 4` (Adobe, open, Google Fonts) as the workmanlike serif, OR `Newsreader`-is-banned so if a serif feels too editorial, fall back to the grotesque `Hanken Grotesk` for body.** Decision: **lead with the serif (`Source Serif 4`) for docs and blog body**, because *ruled + stamped* wants a workmanlike, ink-on-paper text face with backbone that signals "reliability handbook," and a serif at 16 to 18px on warm paper is the single strongest cue that this is a manual and not a SaaS landing page. Marketing surfaces may set body in the grotesque (Archivo) for tightness; docs/blog set body in the serif. This two-track body is intentional and on-brand (signage grotesque for the pitch, handbook serif for the reading).
  - Rationale -> *ruled*: the serif's bracketed, sturdy forms read as a printed spec document; it is a workhorse, not a display serif (so it is NOT Fraunces/Playfair/Cormorant territory).
- **Mono (code, addresses, error strings, block heights, CU numbers ONLY), primary commitment: `JetBrains Mono` (JetBrains, open, Google Fonts).** It is a real, non-default developer mono (not the OS default, not IBM Plex Mono which is banned), with a tall x-height and clear `0`/`O`/`1`/`l`/`I` disambiguation that matters for block heights and hex. Rationale -> *machined*: it is purpose-cut for code legibility.
  - **Acceptable swaps:** `Spline Sans Mono` or `Martian Mono` (more mechanical, good for the dark instrument panels/status console labels) if more "instrument" character is wanted. Do NOT use mono for body copy ever.

Type scale guidance for the facilitators: display steps roughly 14 / 16 / 18 / 22 / 28 / 36 / 48 / 64 (px, marketing); docs body 16 to 18 serif with a 1.6 to 1.7 line-height; UI/label caps in grotesque at 11 to 12px, tracked +0.04 to +0.08em, used for section numbers and pill labels (the "stamped" microtype). Mono at the body's optical size or one step down inside code blocks.

### 3. Color strategy and exact palette commitments (anchors for design.json)

No neon. No violet/electric-blue category accent. No glassmorphism. Saturated and purposeful, ink-on-warm-paper, signals strictly semantic.

**Light base (marketing, library, pricing, docs, blog, about):**
- **Paper / background**: warm off-white, manual stock. `#F4F1EA` (OKLCH ~ `oklch(95% 0.012 85)`). A slightly deeper card/ground tint for panels: `#ECE7DC` (`oklch(92% 0.014 85)`).
- **Ink (primary type + rules)**: deep near-navy ink-blue, the workhorse. `#1B2A33` (OKLCH ~ `oklch(28% 0.03 230)`). This is the body/heading color and the gridline color (gridlines at low alpha of this ink).
- **Warm-neutral ramp (paper -> ink, for borders, muted text, fills):**
  - `paper-0` `#F4F1EA` (`oklch(95% 0.012 85)`)
  - `paper-1` `#ECE7DC` (`oklch(92% 0.014 85)`)
  - `neutral-2` `#D9D2C4` (`oklch(86% 0.016 85)`) hairline rules / dividers
  - `neutral-3` `#B7AE9D` (`oklch(75% 0.018 83)`) disabled fills / faint labels
  - `neutral-4` `#6E6657` (`oklch(50% 0.02 80)`) muted/secondary text (meets AA on paper)
  - `ink` `#1B2A33` (`oklch(28% 0.03 230)`) primary text
  - `ink-strong` `#0F1A21` (`oklch(21% 0.03 232)`) headings / max contrast

**Signal palette (strictly semantic, ops-console grammar; identical token meanings on light and dark, tuned per theme for contrast). These are NEVER decorative.**
- **healthy / passing / routed (green)**: light `#2F7D55` (`oklch(52% 0.12 155)`); dark-surface variant `#46C07E` (`oklch(75% 0.15 155)`).
- **degraded / rate-limited / warning (amber)**: light `#B5740C` (`oklch(62% 0.13 70)`); dark variant `#E0A33A` (`oklch(78% 0.13 78)`).
- **ejected / failed / 429 (red)**: light `#B23A2E` (`oklch(52% 0.16 28)`); dark variant `#E8634F` (`oklch(67% 0.18 28)`).
- **info / neutral-status (the calm "probing back in" / informational state)**: a desaturated slate-teal, NOT electric blue. Light `#3C6E78` (`oklch(52% 0.06 215)`); dark variant `#6FB0BB` (`oklch(74% 0.07 215)`). This is the only cool accent and it is deliberately muted so it never reads as a crypto electric-blue.

**Brand accent / CTAs (warm, amber family, carries brand so the palette stays coherent):**
- **brick / saturated ochre**: `#C0532B` (`oklch(56% 0.15 45)`). Used for primary CTAs, links-as-action, the brand mark, key underlines. A pressed/hover step: `#A5441F` (`oklch(49% 0.15 42)`). This accent is distinct from the amber *signal* (warning) by hue and context: brand-ochre is for action/identity, signal-amber is for the "degraded" state only. Facilitators must keep these two from colliding (do not use brick for a warning, do not use signal-amber for a CTA).

**Dark operator palette (Status console + Gateway dashboard preview; Playground instrument panel inherits it):**
- **ground**: warm-leaning deep charcoal-blue, never crypto-black, never neon. `#141B21` (`oklch(22% 0.02 230)`). Panel/raised: `#1C262D` (`oklch(27% 0.022 230)`). Hairline grid on dark: `#2B3740` (`oklch(34% 0.022 230)`) at low alpha.
- **text on dark**: primary `#E7E2D6` (warm off-white, the paper color echoed, `oklch(91% 0.012 85)`); muted `#9AA4A2` (`oklch(70% 0.012 200)`).
- signals on dark use the dark variants listed above (they glow against charcoal-blue without neon, because they sit at moderate chroma, not max).

Reaffirmed: **no neon, no violet or electric-blue category accent, no glassmorphism, no gradient-mesh.** The only gradients permitted are flat-to-flat 1-stop paper tints and sparkline area fills at low alpha.

### 4. Theme commitment

Theme-by-function, confirmed:
- **Light** (warm-paper brand): Home, Library, Pricing, Docs (+ all sub-routes), Blog (+ slug), About, Contact.
- **Dark** (operator): Status console `/status`, and the Gateway dashboard *preview* component on `/gateway`.
- **Mixed**: Playground `/playground` is a **light page with a dark instrument panel** (the live request log / failover console sits dark inside the light page; the controls and prose around it are light).
- **User-facing toggle: NONE.** There is no global light/dark switch. Theme is determined by the surface's job and is not user-selectable. (If a facilitator feels tempted to add a toggle, the answer is no; the honesty of "dark because an ops screen is better dark" is the point and a toggle undermines it.)

### 5. Corner-radius scale and density

Structural, printed-feeling, strict visible grid. Commit:
- **Radius scale (crisp, near-square): `0 / 2 / 3 / 4px` and a single `6px` only for the largest cards/modals.** Tokens: `radius-0: 0` (rules, table cells, gridlines, full-bleed bands), `radius-sm: 2px` (inputs, signal pills, code chips, stamped labels), `radius-md: 4px` (cards, panels, buttons), `radius-lg: 6px` (modals, the largest dashboard panels). **No pill (no fully-rounded), no `999px`.** Status pills are 2px-radius stamped rectangles, NOT lozenges, on purpose (they read as a label on an equipment panel, not a SaaS badge).
- **Border treatment**: 1px hairline rules in `neutral-2` (light) / grid color (dark) do most of the structural work; shadows are minimal (a single tight 1 to 2px offset shadow at low alpha for raised modals only; no soft ambient glows, no layered drop-shadows).
- **Density per surface type:**
  - **Marketing (Home, Library, Gateway pitch, About, Blog index, Pricing pitch copy):** structural but breathing. Generous vertical rhythm, wide gutters, the grid visible as a feature (numbered sections, ruled dividers), but not packed. Airy-structural.
  - **Operator + data (Status console, Gateway dashboard preview, Playground request log, Pricing comparison table + calculator, Docs API reference tables):** packed, tabular, high information density. Tight row heights (28 to 36px rows), monospace columns aligned, no decorative whitespace; reads like a real console/spec sheet. This is where the brief's "high and tabular where data lives" lives.
  - **Docs prose:** medium density; a measured reading column (~68 to 75ch for serif body), code blocks full-width-of-column, persistent left nav, in-page anchors.

### 6. Motion feel

**Procedural, exact, restrained, instrument-like. Mechanical, never playful, never decorative.** This guides the motion-designer:
- Easing: prefer *snappy-mechanical* curves (think `cubic-bezier(0.2, 0, 0, 1)` for the "relay switch" settle, and a short *needle-settle* with a tiny single overshoot at most for instrument readings). Durations short: 120 to 260ms for state flips, 300 to 600ms for the orchestrated Home page-load sequence. No long parallax, no drift, no easing that feels bouncy/elastic.
- Page-load: **one** orchestrated, restrained reveal on Home (the failover schematic draws/settles, the status band fills, in a single composed sequence), then stillness. No scroll-jacking, no per-section pop-in confetti.
- **Signature-element appetite: HIGH, and concentrated in the live demos.** The two Playground demos are the signature and the budget should go there:
  - **Failover reveal** (the marquee signature): provider ejected -> circuit breaker trips -> request reroutes to next healthy by the canon ranking -> schematic edge re-routes with a mechanical relay-switch feel -> status pill flips green to red, then amber while probing, then back to green when it recovers -> request log scrolls like a real console with each routed call, provider, outcome, CU cost. Deterministic, honest, never a looping GIF.
  - **getLogs Backfill Walker**: range issued -> hits the modeled "more than 10000 results" -> visibly halves the range (the range bar mechanically splits) -> retries -> checkpoints (a stamped checkpoint marker) -> survives a simulated crash and resumes from the checkpoint.
- Status console: sparklines and pills update with restrained, plausible, instrument-like motion (values tick, needles settle); nothing pulses or glows. Reduced-motion users get instant state changes with no animation (see a11y).
- Everything else (cards, nav, hovers): near-zero motion; a 1px rule underline on link hover, a subtle press-state on buttons, nothing more.

### 7. Design principles (3 to 5, strategic; for PRODUCT.md)

1. **Assume every provider fails.** The product, the copy, and the design all start from the failure mode, not the happy path. The site proves reliability by showing the failover working, not by claiming uptime. (Translates to: lead with the problem, show real degraded/ejected states, never hide the failure.)
2. **Honesty is the conversion mechanism.** Real numbers, real error strings, real economics, an uptime that is 99.9x and never 100. Trust is earned by admitting limits; every claim has a checkable artifact (a live demo, a real CU cost, a named incident). No fake precision, no decorative metrics.
3. **It reads like a field manual, not a launch.** Calm, procedural, operational. The grid, the ruled structure, the signal legend, the section numbers, the handbook serif all say "this is documentation an engineer trusts." If a screenshot reads as "web3," it has failed.
4. **The instrument is the hero.** The live Playground demos and the status console are the product surfaces that earn belief; they get the design budget, the signature motion, and the highest fidelity. Marketing exists to deliver the reader to them.
5. **Show, don't decorate.** Every visual element is load-bearing: a schematic carries information, a color is a status, a mono string is real data. No ornament standing in for content; no colored block where a diagram belongs.

### 8. Accessibility commitments

- **WCAG 2.1 AA minimum throughout** (AAA on long-form docs body where achievable). All body text on paper and on dark ground meets >= 4.5:1; large text and UI components meet >= 3:1. The neutral ramp's `neutral-4` muted text is validated to pass on `paper-0`; do not go lighter for body.
- **Signal palette must never rely on color alone** (critical, given the operator surfaces and the green/amber/red grammar). Every status carries a **redundant non-color cue**: a shape/icon glyph per state (healthy = filled dot/check; degraded = half/hollow triangle-warn; ejected = open square/x; info = ring), and a **text label** (`HEALTHY` / `DEGRADED` / `EJECTED`) in the stamped caps style. Status pills, sparklines, and the schematic all pass for deuteranopia/protanopia (verify green vs amber vs red are distinguishable in grayscale by glyph + label).
- **Contrast on signals**: the light-surface signal colors are chosen at chroma/lightness that clear 4.5:1 for their label text; on the dark operator surface the dark variants clear AA on the charcoal-blue ground. Facilitators must run the contrast check per state including the "degraded amber" which is the riskiest.
- **Focus treatment**: a visible 2px focus ring in the brand-ochre (`#C0532B`) on light and a light ring (`#E7E2D6`) on dark, with a 2px offset; never `outline: none` without a replacement. Focus order follows the visible grid reading order. The multi-step contact form and the playground controls are fully keyboard-operable.
- **Reduced motion**: `prefers-reduced-motion: reduce` disables the Home page-load sequence, the relay/needle animation, sparkline tweening, and log auto-scroll; state changes become instantaneous and the demos remain fully usable (the failover still ejects/reroutes, just without the mechanical animation). No essential information is conveyed only through motion.
- **Disabled states** read as genuinely disabled (muted `neutral-3` fill, reduced-contrast label, `cursor: not-allowed`), never a washed-out brand color that still looks clickable.
- **Tap targets** >= 44x44px on interactive controls even in the dense operator/data surfaces (the dense rows keep the hit area even where the visual row is tight).

### 9. Per-surface taste calls (on record now)

- **Home (`/`)**: opens on the concrete problem (a 429 storm and an overage invoice rendered as real artifacts: a log excerpt and an itemized invoice), not a slogan. The hero pairs the **failover-band schematic** (SVG) with a **live status band** and real syntax-highlighted code. The three adoption paths (OSS / gateway / hardening) are three *differentiated* blocks, NOT three identical icon-heading-blurb cards. One orchestrated page-load, then still.
- **Library (`/library`)**: the OSS product page. Install in three copyable lines up high; the four capabilities as distinct, asymmetric explanatory blocks each with a small schematic, not a card grid. GitHub-style proof (star count, version, MIT, changelog line) reads like a real repo, not a badge row.
- **Playground (`/playground`) [SIGNATURE]**: a light page with a **dark instrument panel**. The two demos read as genuine instruments: the failover simulator as a schematic + scrolling console log; the backfill walker as a range-bar + checkpoint readout. Controls feel like equipment (stamped labels, mono readouts). This is the highest-fidelity surface; it must never read as a canned animation. Information-dense but legible.
- **Gateway (`/gateway`)**: light pitch with an embedded **dark dashboard preview** (the only dark component on an otherwise light page). Per-million pricing stated honestly. The dashboard preview shares the Status console's visual language so they feel like one product.
- **Status (`/status`) [DARK]**: the operator console. **Highest information density on the site.** Per-provider status pills (with glyph + label, not color alone), composite uptime for 24h/7d/90d (never 100%, canon range 99.9 to 99.97), p50/p99 latency sparklines per provider, current RPS, 429-rate, and an honest incident timeline. Reads like a tool an SRE keeps open; restrained instrument motion. No marketing chrome intruding; the page *is* the dashboard.
- **Pricing (`/pricing`)**: **honesty is the whole point.** The three consulting tiers as scoped, plainspoken cards (not a 3-tier-SaaS-ladder with a glowing "most popular"); the gateway's $5/M stated flatly; a **real provider cost-comparison table** (dRPC $6/M, Grove $1->$5/M, Goldsky Edge $5/M, node gigs, dedicated nodes) and a **spend calculator** with honest ranges and a visible crossover point. No fake precision, no "contact us" hiding a number, no anchored-high decoy tier.
- **Docs (`/docs` + sub-routes)**: **code-first layout.** Persistent left nav, in-page anchors, prev/next, a search box, a measured serif reading column, full-width copyable syntax-highlighted code blocks with a copy confirmation. Reads like documentation engineers trust, not a marketing page in a docs costume. Mono only inside code/inline-code.
- **Blog (`/blog` + `[slug]`)**: editorial but in the handbook register; serif body, ruled dividers, a clear dek and named founder-author per post. Teardown pieces (Blast post-mortem, true cost of getLogs, highest-block routing, a 429 incident write-up) read as authority, not content-marketing filler. Code and data treatments inline where the argument needs them.
- **About (`/about`)**: the four founders (Priya, Tomas, Wesley, Marit) as the one warm, real human moment on the site (never stock). The on-call origin story, the operating principle, and a plain open-source-vs-paid explainer.
- **Contact (`/contact`)**: a scoped multi-step intake (tier, current providers, monthly-spend band, stack + pain). Validates in-voice (diagnostic, procedural microcopy), resolves to a clear "we will reply within two business days" confirmation. Reads like an incident-report intake, not a generic contact form.
- **Schematic SVG diagrams (how they should read across the site):** clean network/wiring-diagram line work in ink on paper (and inverted on dark), 1 to 1.5px strokes, right-angled or gently chamfered routing (no organic curves), provider nodes as labeled stamped rectangles, the router as a central block, the health-check loop as a dashed return path, signal colors only where a node's *status* is being shown. They read as an engineer's diagram, never as decorative node-graph art. Subtle paper grain / halftone is permitted to reinforce the printed-manual feel but must stay under the content (never a gradient-mesh standing in for a diagram).

### 10. Imagery direction

- **Confirmed: schematic SVG diagrams + monospace data treatments. No photography, no 3D.** No stock photos, no developers-at-laptops, no 3D blobs, no rendered coins, no gradient-mesh. The single human moment is the four founders on About, warm and real.
- **Image generation is unavailable this run; that is fine** because the brand is diagram-and-type-led. **Direction to the Creative Director: lean entirely on hand-built CSS/SVG schematics, time-series/sparkline components, syntax-highlighted code, and the stamped-label/mono data treatments.** Build the failover-band schematic, the request-routing diagram, the provider-health sparklines, the checklist legend, and the status visualizations as crafted SVG/CSS, not bitmap assets. **Do not reach for stock photography** to fill space; the brief says none and the diagrams + type carry the surfaces. Paper grain/halftone may be a tiling CSS/SVG texture at low alpha. If the About founders need portraits and none can be produced this run, use tasteful built placeholders (a stamped monogram tile in the brand system) rather than stock faces, and flag it as a known limitation, never substitute stock.

### Quick-reference token summary (for design.json)

- Paper `#F4F1EA` / panel `#ECE7DC` / ink `#1B2A33` / ink-strong `#0F1A21` / muted `#6E6657` / rule `#D9D2C4`.
- Brand-ochre CTA `#C0532B` (hover `#A5441F`).
- Signal (light / dark): green `#2F7D55` / `#46C07E`; amber `#B5740C` / `#E0A33A`; red `#B23A2E` / `#E8634F`; info-slate `#3C6E78` / `#6FB0BB`.
- Dark ground `#141B21` / panel `#1C262D` / grid `#2B3740` / text `#E7E2D6` / muted `#9AA4A2`.
- Radius `0 / 2 / 4 / 6`. Display+UI: Archivo. Docs/blog body: Source Serif 4 (marketing body may use Archivo). Mono: JetBrains Mono. All off the ban list.
- No neon, no violet/electric-blue accent, no glassmorphism, no pill radius, no global theme toggle, no em dashes.

## 2026-06-14, Discovery approval (Phase 2): APPROVED

I reviewed PRODUCT.md, DESIGN.md, and all ten shape briefs against this contract, my BRIEF reject-on-sight list, and the fidelity floor. **Verdict: APPROVED.** The build may begin. This holds together better than most discovery packages I sign; the shape-runners read the contract rather than reaching for the category reflex, and the honesty discipline is real.

What I checked and confirmed:

- **(a) Design-system inheritance + category-reflex rejection at both altitudes.** Every brief inherits warm-paper light brand, Archivo / Source Serif 4 / JetBrains Mono (all off the ban list, verified mechanically: zero reflex-list faces used as a workhorse), ochre `#C0532B` CTA, crisp `0/2/4/6` radii, the strictly-semantic green/amber/red/info-slate signal palette, schematic SVG, and no photography. Each surface restates the binding "not mistakable for eRPC/Alchemy/dRPC/QuickNode, no neon/glass/gradient-mesh, and not the over-corrected bloodless all-white devtool either" at both the macro and the component altitude. The two-ambers rule (brand-ochre vs signal-amber) is held everywhere.
- **(b) Theme-by-function.** Correct throughout: light marketing (home/library/pricing/docs/blog/about/contact); dark operator surface on `/status` and the embedded Gateway dashboard preview; Playground is a light page with a dark instrument panel; no global toggle anywhere (each brief explicitly refuses one). Gateway's dark preview is correctly labeled a representative snapshot, not a fake live feed.
- **(c) Real, honest data anchors.** Provider economics (dRPC $6/M flat 20 CU, Grove $1 to $5/M, Goldsky Edge $5/M, node gigs $75 to $300, dedicated $50 to $300/mo), CU facts (getLogs 75+ vs chainId 5), block ranges (~18.9M to 21M), the "more than 10000 results" + 2,000-block caps, the four founders with correct ownership canon, the three tier prices, the $5/M gateway, and uptime kept at 99.9 to 99.97 and NEVER 100 (status.md hard-codes this even in the all-healthy state; a blog post is literally "why we never show 100 percent") are all present and internally consistent across surfaces.
- **(d) No reject-on-sight condition at risk.** No faked product surfaces (Playground demos are real deterministic state machines; Status is honest; Gateway preview is labeled a snapshot; the Pricing calculator even has an honest "pay-as-you-go is fine" low-end state that refuses to oversell). No crypto reflex, no fake-precision economics, no decorative signals.
- **(e) Fidelity floor designed for.** Disabled states specified as genuinely inert (neutral-3, reduced-contrast label, `cursor: not-allowed`, "never a faded ochre that still looks clickable") on every interactive surface. Modal-vs-inline decided correctly per surface: Playground provider picker escalates to a centered modal only if it would clip; Contact is correctly a centered page (not a modal); Gateway sign-up and Pricing calculator are correctly inline; Status correctly has no modal. No-long-prose-in-cards is explicitly banned per surface. Dark-surface contrast flags the "degraded amber on `#1C262D`" as the riskiest and requires AA per state. Signals never rely on color alone (glyph + stamped label everywhere).
- **(f) Taste.** Nothing drifts. The asymmetric-differentiated-blocks rule replaces the identical-card-grid on every marketing surface; the About founders are stamped monogram tiles, not stock or AI faces (correctly flagged as a known limitation); the field-manual register is consistent.

### Non-blocking Phase 7 / Phase 9 follow-ups (do NOT block the build)

1. **Em dashes in four briefs (Phase 9 content-sweep hygiene, not a build blocker).** `briefs/playground.md` (25), `briefs/blog.md` (27), `briefs/docs.md` (16), and `briefs/status.md` (6) contain literal em dashes (`—`), overwhelmingly in the `**name.md** — description` Recommended-References pattern and the `field — note` data-model lines, plus blog.md's post-list author/date metadata. I considered whether this trips the "em dash anywhere" reject-on-sight rule and ruled it does NOT block, for three reasons: (i) the repo's own canonical detector `scripts/find-em-dashes.mjs` deliberately excludes Markdown by design ("the em-dash rule applies to the shipped product, not the briefs"), so the project's own tooling scopes this rule to shipped `.ts/.tsx/.css` source, which is clean; (ii) the briefs are instructions to the build runners, not shipped product, and every one of these briefs also carries an explicit binding "no em dashes anywhere" instruction to its craft runner, so the build is correctly told not to emit them; (iii) the em dashes sit in the briefs' connective prose, not inside any quoted copy string, headline, or seed-data value a runner would paste verbatim (the blog deks themselves, in quotes, are clean). Residual risk is small but real: the data-model union comments (e.g. `briefs/blog.md` 176 to 186, `briefs/docs.md` 129) use `—`, and a careless runner pasting a comment into `types.ts` would then trip the linter (so it self-heals). Recommend the Phase 9 sweep scrub these four briefs for tidiness so the design authority's own artifacts stop contradicting the house rule. The other eight artifacts are em-dash clean.

No other follow-ups. PRODUCT.md and DESIGN.md need no edits. Proceed to build.

## Motion signature sign-off (Phase 3.6)

**SIGNED OFF.** The failover-band reroute is exactly the right thing for this site to be remembered for, and it is faithful to my committed motion feel (procedural, exact, restrained, instrument-like, relay-switch / needle-settle, appetite HIGH and concentrated in the two Playground demos). It earns the signature by being the brand's only real argument made drivable: the reader arms the fault, and one composed deterministic timeline behaves like real equipment. It passes every gate I care about. It is honest (a deterministic seeded state machine, never a looping GIF, which my reject-on-sight forbids). It is operational, not decorative (the pill flips green to red with glyph AND label, not hue alone, satisfying my color-not-alone a11y commitment; the reroute follows the canon rule, highest block height then lowest latency then lowest cost; the probe-back-in is info-slate, not electric blue). Its twin, the getLogs Backfill Walker, is the most load-bearing proof on the site and the right second beat: split on the 10,000-log cap, stamp a checkpoint, survive a crash, resume from the checkpoint and not genesis, which is the exact honesty the brand sells. Reduced-motion users still reach every end state. Nothing here drifts toward the crypto category, nothing pulses or glows or floats. This is the instrument as hero, which is principle 4. Build it.

**Page-load orchestration:** approved. One home-only relay-settle, hero display headline painting at full opacity on the first frame (LCP-safe, never held behind a fade), then schematic stroke-draw, then the status band stamping in with at least one non-healthy provider so the board never tells the all-green lie. Within the 300 to 600ms cap, then stillness. Correct and restrained.

**GSAP-for-signature / Framer-for-everyday split:** approved. GSAP for the real multi-cue timelines and the one trigger-only ScrollTrigger (no scrub, no pin, which would betray the anti-scroll-jack stance); Framer via impeccable for hover/press, simple reveals, micro-states, and the two restrained delight pings. The right tool at each altitude.

**The 8 hover/press classes** (link-underline-draw, nav-rule, btn-press, block-rule-shift, field-affordance, copy-press, chip-select, pill): approved. All instrument-restrained, token-bound, reduced-motion-safe, no float, no glow, coarse-pointer fallbacks so no affordance depends on hover. `block-rule-shift` correctly tightens a ruled boundary instead of lifting a card, and `pill` is correctly display-only. This is the vocabulary I asked for.

### Non-blocking taste notes (do NOT block; Phase 4.5 craft calls)

1. **Probe cadence legibility.** The plan targets a fault reaching ejection "within a couple of seconds." Make sure the three signature beats (eject to red, the relay throw of the active edge, the probe-back-in to info-slate then recover) each read as distinct, legible mechanical events and do not blur into one fast flicker; the relay's measured snap is the whole point, so err toward readable over quick. A craft call, not a redesign.
2. **One needle-settle overshoot, held to a hair.** `--ease-needle` permits a single tiny overshoot. On the dense Status board and the Playground readouts, keep it genuinely subliminal; an instrument settles, it does not bounce. If in doubt during implementation, drop the overshoot entirely on the operator surfaces. Minor.

Everything else in the motion plan stands. One round, done.

## Token contrast fix (Phase 4)

Date: 2026-06-14. For Client ratification at the Phase 4 review.

Two light-surface tokens were darkened to clear WCAG AA (4.5:1 minimum for normal text).

**Brand Ochre (brick)**
- Old: `oklch(57.6% 0.150 39.6)` / `#C0532B`
- New: `oklch(55.0% 0.150 39.6)` / `#B74B22`
- Measured ratios: white on brick fill 5.19:1 (AA pass); brick as text on paper-0 (#F4F1EA) 4.60:1 (AA pass); brick as text on paper-1 (#ECE7DC) 4.21:1 (UI component / large text use only at paper-1).
- The token serves both the primary CTA fill (white foreground, passes at 5.19:1) and the action link / focus-ring text role on paper-0 (passes at 4.60:1). One token, both uses, both passing.

**Signal Amber (light surface)**
- Old: `oklch(61.4% 0.130 70.0)` / `#B5740C`
- New: `oklch(52.0% 0.112 70.0)` / `#915B02`
- Measured ratios: amber as text on paper-0 5.03:1 (AA pass); amber as text on paper-1 4.60:1 (AA pass).
- Chroma trimmed from 0.130 to 0.112 to remain inside sRGB gamut. Hue held at 70 so the color reads as genuine deep amber, clearly distinct from signal-red (hue 29.2) and brand ochre (hue 39.6). The Two Ambers Rule is preserved.

Files updated: `app/globals.css` (tokens already applied by previous session), `.impeccable/design.json` (canonical + hex + component CSS fallbacks), `DESIGN.md` (YAML frontmatter + prose already reflected the new values), `components/ui/button.tsx` (comment annotation updated). The dark-surface `--primary: oklch(57.6% 0.150 39.6)` inside `.dark` / `[data-theme="dark"]` is intentionally unchanged: on that dark ground the original lighter ochre is the correct value and is not a stale reference.

## Disabled + dark-eyebrow contrast fixes (Phase 4)

Date: 2026-06-14.

**Defect 1 (disabled button, site-wide):** The old disabled treatment paired `color-muted` (`oklch(51.3% 0.025 83.2)`) text on a `color-neutral-3` (`oklch(75.4% 0.026 83.4)`) fill, measuring approximately 2.59:1 (WCAG AA fail). Fixed in `app/globals.css` (.btn-press:disabled) and all disabled variants in `components/ui/button.tsx` (primary, secondary, ghost/destructive/default/outline): fill stays `color-neutral-3` (a flat warm-grey that reads unambiguously as non-interactive, no brand colour, no opacity hack), label colour changed from `color-muted` to `color-ink` (`oklch(27.6% 0.026 235.3)`). New ratio: ink on neutral-3 is approximately 5.2:1 (AA pass). The control reads clearly disabled (flat neutral fill, no ochre, no pressed affordance) while the label stays readable.

**Defect 2 (dark status-panel eyebrow):** The "Status" eyebrow label in the console header strip was set to `text-brick` (brand ochre) on the dark panel ground (`dk-panel`, `oklch(26.2% 0.019 239.0)`), measuring approximately 2.97:1 (AA fail on dark). Fixed in `components/status/status-console.tsx` and `components/status/console-shell.tsx` by swapping the eyebrow from `text-brick` to `text-dk-text` (`oklch(91.3% 0.017 88.0)`). New ratio: dk-text on dk-panel is approximately 12.5:1 (AA pass, well above threshold). The semantic signal colours (green/amber/red/info pills) are unchanged. No other ochre-on-dark occurrences found in components/status/*.

## Phase 4 build review (the one batched taste + brand + fidelity-floor pass)

Date: 2026-06-14. Reviewer: Client (review-page, review-page task). Scope: the whole built site, all 10 surfaces, judged from the screenshots at desktop (1440) and mobile (375), plus the docs mobile-nav-open capture, against my reject-on-sight list, the anti-references, and the fidelity floor. The four objective overflow/nav bugs and the four contrast tokens (ochre, signal-amber, disabled button, dark eyebrow) were already fixed and re-verified before this pass; I confirmed the fixes are present in the current screenshots and source (home/library install + 429 table now wrapped in `min-w-0 max-w-full overflow-x-auto` per `components/home/failure-artifacts.tsx:90,166`; about founders single-column at 375; docs mobile drawer opens/dismisses).

### Verdict: APPROVED.

The built site holds the brand and clears the fidelity floor. It reads as serious infrastructure / a network-operations field manual, never web3. I checked and confirmed:

- **Brand held on every surface.** Warm-paper field-manual ground, ink-blue type, the single darkened ochre carrying CTAs and the brand mark, strictly-semantic green/amber/red/info-slate signals (never decorative, never on chrome), Archivo / Source Serif 4 (docs + blog prose) / JetBrains Mono (data only), schematic SVG, the strict visible grid with numbered sections (`01 / THE FAILURE, MADE CONCRETE`). No neon, no violet/electric-blue, no glass, no gradient-mesh, no cube, no rendered coin. Not bloodless all-white either: the paper warmth and signal colour are present. Not mistakable for eRPC/Alchemy/dRPC/QuickNode.
- **No reject-on-sight condition.** No faked "live" surface (Status is honest, Gateway preview reads as a representative snapshot, Playground is the real instrument with idle console + RUN/RESET). No big-number-plus-three-identical-stat-cards: the three home adoption paths and the four library capabilities are differentiated asymmetric blocks, not an icon-heading-blurb card grid. No long prose stuffed into a card (the blog teardown, the about origin story, and the docs body all run as real reading columns; the one bordered block on the blog post holds a short scannable "what this covers" list, not paragraphs). No em dash visible in any rendered copy; the repo detector scopes to shipped source and that is clean.
- **Fidelity floor.** Schematics are visibly rendered and load-bearing, not buried at token opacity (the failover band on home and in the Playground, the routing diagram, provider-health sparklines, the docs failure-thesis diagram). The three dark surfaces (Status, Gateway preview, Playground console) read correctly on the warm charcoal-blue ground with light text and glowing-but-not-neon signals. No remaining collision/overflow/clipping in any screenshot at 375 or wider. Contrast and disabled states read right (the contact NEXT button is a flat neutral grey that reads non-interactive, not a faded ochre). Honesty discipline intact: composite uptime 99.94% / 99.96% / 99.93%, never 100; real provider economics and CU costs in the pricing table; the spend calculator shows an honest crossover, no decoy tier. Modal-vs-inline is correct everywhere (contact is a centered page not a modal; Gateway sign-up and the Pricing calculator are inline; the docs mobile nav is a full-height drawer with backdrop + Escape + close control; Status has no modal).
- **Each surface delivers its brief's job and the in-voice copy lands** ("It is not theoretical. It is a log and an invoice.", "Tell us what is failing. We scope it before we reply.", "Reading a status console honestly: why we never show 100%").

No blocking change list. The build phase does not need an iteration pass on my account; proceed to motion (Phase 4.5) and refinement.

### Non-blocking Phase 7 nits (do NOT block; later polish only)

1. **Dev-overlay artifact in the home/library/gateway 375 captures.** The red "4 Issues x" pill in the corner of several screenshots is the Next.js dev error-overlay surfacing the known Base UI `nativeButton` warnings (route-walk P2/#6, the CTA buttons rendered via a non-`<button>` render prop while `nativeButton` stays true). Not a design defect and invisible in production, but the underlying a11y warning (native button semantics lost) should be resolved in the bug-fix / a11y pass so the console is clean. Already on the route-walk list; noting it so it is not lost.
2. **Hero schematic node-label tightness at 375 (home + Playground simulator).** The failover-band node boxes and the ROUTER block are legible at 375 but sit tight against their labels and routing lines; the route-walk flagged this P2. A craft call for the impeccable polish pass (slightly more breathing room / a touch smaller mono in the node boxes at the narrowest width), not a redesign.
3. **Gateway inner dashboard table density at 375 (route-walk P2).** The dark preview's provider table (METHOD / STATUS / LATENCY / RPS) is in-bounds but very tight at 375; consider a card reflow for the inner rows below 640px, consistent with how the Status board itself reflows. Polish, not a blocker.

These three are explicitly non-blocking and become Phase 7 / a11y-pass follow-ups. The site is approved as built.

## Motion implementation sign-off (Phase 4.5)

Date: 2026-06-14. Reviewer: Client (motion-signoff-implement). Scope: the one quick confirmation that the IMPLEMENTED motion matches the signature PLAN I signed at Phase 3.6 and the built site I approved at Phase 4. Judged from the three motion captures (motion-hero.png, motion-playground.png, motion-status.png), the implementation-status section of motion-plan.md (section 10), and the browser-verify summary relayed to me (hero LCP 140ms; both Playground signatures playing; home relay-settle + trigger-only teaser; status needle-settle + once count-up; gateway/contact success stamps; pricing/blog FLIP; reduced-motion instant everywhere; SSR/hydration clean).

### Verdict: SIGNED OFF.

The implemented motion is the thing I approved, built faithfully, and it is exactly what this site should be remembered for. It matches my committed feel on every axis I hold: procedural, exact, instrument-like, restrained, relay-switch / needle-settle, never decorative, never bouncy.

What the captures confirm:

- **The signature is the memorable thing, and it is honest.** motion-playground.png shows the getLogs Backfill Walker mid-proof as a real instrument resuming, not a replayed animation: a stamped `CAP HIT` (red, x glyph AND label), a `CHECKPOINT` at 18,997,999 stamped onto the last committed block (resumes there, not from genesis), the range bar visibly halved (one attempt green-check, one red-x, the checkpoint marker landed between them), committed coverage 2,000 blk / 8,459 logs, CU SPENT 156. This is the most load-bearing proof on the site and it reads as the exact honesty the brand sells. The Failover Simulator's three beats (pill flips to EJECTED, the active edge throws to the next healthy route, the ejected node probes back in) are implemented on the reducer's transition edges with the simultaneous eject+reroute lightly staggered, which is precisely the craft note 1 legibility I asked for: the relay's measured snap stays distinct, never one flash.
- **The Home teaser is the gesture, not the full instrument.** motion-hero.png shows the static failover band carrying its honest state (goldsky EJECTED red+glyph+label, drpc DEGRADED amber, selfhosted/alchemy HEALTHY green), the active edge routed to ROUTER with the canon rule stamped on the block (`BLOCK > LAT > COST`), and the in-voice caption "One node ejected, the band rerouted to the next healthy provider by block height. Drive it in the Playground." That is the trigger-only reduced reroute plus the onward path to where the reader drives the real thing. The display headline sits at full presence (LCP-safe, 140ms confirmed); the only motion on it is the small upward settle. Correct.
- **The operator surfaces settle like instruments.** motion-status.png shows the dark board at highest density on the 90D window (ochre rule on the active segment), composite uptime 99.94 / 99.96 / 99.93 (never 100, the honesty discipline held through the count-up which lands on the real figure), per-provider pills with glyph + label, p50/p99 sparklines that move (green healthy, amber on degraded dRPC, dotted/empty on ejected Goldsky Edge), and an honest incident timeline reweighting reads to Alchemy and Grove by highest-block-then-latency. The needle-settle is the reading-finding motion I specified, not a pulse.
- **The tool split and the a11y floor held in implementation.** GSAP for the real multi-cue timelines and the one trigger-only ScrollTrigger (no scrub, no pin, so the anti-scroll-jack stance is intact); Framer via the shared LazyMotion provider for the everyday layer and the two restrained success stamps. Reduced-motion users still reach every end state (the state machines hard-cut, pills keep glyph + label, logs keep the diagnostic line, readouts keep the number); nothing pulses, glows, floats, or drifts; SSR/hydration is clean. Transform / opacity / stroke-dashoffset only.

No drift toward the crypto category. This is the instrument as hero (principle 4), delivered. No change requested. One round, done.

### Non-blocking Phase 7 nit (do NOT block; later polish only)

1. **Confirm the needle-settle overshoot stayed subliminal on the dense operator surfaces at runtime.** Section 10 records the `--ease-needle` single overshoot is "held subliminal" on the Status board and Playground readouts (my craft note 2), and the static captures cannot show a tween mid-flight. During the Phase 8 in-browser perf verify, eyeball the Status composite-uptime count-up and a window-toggle settle to confirm the figures settle without a visible bounce; if any hint of overshoot reads on the operator surfaces, drop it to zero there (an instrument settles, it does not bounce). Minor, and already anticipated in the plan.
