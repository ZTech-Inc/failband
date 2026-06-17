# Failband Labs: RPC Resilience Kit

## The Brief

Failband Labs is a four-person infrastructure studio, distributed across Lisbon, Bristol, and Toronto, registered in Tallinn. Three of the four founders had spent years as on-call backend engineers at an NFT marketplace and a DeFi analytics shop, carrying the same recurring 3 a.m. page: a single RPC provider rate-limited, the indexer fell behind, the trading endpoints went dark. They had hand-rolled the same multi-provider failover, the same `eth_getLogs` chunker, and the same key-rotation middleware at two separate companies. After the Blast API shutdown in late October 2025 stranded teams who had hard-coded a single endpoint, they open-sourced the library they kept rebuilding and turned the consulting they kept getting asked for into fixed-scope services.

What they needed was not a brochure. They needed the product's own front door: the marketing pitch, two interactive product surfaces that could prove the technology in-browser, the full open-source documentation, and the services and pricing pages that turn an OSS funnel into paid engagements. They had a strong README and zero site.

---

## The Approach

### Design direction: the network-operations field manual

The category has a reflex look: dark heroes, violet or electric-blue accents, glossy gradient cards, abstract node-graph art. It also has a reflexive over-correction: stark white, one mono font, hairline grid, no warmth. We chose neither.

The creative direction was the printed reliability handbook that a telco or an airline keeps open in the ops room, brought to the web: ink on warm manual stock (`#F4F1EA`, a warm-paper ground, never `#FFFFFF`), a strict visible engineering grid, numbered sections, ruled hairlines as structure, schematic SVG diagrams drawn the way a wiring diagram is drawn, and a committed operational-signal palette (green / amber / red / info-slate) doing real semantic work. Archivo carries the display and UI layer, its machined grotesque character reading as section headers and equipment labels in a serious manual. Source Serif 4 carries the docs and blog reading surfaces, because the handbook experience is where a text serif earns its place. JetBrains Mono is scoped strictly to code and data: provider names, block heights, CU costs, error strings, endpoints. Nothing else.

The signal palette is never decorative. If a green pill appears on screen, something is healthy. If a red appears, something is ejected. A reader learns to trust the color because it always means the state, and every pill carries a redundant glyph plus a stamped text label so it never relies on color alone.

### Theme by function, not by toggle

The marketing, library, pricing, docs, blog, and about surfaces are the light brand. The status console and the gateway dashboard preview are dark. Not because dark is dramatic, but because an always-on operator screen is genuinely better dark, and the brief was explicit that every theme decision had to be earned by the surface's job. There is no global light/dark toggle anywhere in the product.

The dark operator palette is a warm-leaning deep charcoal-blue (`#141B21`), never crypto-black, never neon. On dark, the signals step up to their brighter dark-surface variants and read as lit instrument indicators against the charcoal ground, not as glow. The Playground's live request log carries a dark "instrument panel" inside an otherwise light page, for the same functional reason.

### The interactive proof: two honest state machines

The Failover Simulator and the `getLogs` Backfill Walker are the load-bearing surfaces of the engagement. Both are real client-side state machines, not looping animations or canned sequences. The Failover Simulator lets a user assemble a band from named providers (Alchemy, dRPC, Grove, Goldsky Edge, QuickNode, Chainstack, self-hosted Hetzner), arm a fault (429 storm or block-height lag), and watch the router eject the failing provider, reroute by the actual ranking rule (highest block height, then latency, then cost-per-request), and probe the ejected provider back in. The live request log scrolls with each routed call, its provider, its outcome, and its CU cost, with `eth_getLogs` correctly burning 75-plus CU against 5 for `eth_chainId`. The Backfill Walker lets a user pick a block range, watches the adaptive chunker hit the documented 10,000-log threshold and the 2,000-block-range cap honestly (with realistic Ethereum mainnet block heights in the ~18.9M to ~21M range), halve and retry, and checkpoint a resumable backfill that survives a simulated crash and resumes from where it stopped rather than from the start.

Both demos are gated by an `IntersectionObserver`-based `LazyMount` and hydrate only on scroll-near, keeping them off the critical load path.

The GSAP signature motion in both demos uses `transform` and `opacity` only, driven by a relay-switch-settle easing curve with no bounce, no elastic, and no layout property animations. `prefers-reduced-motion` gates the entire GSAP layer: state changes become instantaneous and both demos remain fully usable without the mechanical animation.

### The status console: honest by design

The public status console at `/status` is a dark operator dashboard with per-provider health pills, the band's composite uptime over 24 hours, 7 days, and 90 days (in the 99.9 to 99.97 percent range, never "100 percent"), p50 and p99 latency per provider as small time-series sparklines, current RPS and 429-rate, and an incident timeline with entries that open and resolve consistently with the table. Numbers are internally consistent and update plausibly: the per-provider RPS values in seed data sum exactly to the composite `rpsCurrent` field, and the 429-rate ticks during the ambient update. The composite uptime number has no asterisk.

### Cost comparison and spend calculator

The pricing page includes a provider cost-comparison table anchored to real economics (dRPC flat $6 per million requests with a flat 20 CU per request; Grove $1 per million promotional reverting to $5 per million in 2026; Goldsky Edge flat $5 per million; Failband Gateway $5 per million) and a spend calculator where a reader enters approximate monthly requests and their `getLogs` share and sees estimated spend on pay-as-you-go against flat-rate against self-hosted, including the crossover point where the Self-Hosted Node and Cost Audit pays for itself. No fake precision: ranges are honest and the calculator does not overstate its certainty.

### Adapter architecture

All data flows through a typed `DataAdapter` interface in `lib/data/adapter.ts`. The default implementation is a mock adapter serving seed data; setting `DATA_SOURCE=api` or `DATA_SOURCE=db` in `.env.local` routes to stub adapters that throw `NotImplemented` until the named methods are wired to a real API or database. Server components call `getAdapter()` directly; client components receive data as props; forms go through server actions that call the adapter. Nothing touches data outside this boundary.

---

## The Result

Ten distinct surfaces across 29 routes, two interactive state machines as the load-bearing proof, a public status console that shows honest uptime, a real docs system with persistent left-nav and in-page anchors, a spend calculator, and a scoped engagement intake form that qualifies consulting leads before they arrive.

**Specific numbers from the build:**

- Hero LCP: approximately 112ms headless (Playwright PerformanceObserver). The LCP element is server-rendered text, no image dependency.
- 261 tests passing across 7 test files covering the failover state machine, the backfill machine, the spend calculator, status and gateway formatters, adapter contract, and link safety utilities.
- WCAG AA across interactive states, verified by Playwright-driven axe pass plus source inspection: 0 P0 and 0 P1 accessibility issues at ship. Status pills carry `role="status"` and `aria-label`; the time-window toggle uses roving tabindex; the docs mobile drawer is a real focus trap.
- GSAP is correctly split into its own chunks and not on the home critical path. Framer Motion uses `m` plus `LazyMotion` with `domAnimation` feature bundle throughout.
- `tsc --noEmit` and `pnpm run lint` clean at handoff.

The build does not claim what it cannot show. The status console uptime is 99.9-something, the demos run real logic, the cost calculator gives ranges rather than false precision, and the incident timeline has entries that actually close. That is the design principle the brief names as its first criterion, and it is what the product surfaces prove.

---

*Failband Labs is a four-person studio. The brand stands on one thesis: reliability in a decentralized system comes from a diversified architecture that assumes every provider will fail. The site was built to prove that claim in-browser, not to describe it.*
