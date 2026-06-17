# Shape Brief: Status console (`/status`)

**Status: CONFIRMED**
Command: `impeccable shape status` | Surface: `/status` (the public status console, DARK operator surface) | Register: brand | Phase 2
Confirmed by: shape-runner `shape-status`, mediated mode. Every discovery input below is derived from on-disk context (PRODUCT.md, DESIGN.md, BRIEF.md, `.portfolio-factory/client-decisions.md`); none was synthesized from a sparse prompt and none required a fresh Client ruling. Sources are cited inline so the audit trail is auditable. No delegation request was raised.

Discovery cadence note: impeccable's `shape` permits skipping the user round-trip when "PRODUCT.md, DESIGN.md, or an already-confirmed brief directly answers the needed design inputs" (reference/shape.md, Interview cadence). All five discovery dimensions (Purpose/Context, Content/Data, Design Direction, Scope, Constraints/Anti-goals) are fully answered by the confirmed design contract, so the runner answered them itself per the impeccable-runner mediated-mode rule. Image/probe gate: skipped, reason "no built-in image generation"; the surface is diagram-and-data-led and image generation is unavailable this run (client-decisions section 10).

---

## 1. Feature Summary

The public status console is the always-on operator dashboard for the Failband failover band: one screen that shows, per RPC provider, whether it is healthy, degraded, or ejected, and shows the band's honest composite uptime and live latency. It is the proof surface for the brand's central claim, that reliability comes from a diversified band that assumes every provider fails, made checkable instead of asserted (PRODUCT.md Design Principles 2 and 4; BRIEF.md Surfaces / Status). Its primary reader is Eli Brandt, the arbitrage and liquidation bot operator for whom "a missed block is a missed liquidation" and "a provider that quietly degrades is worse than one that fails loudly"; he is "the most demanding reader of the status console and the latency numbers" and takes the Reliability on Call retainer only if he trusts what he sees here (PRODUCT.md Users / Eli Brandt; client-decisions section 9). It must read like a tool an SRE keeps open on a second monitor, packed and tabular, not a marketing widget (BRIEF.md Must-have-features / Public status console). This is the highest information density on the site (client-decisions section 9).

## 2. Primary User Action

**Read the band's current health and trust it.** Eli opens `/status`, scans the per-provider status column, confirms the composite uptime is an honest 99.9x and never "100 percent", checks p50/p99 latency per provider, and when one provider has flipped to degraded he can see at a glance that the band already rerouted around it and read the incident entry that explains it. The single thing he must come away understanding: the band is handling a provider going bad right now, and the numbers are real. Secondary action: toggle the time window (24h / 7d / 90d) to check whether a degradation is a blip or a trend, and hover a sparkline to read the value at a point in time.

This is a glance-first, read-only console. There is no sign-in, no configuration, no write action on this surface; the only interactions are the time-window toggle and sparkline hover (see section 7).

## 3. Design Direction

**Color strategy: Full palette (operational-signal system), on the dark operator theme.** Not Restrained: the green / amber / red / info-slate signal set is the content here, four named semantic roles each doing real work, which is exactly impeccable's "Full palette: 3-4 named roles, each used deliberately; product data viz" case. The signals are strictly semantic and never decorative (DESIGN.md section 2, The Signal-Is-Status Rule). The brand ochre `#C0532B` appears only as the active state of the time-window toggle and any action link, held strictly apart from signal-amber by hue and context (DESIGN.md, The Two Ambers Rule).

**Theme: DARK operator surface, by function, not novelty.** This is one of only two genuinely dark surfaces on an otherwise light-brand site, and it is dark for the honest reason an always-on ops screen is better dark (client-decisions section 4; BRIEF.md Theme handling). There is NO user-facing light/dark toggle on this page or anywhere on the site (client-decisions section 4: "User-facing toggle: NONE"). Scene sentence (forces dark): *a bot operator glances at the band's health on a second monitor in a dim room at 3 a.m., one provider just flipped amber and he needs to see in under a second that the board already rerouted around it.* That scene is the literal mood the brand was built around (DESIGN.md section 1, "the inside of a network operations room at 3 a.m.").

**Dark operator palette (exact tokens, from the assignment and DESIGN.md section 2 / client-decisions section 3):**
- ground `#141B21` (the operator-surface background; never `#000000`)
- panel `#1C262D` (raised panels and cards on dark)
- grid `#2B3740` (gridlines and hairlines on dark, used at low alpha)
- text `#E7E2D6` (primary text, the warm paper color echoed back so light and dark surfaces feel like one product)
- muted `#9AA4A2` (secondary / metadata text on dark)
- signals on dark use the dark variants: green `#46C07E`, amber `#E0A33A`, red `#E8634F`, info-slate `#6FB0BB`. They sit at moderate chroma so they read as lit instrument indicators against the charcoal-blue, NOT as neon glow (DESIGN.md section 2, Dark Operator Palette; The No-Glow Rule).

**Type:** Archivo for all UI, labels, and the stamped caps microtype (section numbers, column heads, pill labels); JetBrains Mono for every datum (provider names, block heights, latency in ms, RPS, percentages, error strings, incident timestamps). No Source Serif 4 on this surface; there is no long-form reading prose here, this is a console (DESIGN.md section 3, The Two-Track Body and The Mono-Is-Data Rule).

**Named anchor references** (concrete objects, not adjectives): (1) a Grafana / Datadog single-pane SLO board stripped of all chrome, the tight tabular kind an SRE keeps open, but warm-charcoal and printed-feeling instead of pure-black neon; (2) the network-operations status wall described in the brand north star, a wall of green status pills where one just flipped red and the board quietly rerouted; (3) a hardware rack's front-panel status LEDs with stamped equipment labels beside each indicator, every light paired with an engraved word, never a bare color. Explicitly NOT: a crypto/web3 status page, a StatusPage.io marketing-styled uptime widget with a giant green "All Systems Operational" hero, or any neon-on-black HUD (BRIEF.md Reject-on-sight; DESIGN.md section 6 Don'ts).

No visual-direction probe was run (image generation unavailable); direction is fully specified in words above, drawn from DESIGN.md and the confirmed Client vision, per impeccable's documented fallback (references/impeccable-integration.md, the image / visual-direction gate).

## 4. Scope

- **Fidelity:** production-ready. This is a portfolio build surface, and the status console is one of the two highest-fidelity surfaces on the site (the instrument is the hero, PRODUCT.md Design Principle 4; client-decisions section 9).
- **Breadth:** one whole surface, the single `/status` route. The page IS the dashboard; no marketing chrome, no hero section intruding (client-decisions section 9). It carries the standard site nav (inverted to dark per DESIGN.md section 5 Navigation) and footer, nothing more.
- **Interactivity:** shipped-quality interactive component. Two interactions only: the 24h/7d/90d time-window toggle and sparkline hover (section 7). The data is realistic mock data behind the adapter (CLAUDE.md adapter architecture); the "liveness" is plausible restrained instrument motion, not a real backend.
- **Time intent:** polish until it ships; this surface earns the design budget.

Scope is task-scoped and does not persist beyond this brief.

## 5. Layout Strategy

A single dark operator board, full-bleed on the ground, built from a strict ruled grid (DESIGN.md section 4, Elevation: depth is hairline rules + the ground-to-panel tonal step, never shadow). Density is packed and tabular, tight 28 to 36px rows, mono columns aligned, no decorative whitespace (client-decisions section 5, operator + data density). Top to bottom:

1. **Console header strip.** A stamped page label (`STATUS` / `FAILBAND BAND, LIVE`), the band identity, a "last updated" mono timestamp that ticks, and the **time-window toggle** (24H / 7D / 90D) as a segmented stamped control on the right. This strip is the only place global state (the window) is set; it governs the composite uptime figures and the sparkline ranges below.

2. **Composite uptime row.** The band's composite uptime for the selected window, shown as three honest figures side by side (24h, 7d, 90d) so the reader sees all three at once with the active window emphasized, NOT a single giant hero metric (the hero-metric template is banned, impeccable Absolute bans; client-decisions Reject-on-sight bans the big-number row). Each figure is a mono percentage in the 99.9 to 99.97 range, never 100, with a small composite-availability sparkline beneath and a stamped `COMPOSITE UPTIME` label. Alongside: current band-wide RPS and current band-wide 429-rate as mono readouts, so the live pulse of the band sits at the top.

3. **Provider status table (the core, highest density).** One row per provider in the band, columns: provider name (mono), **status pill** (glyph + stamped label, never color alone), p50 latency (mono ms) with a small p50 sparkline, p99 latency (mono ms) with a small p99 sparkline, current RPS (mono), 429-rate (mono percentage), and uptime for the window (mono percentage). Rows are tight and ruled by 1px grid hairlines. A degraded provider's row visibly carries worse numbers (higher p99, elevated 429-rate, lower uptime) and an amber pill; an ejected provider's row shows the red pill, a dashed/struck latency cell where it is out of rotation, and 0 current RPS. The sort is honest and stable: healthy providers ranked by the canon rule (highest block height, then lowest latency, then lowest cost), with degraded and ejected providers surfaced where their state is obvious (client-decisions Routing rule canon).

4. **Incident timeline.** A reverse-chronological ruled list of honest incident entries (mono timestamps, stamped severity tag, a plain procedural one-or-two-line description). The currently-degraded provider has an OPEN incident at the top whose description matches its row exactly (same provider, same symptom, same reroute), so the table and the timeline are one consistent story (BRIEF.md Content requirements: "a degraded provider's latency and 429-rate visibly worsen in the incident timeline"). Below it, resolved incidents with honest durations.

A signal legend (the glyph + label key for HEALTHY / DEGRADED / EJECTED / PROBING) sits in the header or footer of the board so the grammar is self-documenting, the way a real ops console keys its colors.

Responsive: at wide (~1440px) the full table reads in one pane. At mid (~834px) the table keeps its columns but tightens; secondary columns (RPS, 429-rate) may fold under the primary cells per row. At narrow (~375px) each provider becomes a stacked tabular card (name + pill on the first line, then label/value pairs), the sparklines shrink but stay legible, and the time-window toggle stays a 44px-tall segmented control; no horizontal scroll, no clipped cells (client-decisions section 8 tap targets; impeccable responsive-design). Dense panels are checked cell by cell at 375px.

## 6. Key States

Every state below is required. "Populated" is the default; the degraded/incident state is the signature.

1. **Loading (skeleton).** On first paint before the adapter resolves: the board structure (header, rows, timeline) renders with muted `#9AA4A2`-on-`#1C262D` skeleton bars where mono values will land, pills show a neutral "loading" placeholder (a stamped `· · ·`), sparklines show a flat baseline. No layout shift when data arrives. The reader feels: the board is coming up, nothing is broken. Reduced-motion: skeleton does not shimmer, it is static (client-decisions section 8 reduced motion).

2. **Populated, all-healthy.** The realistic steady state: every provider pill is `HEALTHY` (green, filled-dot glyph + word), composite uptime reads honest 99.9x figures, latencies sit in-range (p50 40 to 220 ms, p99 300 to 1,200 ms), 429-rates are low (well under 1 percent), RPS in a believable small-fleet range, and the incident timeline shows only resolved past entries with no open incident. This state must still NOT claim 100 percent uptime; an all-healthy band still has a 99.9x composite because failure happened in the past window (DESIGN.md section 6 Do's: honest uptime; Reject-on-sight: no flat 100 percent). The reader feels: the band is calm and the numbers are trustworthy precisely because they are not perfect.

3. **Degraded / incident (the signature state, default for the seeded snapshot).** At least one provider is `DEGRADED` (amber, half/hollow warning-triangle glyph + word) and at least one is `EJECTED` (red, open-square/x glyph + word), with the band still serving traffic because it rerouted. This is the state the seeded mock data should show by default, because the whole brand premise is showing the failover working, not the happy path (PRODUCT.md Design Principle 1; client-decisions section 9). Internal consistency is mandatory and is the thing most likely to be done wrong:
   - the degraded provider's p99 latency is visibly elevated (toward the high end, e.g. ~900 to 1,200 ms) and its p50 is up too;
   - its 429-rate is visibly higher (a clear spike, e.g. several percent, versus sub-1 percent for healthy peers);
   - its windowed uptime is correspondingly lower;
   - its sparklines show the worsening trend, not a flat line;
   - the ejected provider shows 0 current RPS and an out-of-rotation latency cell;
   - the incident timeline has a matching OPEN entry naming that exact provider and symptom, with a reroute line in voice;
   - the composite uptime dips slightly in the active window relative to the all-healthy figure but stays in the 99.9 to 99.97 band (the band absorbed it).
   The reader (Eli) feels: a provider went bad, the board caught it and rerouted, and every number agrees with every other number.

4. **Empty.** The band has no providers configured (a fresh band, or all removed): the table region shows an in-voice empty state with acknowledge-value-action copy (see section 8), not a blank panel. Rare but specified; on the live site the band is always populated, so this is primarily a defensive/adapter state. The reader feels: nothing is broken, there is just nothing to watch yet, and here is how to add a provider.

5. **Error.** The status feed itself cannot be read (adapter throws): an in-voice diagnostic error panel replacing the board body, stating what happened, why, and what to do, with a retry affordance (see section 8). The console chrome (header, legend) stays so the page still reads as the status console. Critically the error copy must itself be honest and operational, the status page failing is an incident and should read like one. The reader feels: even the failure is told straight.

Reduced-motion variant applies across all states: sparkline tweening, value ticking, and any pill-flip animation become instantaneous; the information is identical, only the motion is removed (client-decisions section 6 and 8; DESIGN.md section 6 Do's).

## 7. Interaction Model

Two interactions only; this is a read-only console.

1. **Time-window toggle (24H / 7D / 90D).** A segmented stamped control in the header. Selecting a window updates: the emphasized composite-uptime figure, every provider's windowed uptime column, and the time span the sparklines cover (24h = fine-grained recent; 90d = coarse long trend). The active segment carries the brand ochre `#C0532B` underline/fill and a stamped active label; inactive segments are muted. Fully keyboard-operable (arrow keys move between segments, Enter/Space selects), visible 2px focus ring in the light dark-surface ring color `#E7E2D6` at 2px offset (client-decisions section 8 focus; DESIGN.md section 5). Changing the window animates values with a restrained needle-settle (instant under reduced-motion). The three composite figures (24h/7d/90d) remain all visible at once; the toggle changes which is emphasized and what the per-provider/sparkline detail reflects, so switching never hides information.

2. **Sparkline hover (and focus).** Hovering (or keyboard-focusing) a per-provider p50/p99 sparkline reveals a small mono tooltip with the value and timestamp at that point (e.g. `p99 1,040 ms @ 02:14`). The tooltip is a stamped panel, dark `#1C262D` with a 1px grid border, no glow. On touch, a tap reveals the readout for the nearest point. The crosshair and tooltip respect reduced-motion (appear instantly, no easing). Tap/hit targets stay >=44px even though the sparkline row is visually tight (client-decisions section 8 tap targets).

Ambient liveness (not a user interaction, but part of the model): values tick and needles settle with restrained instrument motion on a plausible interval, and a "last updated" timestamp advances, so the board reads as live, never frozen (Reject-on-sight: sparklines that do not move, a 429-rate that never changes during an incident). Nothing pulses or glows (DESIGN.md The No-Glow Rule). This is modeled/deterministic motion over mock data, not a real socket. Under reduced-motion the board still updates its values, just without tweening.

No click-through, no drill-down pages, no modal: a status console is a glance surface and adding navigation would betray the "page IS the dashboard" rule. (The modal-as-first-thought ban applies; there is no moment here that earns a modal.)

## 8. Content Requirements

All data is mono and real-looking; all numbers obey the canon and are internally consistent (client-decisions, Status console numbers canon + Provider economics canon). The build runner seeds `lib/data/mock/data.ts` with the dataset below; treat these as the source of truth so the table and the incident timeline agree.

**Provider set (canon, fixed):** Alchemy, dRPC, Grove (Pocket Network), Goldsky Edge, QuickNode, Chainstack, and a self-hosted node (Hetzner or Contabo) (BRIEF.md Content requirements). Use 6 to 7 of these as the band. Provider names render in mono.

**Per-provider data model (every field required per provider):**
- `id` / `name` (mono display name, e.g. `dRPC`, `grove`, `self-hosted-hetzner`)
- `status`: one of `healthy` | `degraded` | `ejected` (drives pill glyph + label + signal color)
- `blockHeight`: current reported block height, mono, in the ~18.9M to ~21M Ethereum-mainnet range (client-decisions getLogs canon); used to justify the routing sort (highest block first)
- `p50Ms`: current p50 latency, 40 to 220 ms healthy; elevated for degraded
- `p99Ms`: current p99 latency, 300 to 1,200 ms healthy; toward 900 to 1,200 for degraded
- `p50Series` / `p99Series`: time-series arrays per window (24h/7d/90d) for the sparklines; degraded providers show a worsening trend, healthy ones sit roughly flat-in-range; arrays must actually vary (no flat fake line)
- `rpsCurrent`: requests per second now, believable small-fleet range; 0 for an ejected provider
- `errorRate429`: current 429-rate as a fraction/percentage, sub-1 percent healthy, a visible spike (e.g. 3 to 8 percent) for the degraded provider
- `uptime`: `{ '24h': number, '7d': number, '90d': number }` per provider, each in 99.x range (a degraded/recently-ejected provider's figures sit lower than healthy peers' but are still honest)
- `costPerReqCU` or `flatPerM`: the provider's economics (dRPC 20 CU/req flat $6/M; Grove $1/M promo to $5/M; Goldsky Edge $5/M; etc.), used only to justify the routing tiebreak and optionally shown as a column; from the Provider economics canon
- optional `note`: short mono operational note (e.g. `probing back in`) for the info/probing state

**Band-composite model:**
- `composite.uptime`: `{ '24h', '7d', '90d' }`, each 99.9 to 99.97, NEVER 100 (the hard rule)
- `composite.rps`: current band-wide RPS
- `composite.errorRate429`: current band-wide 429-rate
- `composite.availabilitySeries`: per-window series for the composite sparkline
- `lastUpdated`: ISO timestamp that advances

**Incident model (each entry):**
- `id`, `startedAt` (mono timestamp), `resolvedAt` (mono timestamp or null for an open incident), `severity` (stamped tag, e.g. `DEGRADED` / `EJECTED` / `RESOLVED`), `provider` (which provider, mono), `summary` (plain procedural one-to-two lines, in voice).
- The OPEN incident at the top must name the same provider that the table shows as degraded/ejected and describe the same symptom and the reroute, so the two surfaces are one story.

**Seeded snapshot (default = the degraded/incident signature state), an internally-consistent example the runner should follow or match closely:**
- Healthy: Alchemy, Grove, QuickNode, Chainstack, self-hosted node, pills `HEALTHY`, p50 ~45 to 150 ms, p99 ~320 to 720 ms, 429-rate < 0.5 percent, uptime 99.9x.
- Degraded: dRPC, pill `DEGRADED`, p50 elevated (~180 to 220 ms), p99 ~980 to 1,180 ms, 429-rate spiked to ~5 to 7 percent, windowed uptime lower (e.g. 24h ~99.2), sparklines trending worse. Its OPEN incident reads in voice, for example: *"dRPC returning sustained 429s since 02:06. 429-rate up to 6.1 percent, p99 over 1,000 ms. Band reweighted reads to Alchemy and Grove by highest-block-then-latency; dRPC held in rotation at reduced weight while it recovers."*
- Ejected: Goldsky Edge, pill `EJECTED`, 0 current RPS, latency cell struck/out-of-rotation, with an incident entry: *"Goldsky Edge ejected at 01:52 after 3 consecutive timeouts. Circuit breaker open. Rerouted to next healthy by block height. Probing back in every 30 s."* (matches the brand's canonical microcopy, PRODUCT.md Brand Personality; BRIEF.md in-voice microcopy).
- Composite uptime: 24h ~99.94, 7d ~99.96, 90d ~99.93 (dips slightly in 24h because of the live incident, still never 100).
- Resolved incidents below: 2 to 4 honest past entries with real durations (e.g. *"QuickNode degraded 14:20 to 14:51 on 2026-06-09, elevated p99; recovered, probed back in"*).

**Microcopy (in voice, procedural and exact, no em dashes):**
- Signal legend labels: `HEALTHY`, `DEGRADED`, `EJECTED`, `PROBING` (stamped caps).
- Column heads (stamped caps): `PROVIDER`, `STATUS`, `P50`, `P99`, `RPS`, `429-RATE`, `UPTIME`.
- Header: a stamped `STATUS` eyebrow and a plain line like `Failband band, live`. The "last updated" reads e.g. `updated 4s ago`.
- **Empty state** (acknowledge / value / action): acknowledge "No providers in this band yet." value "The status console watches every provider in a band for health, latency, and 429-rate, and shows the composite uptime." action a link "Define a band in the docs" to `/docs/quickstart`. In voice, calm, never "Oops" or "Nothing here!".
- **Error state** (what / why / fix): what "The status feed is unavailable." why "The console could not read the band's health snapshot." fix "Retry, or check the Gateway status." with a `Retry` control. Read it like an honest incident, not a generic error toast.
- Never the word "100 percent" anywhere; never a decorative pill; never a non-mono datum (DESIGN.md section 6 Don'ts; Reject-on-sight).

Dynamic content + realistic ranges are all specified above; the runner wires every datum through `getAdapter()` (CLAUDE.md adapter architecture) and never accesses data directly from the component.

## 9. Recommended References

For the craft runner building this surface, load (in priority order):
1. **spatial-design.md** (always) — the packed tabular grid, the ruled-hairline structure, the dense operator layout, responsive table-to-card at 375px. This is a layout-heavy surface.
2. **typography.md** (always) — the Archivo-UI / stamped-caps-label / JetBrains-Mono-for-data hierarchy; mono-is-data discipline.
3. **color-and-contrast.md** — the dark operator palette and, critically, the per-state signal contrast check on the charcoal-blue ground (the "degraded amber" is the riskiest and must clear AA), plus the never-color-alone glyph+label commitment. High priority for this surface.
4. **interaction-design.md** — the time-window segmented toggle and the sparkline hover/focus tooltip, keyboard operation, focus order.
5. **motion-design.md** — the restrained instrument motion (value tick, needle-settle), the reduced-motion instant fallbacks, the No-Glow rule; note Phase 4.5's motion-designer adds the full motion layer, craft does a light pass.
6. **responsive-design.md** — the table-to-stacked-card transform at narrow, 44px tap targets in dense rows, no horizontal scroll.

(Secondary, if touching copy: ux-writing.md for the empty/error diagnostic microcopy.)

## 10. Open Questions

None blocking. All design inputs are resolved from the confirmed design contract. Minor items the build runner resolves during craft, all already constrained by canon so none needs a Client ruling:

- Exact provider-to-state assignment in the seeded snapshot (which specific provider is degraded vs ejected) is a build detail; the brief's seeded snapshot above is the recommended, internally-consistent default (dRPC degraded, Goldsky Edge ejected). The runner may pick a different provider for each role as long as every dependent number and the incident timeline stay consistent.
- Exact sparkline point density per window (how many samples for 24h vs 90d) is a craft/legibility call; the only hard requirement is the series actually vary and the degraded trend is visibly worse.
- Whether the cost/economics column is shown in the main table or only used internally for the routing sort is a density call for the runner; if shown it must use the canon economics and stay mono.
- Whether the signal legend sits in the header or a footer strip is a layout call; it must be present somewhere on the board.

No delegation request raised. Brief is CONFIRMED.
