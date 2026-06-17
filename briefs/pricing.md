# Shape Brief: Pricing (`/pricing`)

**Status: CONFIRMED**
Command: `impeccable shape pricing` · Surface: `/pricing` · Phase 2 · Register: brand · Theme: LIGHT (warm-paper brand)

Discovery note: every shape dimension was resolved from on-disk context (PRODUCT.md, DESIGN.md, `.portfolio-factory/client-decisions.md`, the Surfaces / Must-have-features / Content-requirements sections of BRIEF.md). Sources are quoted inline so the audit trail is clear. No Client round-trip was required; no delegation request. The honest economics model (formula, per-CU anchor, crossovers, result states) was derived and numerically verified against the canon figures before writing this brief.

Preflight at run time: `context=pass product=pass command_reference=pass shape=this-is-the-shape-run image_gate=skipped:no-built-in-image-generation mutation=open`.

---

## 1. Feature Summary

The pricing surface turns Failband's OSS funnel into paid engagements, and it does it by being honest where the category hides the number. It presents the three productized consulting tiers as scoped, plainspoken cards, states the hosted Gateway at a flat `$5 / 1M requests`, lays out a real provider cost-comparison table with checkable economics, and gives the reader an interactive spend calculator that estimates pay-as-you-go vs flat-rate vs self-hosted spend and shows the crossover where the Self-Hosted Node and Cost Audit pays for itself. It serves Dana (Hardening), Sang-woo (Cost Audit, the calculator's primary user, "a CU audit so his CFO stops asking why the provider bill doubled"), and Eli (Reliability on Call). Per client-decisions §9: "honesty is the whole point... no fake precision, no 'contact us' hiding a number, no anchored-high decoy tier."

## 2. Primary User Action

**Understand which adoption path is genuinely cheapest for the reader's own workload, then start the matching engagement.** Concretely: read the honest economics, run the spend calculator on their approximate monthly requests and getLogs share, see whether flat-rate (Gateway) or self-hosting (the Audit) wins for them, and click the ochre primary CTA on that path ("Start an engagement" to `/contact` with the tier preselected, or "Get the Gateway" to `/gateway`). Success (BRIEF success criteria): "an indexer team lead (Sang-woo)... reads the cost calculator... and books the Cost Audit." The calculator exists to make the buy honest, not to upsell.

Secondary actions: scan a tier card to self-qualify; read the comparison table to sanity-check a current provider bill; copy nothing here (this is a decision surface, not a code surface).

## 3. Design Direction

Inherits DESIGN.md wholesale. No per-surface override of palette, type, radius, or motion.

- **Color strategy: Committed.** The warm paper ground (`paper-0` `#F4F1EA`) plus deep ink-blue (`ink` `#1B2A33`) carry the surface; the single warm **ochre** (`brick` `#C0532B`, hover `brick-pressed` `#A5441F`) carries brand and every primary CTA on the recommended path; the green/amber/red/info-slate signal palette appears **only** where it is genuinely semantic (the comparison table's "billing model" semantics and the calculator's win/lose verdicts read as operational status, never decoration). This is Committed, not Restrained: the paper is doing real work and the signal system is load-bearing data-viz, but it is not Drenched and there is no second brand hue. Per the Two-Ambers Rule, brand-ochre is for action only and never collides with signal-amber.
- **Theme scene sentence (forces LIGHT):** "An indexer team lead sits at a desk in afternoon office light with the last provider invoice open beside the laptop, comparing what he is paying now against three honest columns and a calculator, deciding in daylight whether to switch, not squinting at a dark dashboard." Daylight, a printed-handbook reading surface, an invoice on the desk: this is the warm light brand, not an operator console. Dark appears nowhere on this page (per client-decisions §4, dark is reserved for `/status` and the Gateway dashboard preview only).
- **Named anchor references:** (1) an **airline/telco fare-and-tariff sheet** in a printed operations manual, the kind with ruled rate columns and a footnoted "rates effective as of" line; (2) a **Consumer Reports comparison grid**, where the honest broadsheet table is the hero and nobody is being upsold; (3) an **engineering spec sheet's cost table**, monospace figures aligned in tight tabular rows. None of these is a SaaS pricing page, which is the category reflex this surface must dodge.
- **Anti-references binding here:** no 3-tier-SaaS-ladder with a glowing "most popular" badge; no anchored-high decoy tier; no dark-pattern urgency (no countdown, no "X seats left," no fake scarcity); no fake precision (no `$94,217.38` outputs); no neon, no glassmorphism, no gradient-mesh; no em dashes. (client-decisions §9 + Reject-on-sight.)

## 4. Scope

- **Fidelity:** production-ready. This is a real conversion surface that ships.
- **Breadth:** the whole `/pricing` surface, one page: intro band, three tier cards, Gateway statement, comparison table, spend calculator, a closing CTA band.
- **Interactivity:** shipped-quality. The spend calculator is a real, interactive, client-side component (deterministic arithmetic, honest ranges, live result), not a static mock. Tier cards and the table are static content with interactive CTAs. The calculator is the interactive centerpiece.
- **Time intent:** polish until it ships. (Scope answers are task-scoped; they do not persist to PRODUCT.md / DESIGN.md.)

## 5. Layout Strategy

A field-manual tariff sheet read top to bottom, structural-but-breathing in the pitch zones and packed-and-tabular where the numbers live (the deliberate two-track density from client-decisions §5).

Vertical flow, single measured column with full-bleed ruled section dividers and numbered section eyebrows (stamped-caps `label` style):

1. **Intro band (breathing).** A plain operational headline naming the honest promise (price is on the page, not behind "contact us"), one short subhead, and one stamped "rates effective as of" honesty line. No hero-metric template. Generous vertical rhythm.
2. **Three tier cards (breathing, asymmetric-but-equal, NOT a SaaS ladder).** Three scoped cards in a responsive row (3-up wide, stacked narrow). Each card is **short and scannable**: tier name, the price (mono, as a range), a one-line "who it is for," a tight 3 to 5 item "what is in scope" checklist (each item a stamped check glyph), the single-line **deliverable**, and one CTA. Cards are equal weight: no card is enlarged, badged "most popular," or visually promoted over the others; honesty forbids the decoy. Any longer rationale lives **outside** the cards in a short ruled prose note, never stuffed into a card.
3. **Gateway statement (breathing, distinct from the tier cards).** A single wide ruled block, not a fourth tier card, stating the hosted Gateway at `$5 / 1M requests` flatly in mono, one line on what it is, and a secondary path to `/gateway`. Visually separated so it does not read as a fourth consulting tier.
4. **Provider cost-comparison table (PACKED, tabular, the honest broadsheet).** A real `<table>`, full reading width, tight rows (28 to 36px), mono figure columns right-aligned, hairline rules, stamped-caps column heads. **This is a table, explicitly not a card grid** (assignment: "Tables are NOT cards"). The Failband Gateway row is marked as the reference row (a quiet ochre rule or a stamped "FAILBAND" tag), never a glowing highlight. A footnoted honesty line states the as-of dates and that rates change.
5. **Spend calculator (PACKED instrument inside the light page, the interactive centerpiece).** Two inputs on the left/top, three estimated spend ranges plus a verdict on the right/bottom, an inline assumptions disclosure, and a plain-language crossover sentence. Reads like a calculator on a spec sheet (stamped input labels, mono readouts), light surface (NOT the dark operator panel; that grammar is reserved for `/status` and Playground). Densely aligned but legible.
6. **Closing CTA band (breathing).** One ochre primary CTA ("Start an engagement" to `/contact`) and one secondary ("Read the docs" or "See the live status"), restating the honest framing in one line. No urgency.

Emphasis order: the comparison table and the calculator get the design budget (they are the honest proof); the tier cards self-qualify the reader; the CTAs carry the ochre. Spacing varies by zone (wide gutters in pitch bands, tight rows in data) for rhythm, never uniform padding.

## 6. Key States

The interactive surface is the spend calculator. Every state below is required and must be built. Tier cards, the Gateway statement, and the table are static content (their only states are the CTA hover/focus/active states from DESIGN.md buttons and links).

**A. Default / calculator empty (initial load).** Inputs are empty with stamped placeholder hints and a sensible implied example shown as ghost text (e.g. requests placeholder "approx. millions / month", getLogs share placeholder "% of requests"). The result area shows a calm informational prompt (Info-Slate, with the ring glyph + `ENTER YOUR NUMBERS` label, never an error red): a one-line "Enter your approximate monthly requests and your getLogs share to estimate spend." The assumptions disclosure is visible (collapsed is fine) so the model is honest from the first frame. No numbers are invented before the user types. What the user feels: invited, not pressured; the tool is honest before they touch it.

**B. Calculator typing / in-progress (partial or out-of-range input).** As the user enters values, the result updates live (debounced) or on a tidy "Estimate" action; while one field is still empty or zero, the result area stays in the informational prompt for the missing field with a diagnostic in-voice hint ("Add your getLogs share to finish the estimate"). Out-of-range or non-numeric input shows the DESIGN.md input **error** treatment (1px Signal-Red border + a diagnostic in-voice message below, e.g. "Requests should be a number in millions per month. Try 20 for 20M."), never a bare "invalid input." What the user feels: guided; the tool tells them exactly what to fix.

**C. Result, flat-rate wins (a named result state).** Typical mid getLogs share and mid volume (verified examples: 20M req at 20 to 50% getLogs; the metered CU bill loses purely because getLogs burns 75 CU vs 5 for cheap reads). The three estimated ranges render in mono (pay-as-you-go, flat-rate, self-hosted), the **flat-rate / Gateway** figure is marked the cheapest with a **green `HEALTHY`-style "CHEAPEST" stamp + check glyph** (signal-green, semantic: this option is the healthy choice), and a plain-language verdict reads like: "At about this volume and getLogs share, a flat `$5 / 1M` endpoint like the Failband Gateway is the cheapest path. Pay-as-you-go costs more here because `eth_getLogs` bills ~75 CU against ~5 for a cheap read." The recommended CTA is **Get the Gateway** (ochre, to `/gateway`). What the user feels: the honest answer for their workload, with the arithmetic shown.

**D. Result, self-host wins (a named result state).** High volume past the amortization crossover (verified: ~100M+ req/mo; ~90 to 100M is the crossover band at `$5/M` once a ~$150/mo node plus the Audit amortized are counted). The **self-hosted** figure is marked cheapest with the green "CHEAPEST" stamp, and the verdict reads: "Past roughly 90 to 100M requests a month, a dedicated node plus the Cost Audit is the cheapest path; that is where the Audit pays for itself. We benchmark your real bill before you commit." The recommended CTA is **Start the Cost Audit** (ochre, to `/contact?tier=audit`). The crossover is stated as an approximate band, never a false-precise figure. What the user feels: a real, non-obvious answer that justifies the paid Audit honestly.

**E. Result, honest low-end fallback (pay-as-you-go is genuinely cheapest).** Small, low-getLogs workloads (verified: 5M req at 5% getLogs, where metered CU is genuinely cheaper than flat $5/M). The tool **says so** rather than overselling: pay-as-you-go is marked cheapest, and the verdict reads: "At this size and getLogs share, staying on metered pay-as-you-go is fine; you have not hit the point where flat-rate or a node saves money. Come back when getLogs climbs past ~15 to 20% or volume grows." No CTA is pushed (or a muted "When you grow, here is the math" link). This state is the honesty proof: the calculator refuses to lie to a tiny user. (client-decisions §9: "no fake precision".)

**F. Reduced-motion.** Per a11y commitments: any value tween / count-up on the result figures is disabled under `prefers-reduced-motion: reduce`; figures snap to final values; the tool stays fully usable. (Built in Phase 4.5; the craft pass keeps motion light.)

(No loading or network-error state: the calculator is pure client-side arithmetic with no fetch. The page's static content is server-rendered through the adapter; if a future data source backs the comparison rows or tier prices, a standard skeleton/empty/error applies, but the canonical seed always resolves, so the populated state is the norm.)

## 7. Interaction Model

**Tier cards & Gateway statement & comparison table (static + CTA interactions).**
- Hover/focus on a CTA: DESIGN.md button states (primary steps ochre to `brick-pressed`, 140ms ease-out, 2px ochre focus ring at 2px offset; secondary is the 1px-ink-border quiet companion). Link hover shows the 1px ruled underline, no pill, no fill.
- Tier card CTAs deep-link to `/contact` with the tier preselected (e.g. `/contact?tier=hardening|audit|retainer`) so the intake arrives qualified (BRIEF: "so a Hardening or Audit lead arrives qualified"). Gateway CTA -> `/gateway`.
- The comparison table is read-only; the Failband Gateway reference row is quietly marked (stamped tag / a single ochre rule), never an interactive highlight or a glow.

**Spend calculator (the interactive flow).**
- **Inputs:** two controls. (1) Monthly requests, a numeric input in **millions** (stamped label `MONTHLY REQUESTS (M)`, mono value), optionally paired with a coarse slider/stepper for quick exploration; (2) getLogs share, a numeric/percent input or slider 0 to 100% (stamped label `GETLOGS SHARE`). Both are keyboard-operable, 44px hit targets, DESIGN.md input styling (2px radius, paper-0, ink-tinted border, ochre focus).
- **On input** (debounced ~150ms, or on an explicit "Estimate" press; pick the calmer of the two during craft): recompute and render the three ranges + verdict + crossover sentence. Entry-to-result is immediate and local; no submit, no navigation, no spinner.
- **Feedback:** the cheapest of the three options gets the green semantic "CHEAPEST" stamp (glyph + label, never color alone); the verdict sentence names *why* (the getLogs CU driver or the volume crossover) in plain operational voice; the crossover thresholds are stated as approximate bands. An always-available **"How this is calculated"** disclosure expands the assumptions (the CU model, the per-million-CU anchor, the node + audit amortization) so nothing is a black box.
- **Honesty interaction guard:** the result figures are **ranges** (low to high), shown in mono, never a single decimal-precise number; the verdict can resolve to "pay-as-you-go is fine" (state E). No state ever pushes a tier the math does not support.

**The data model (specified for craft):**

*Tiers* (array of 3; canon prices fixed, from client-decisions §"Three service tiers" + assignment):
| field | Hardening | Self-Hosted Node and Cost Audit | Reliability on Call |
|---|---|---|---|
| `id` | `hardening` | `audit` | `retainer` |
| `name` | RPC Resilience Hardening | Self-Hosted Node and Cost Audit | Reliability on Call |
| `price` | `$1,500 to $3,500` (fixed-scope, one-time) | `$2,500 to $5,000` (one-time) | `$500 to $1,500 / month` (retainer) |
| `forWho` | a solo dev or team running on one provider, firefighting 429s | an indexer/analytics team whose provider bill has jumped and may have crossed the self-host line | a solo dev, indexer, or bot operator who wants an engineer who already knows their band |
| `inScope` (3 to 5 short items) | multi-provider failover deployed; health checks; retry + back-off for ethers/viem/web3.py; adaptive `getLogs` chunking with resumable backfills | Hetzner or Contabo dedicated node provisioned; quota + CU-spend audit; current bill benchmarked vs flat-rate; ROI crossover identified | an on-call engineer who knows your band; help when a provider changes limits or shuts down; priority response |
| `deliverable` (one line) | a tested failover band in your existing backend, not a box that boots | a provisioned node plus a written cost benchmark with a clear crossover, ROI once spend crosses ~$80 to $150/mo | continuity: someone who already knows your setup at 3 a.m. |
| `cta` | Start an engagement -> `/contact?tier=hardening` | Start the Cost Audit -> `/contact?tier=audit` | Start the retainer -> `/contact?tier=retainer` |

*Gateway* (single object): `name` Failband Gateway; `price` `$5 / 1M requests` (flat, mono); `note` "the whole band behind one URL: failover, health checks, key rotation, caching, adaptive getLogs"; `cta` Get the Gateway -> `/gateway`.

*Comparison rows* (array; columns specified in §8; canon from client-decisions §"Provider economics canon" + BRIEF Content requirements). Rows: **dRPC** `$6 / 1M` flat (flat 20 CU/req, as of 2025-06-02); **Grove (Pocket Network)** `$1 / 1M` promo reverting to `$5 / 1M` in 2026; **Goldsky Edge** `$5 / 1M` flat (managed eRPC); **Failband Gateway** `$5 / 1M` flat (reference row); plus the non-per-M economics rows: **node-setup gig** `$75 to $300` one-time; **dedicated node** `$50 to $300 / month`; **production RPC API** `$50 to $500 / month`. (Alchemy/QuickNode/Chainstack are named as part of the provider set in prose; the table's per-M rows are the four with published flat figures plus the three infra-cost rows.)

*Calculator inputs/formula* (verified honest model):
- Inputs: `R` = monthly requests in millions; `g` = getLogs share in 0..1.
- Derived effective CU/request: `cu_per_req = 5 + 70*g` (getLogs ~75 CU, cheap reads ~5 CU; canon CU facts).
- Pay-as-you-go monthly = `R * cu_per_req * P_cu`, where `P_cu` is a per-million-CU rate **band** anchored to dRPC's own economics (`$6 / 1M req` at flat 20 CU/req implies ~`$0.30 / 1M CU`; band ~`$0.25 to $0.40`). Output as a low-to-high range.
- Flat-rate monthly = `R * rate_per_M`, with the Failband Gateway `$5/M` as the anchor and the band spanning the table's flat figures (`$5 to $6 / M`). Flat in `g` (the whole point: getLogs costs the same as a cheap read).
- Self-hosted monthly = `node_mo + audit_amortized`, `node_mo` ~`$50 to $300` (band, ~$150 mid), `audit_amortized` = Audit `$2,500 to $5,000` spread over ~12 months, plus the one-time node-setup noted separately. Flat in both `R` and `g`.
- Crossover A (flat beats pay-as-you-go): `R` cancels, so it is a pure getLogs-share threshold, ~15 to 20% (verified: g ~0.167 at the $0.30 anchor). Plain-language: "past roughly 15 to 20% getLogs, a flat `$5/M` endpoint is cheaper per request."
- Crossover B (self-host + Audit beats flat): volume threshold ~90 to 100M req/mo (verified: `R*5 > ~$462/mo` effective). Plain-language: "past roughly 90 to 100M requests a month, a node plus the Audit is cheapest; that is where the Audit pays for itself."
- Verdict picks the minimum of the three (using midpoints for the comparison, displaying ranges), and resolves to one of states C / D / E.

## 8. Content Requirements

All copy in-voice (operational, plainspoken, honest about failure, no hype, no urgency, no em dashes). Mono is reserved for provider names, prices/rates, CU numbers, and method names; never the body voice.

- **Intro band:** an operational headline that names the honest promise, e.g. "The price is on this page. So is the math." Subhead: one line, e.g. "Three scoped services, the Gateway at a flat rate, and an honest comparison so you can see when self-hosting or a flat endpoint beats your current bill." One stamped honesty line: "Rates and provider figures effective as of June 2026; providers change pricing, so check the source before you commit."
- **Tier cards:** content per the data-model table in §7. Each in-scope item is a short scannable phrase (not a sentence of prose), prefixed with a stamped check glyph. The deliverable line is the differentiator and must be present on every card (Hardening's "a tested failover band, not a box that boots" is the canonical example from BRIEF). Prices shown as the fixed canon ranges in mono.
- **Gateway statement:** "Failband Gateway. `$5` per `1M requests`, flat. Point your client at one URL and get the whole band: failover, health checks, key rotation, caching, adaptive `getLogs`." CTA "Get the Gateway."
- **Comparison table columns (fixed):** **Provider/Option** | **Billing model** (flat per-M / metered CU / one-time / monthly) | **Rate** (mono, the canon figure as a range or flat value) | **CU basis / notes** (e.g. dRPC "flat 20 CU/req"; Grove "promo, reverts $5/M in 2026"; node "you operate it") | **As-of** (the date / "promo through 2026"). The Failband Gateway row carries a quiet stamped "FAILBAND" tag, not a highlight. Column heads in stamped caps. Mono figures right-aligned. A footnote restates the as-of honesty line and the source (provider docs / published pricing).
- **Calculator labels & microcopy:**
  - Input labels (stamped caps): `MONTHLY REQUESTS (M)`, `GETLOGS SHARE (%)`.
  - Empty-state prompt (Info-Slate, ring glyph): "Enter your approximate monthly requests and your getLogs share to estimate spend."
  - Partial hint: "Add your getLogs share to finish the estimate."
  - Input error (Signal-Red, diagnostic): "Requests should be a number in millions per month. Try 20 for 20M." / "getLogs share is a percentage from 0 to 100."
  - Result figure labels (mono values): `PAY-AS-YOU-GO`, `FLAT-RATE ($5/M, GATEWAY)`, `SELF-HOSTED (NODE + AUDIT)`, each as a low-to-high monthly range.
  - "CHEAPEST" stamp (green, check glyph + label) on the winning row.
  - Verdict sentences: the flat-rate-wins, self-host-wins, and pay-as-you-go-fine sentences from §6 states C/D/E (each names the *reason*, the getLogs CU driver or the volume crossover).
  - Assumptions disclosure ("How this is calculated"): "We model `eth_getLogs` at ~75 CU and a typical cheap read at ~5 CU (the canon contrast `dRPC` bills a flat 20 CU/req). Pay-as-you-go uses ~`$0.30 per 1M CU` (from dRPC's `$6/M` at 20 CU/req), shown as a range. Self-hosted is a `$50 to $300/mo` node plus the `$2,500 to $5,000` Audit spread over a year. These are honest estimates, not a quote; we benchmark your real bill in the Audit."
- **Closing CTA band:** one line restating the honest framing, e.g. "No decoy tier, no 'contact us' wall, no countdown. When you are ready, we benchmark your real numbers first." Primary CTA "Start an engagement" -> `/contact`; secondary "See the live status" -> `/status` or "Read the docs" -> `/docs`.
- **Dynamic content / ranges:** calculator outputs are computed live from `R` and `g` and rendered as ranges; realistic input ranges are `R` ~1 to 1000 (M) and `g` ~0 to 100%. All static figures are the fixed canon values; none are invented and none use fake precision.

## 9. Recommended References

For the `craft pricing` runner to load (always the first two, then the rest per this brief):

- **`spatial-design.md`** (required): the two-track density (breathing pitch bands vs packed tabular table/calculator), the ruled-section rhythm, varied spacing, avoiding the card-grid reflex.
- **`typography.md`** (required): the stamped-caps `label` microtype, the mono-is-data discipline for prices/CU/provider names, the Archivo UI body, hierarchy contrast.
- **`interaction-design.md`**: the calculator is the form-heavy interactive centerpiece (inputs, live result, validation, disclosure); this governs the input states, feedback, and flow.
- **`ux-writing.md`**: every verdict, hint, error, and the assumptions disclosure must be in-voice diagnostic copy; honesty framing (no urgency, no fake precision) is a copy discipline.
- **`color-and-contrast.md`**: the green/amber/red/info-slate signals are semantic here (the "CHEAPEST" verdict, the empty/partial/error states); each must pass AA and carry a glyph + label, never color alone; the ochre CTA contrast.
- **`responsive-design.md`**: the comparison table must reflow honestly at 375px (horizontal scroll with a sticky first column, or a stacked label/value layout, never a broken grid), and the calculator stacks inputs-over-results; tier cards 3-up -> stacked.
- **`motion-design.md`** (light pass only here; Phase 4.5 owns the real layer): any result-figure settle is a restrained instrument tick, `transform`/`opacity` only, reduced-motion snaps to final.

## 10. Open Questions

Resolved during build by the `craft` runner; none block confirmation:

1. **Calculator update trigger:** live-debounced vs an explicit "Estimate" press. Lean live-debounced (~150ms) for the instrument feel, but the calmer option wins if live updates feel jittery; either satisfies the brief.
2. **Requests input affordance:** a bare numeric field, or a numeric field plus a coarse slider/stepper for quick exploration. Lean numeric + optional coarse slider; keep it keyboard-first and 44px targets regardless.
3. **Comparison-table mobile pattern:** sticky-first-column horizontal scroll vs stacked label/value cards-of-rows (still a table semantically, not content cards). Decide at 375px in the browser; honesty and no-broken-grid is the only hard constraint.
4. **getLogs-share input unit:** percent field vs 0 to 100 slider vs both. Any is fine; label it `GETLOGS SHARE (%)` and validate 0 to 100.
5. **Per-CU anchor presentation:** whether to surface the `~$0.30 / 1M CU` derivation inline in the assumptions disclosure (recommended, for full honesty) or footnote it. Lean inline.

None of these are taste calls the Client must arbitrate; all are within the confirmed direction (honest, light, ochre CTA, tables-not-cards, no urgency).

---

**CONFIRMED.** This brief is the confirmed shape contract for `/pricing`. Discovery was satisfied from on-disk context (PRODUCT.md, DESIGN.md, client-decisions.md, BRIEF.md), sources quoted throughout; the honest economics model was numerically verified before writing; no Client round-trip was needed and no delegation request is outstanding.
