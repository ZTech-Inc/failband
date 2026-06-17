# PRODUCT, Failband (RPC Resilience Kit)

Derived from `BRIEF.md` (the Client-authored Failband brief) and `.portfolio-factory/client-decisions.md` (the design contract, including the Phase 2 Discovery interrogation). Every line below is grounded in those two documents; nothing here is synthesized from a sparse prompt. Failband Labs (Tallinn) is a four-person infrastructure studio shipping reliability tooling for EVM and Solana backends, and they hired the agency to build the product's own site: marketing pitch, live product surfaces, full open-source docs, and the services and pricing pages that turn the OSS funnel into paid engagements.

## Register

**brand.** This site IS the product surface. The work the studio does (a failover band that assumes every provider fails) has to be felt through the design itself, the live Playground demos, and the honest status console, not merely described. The site does four jobs at once: sell the consulting, convert OSS readers into Gateway sign-ups, host the real documentation, and prove the technology works through interactive surfaces. Design carries the credibility, so the register is brand, not app or marketing-microsite. If a cropped screenshot does not read as serious infrastructure SRE tooling, the brand has failed.

## Users

Three concrete personas from the brief. Each finds Failband at a different layer of the funnel (OSS library, Cost Audit, retainer), and each removes a specific, named pain.

**Dana Mwangi, 27, solo dApp developer (Nairobi).**
- Goal: stop getting silently rate-limited at the worst moment, and stop opening invoices that jumped because one endpoint burned through her CU budget overnight.
- Context: ships a mid-size NFT mint and a small DeFi dashboard on Base and Ethereum mainnet, running on a single provider's free and pay-as-you-go tier. She has read the r/ethdev "Affordable RPC Alternatives" threads a dozen times. She finds the OSS library first, installs it in an afternoon, and a month later books the Hardening engagement because she would rather pay once than keep firefighting.
- Pain Failband removes: libraries that surface a raw `429` and give up; the contradiction of a "trustless" app depending on one centralized endpoint; pricing pages that hide cost-per-request behind "contact us." Her line: "I built something trustless on top of one company's API key, and I knew it, and I didn't have a weekend to fix it."

**Sang-woo Park, 34, data-infrastructure lead for a subgraph-and-indexing team.**
- Goal: adaptive `eth_getLogs` chunking that handles every provider's cap automatically, resumable backfills that checkpoint so a crash costs minutes not a day of re-syncing, and a CU audit so his CFO stops asking why the provider bill doubled.
- Context: his indexers backfill millions of logs across long block ranges and hit the "more than 10000 results" wall and the 2,000-block range caps constantly; the team has a brittle hand-rolled chunker that breaks differently on every provider and restarts from scratch when a box dies. He is the buyer for the Self-Hosted Node and Cost Audit and a Gateway prospect for the indexing fleet.
- Pain Failband removes: that `eth_getLogs` burns 75-plus CU a call against 5 for `eth_chainId`, making a backfill the single line item that blows the budget; and tooling that assumes a hobby-scale workload.

**Eli Brandt, 31, arbitrage and liquidation bot operator.**
- Goal: a failover band that routes to the fastest healthy provider, ejects a degrading one before it costs a fill, and a status console he can actually watch, showing the band's real uptime number, not a marketing "99.99 percent."
- Context: runs a small fleet of bots on Ethereum, Arbitrum, and Solana, where latency and uptime are money: a missed block is a missed liquidation, and a provider that quietly degrades is worse than one that fails loudly. He is the Reliability on Call retainer customer and the most demanding reader of the status console and the latency numbers.
- Pain Failband removes: providers that rate-limit without warning, single-endpoint fragility (the exact failure the AurFlow author wrote up on Hacker News), and a flat `429` with no retry, which for him is a financial event.

## Product Purpose

The failover-band thesis: reliability in a decentralized system does not come from one strong provider, it comes from a diversified architecture that assumes every provider will fail. A "failover band" is the set of redundant providers a request can fall back across; the product is named for the thing it does, not for a chain or a coin. The studio learned this the hard way carrying the 3 a.m. pager at an NFT marketplace and a DeFi analytics shop, hand-rolling the same multi-provider failover, the same `eth_getLogs` chunker, and the same key-rotation middleware twice; after the Blast API shutdown (Bware Labs, late October 2025, just before its Alchemy acquisition) stranded teams who had hard-coded one endpoint, they open-sourced the library and productized the consulting.

One open-source core, three commercial layers:

1. **The OSS library (`failband`, the lead-gen core).** MIT-licensed TypeScript and Python that wraps any set of RPC providers behind one resilient client: multi-provider load-balancing and failover with active health checks (rank healthy providers by highest block height, then lowest latency, then lowest cost-per-request; eject on `429`, timeout, or falling behind via a circuit breaker; probe back in); key rotation across multiple keys per provider; retry and exponential back-off with jitter plumbed natively into ethers.js, viem, and web3.py; adaptive `getLogs` chunking with resumable checkpointed backfills; response caching for idempotent reads; and a self-hosted-node provisioning guide (Hetzner and Contabo).
2. **The hosted Gateway (Failband Gateway, the SaaS layer).** A managed multi-provider endpoint: point an existing client at one Failband URL and get the whole band, health checks, key rotation, caching, and adaptive `getLogs` behind it, plus a dashboard and the public status console. Priced at $5 per million requests, to sit alongside the managed-eRPC market.
3. **The three productized services (the consulting layer, which become the pricing page).** RPC Resilience Hardening, fixed-scope, $1,500 to $3,500 (deploy multi-provider failover, health checks, retry and back-off, and adaptive `getLogs` into the client's existing backend; the deliverable is reliability and a tested failover band, not a box that boots). Self-Hosted Node and Cost Audit, $2,500 to $5,000 (a Hetzner or Contabo dedicated node plus a quota and CU-spend audit that benchmarks the current provider bill against flat-rate alternatives; clear ROI once monthly spend crosses roughly $80 to $150). Reliability on Call (retainer), $500 to $1,500 per month, for solo devs, indexers, and bot operators who want an engineer who already knows their failover band when a provider changes its limits or shuts down.

## Brand Personality

The voice talks like an SRE incident review and an aviation checklist, not a crypto launch.

- **Operational.** Calm, specific, procedural. Reliability is a discipline, not a vibe.
- **Plainspoken and technical.** It respects that the reader is an engineer and does not dumb things down, but it never uses jargon to sound impressive. It names the real error (`429`, "more than 10000 results") because the reader has seen it.
- **Honest about failure.** The entire premise is that every provider fails, so the brand is comfortable saying so. It shows real uptime, names incidents, and never claims "100 percent." Trust is built by admitting the failure mode, not hiding it.
- **Quietly confident.** No hype, no adrenaline, no countdowns. The competence shows in the precision of the numbers and the realism of the demos, not in adjectives.
- **For builders.** It assumes a working engineer with a backend on fire, not a speculator. It sells fewer 3 a.m. pages and a smaller invoice, not "the future of finance."

Headlines name the failure and the fix in plain operational language. Microcopy is procedural and exact. Errors are diagnostic: they say what happened and what to do (for example, "Provider ejected after 3 consecutive 429s. Rerouted to the next healthy provider in 180 ms. Probing the ejected provider back in.").

## Anti-references

What this brand must visibly NOT be. These are binding; several are reject-on-sight in the brief.

- **Not crypto-neon-on-black.** No glowing cyan or magenta, no iridescent or holographic gradients, no particle fields, no glowing grid floor, no cyberpunk HUD, no "blockchain cube" clip art. This is the single biggest trap for a web3 infra brief and the design must visibly reject it.
- **Not the eRPC, Alchemy, dRPC, or QuickNode house style.** Those are the direct competitors and the category reflex: dark hero, violet or electric-blue accent, glossy gradient cards, abstract node-graph hero art. Failband must not be mistaken for any of them; differentiate hard, and do not borrow their dark-violet-glass palette.
- **Not glassmorphism, Linear, or Vercel.** No frosted translucent panels, no charcoal-to-violet gradient hero, no faint-purple aura, no big-number-plus-three-identical-stat-cards row.
- **Not a memecoin or hype site.** No rockets, no "gm" or "wen," no countdown timers, no mascots, no "to the moon," no Discord-invite-as-product.
- **Not a generic Webflow or Stripe-clean SaaS template.** No identical icon-heading-blurb cards marching down the page, no stock developers high-fiving, no abstract 3D blob hero, no gradient-mesh background doing the work real content should do.
- **Not a bloodless all-white minimalist devtool either.** The reflex correction to "no neon" is "stark white, one mono font, hairline grid," and that is its own template. Failband is warm, structural, and printed-feeling, with real ink color and a committed signal palette, not a cold empty canvas. Light does not mean bloodless.

## Design Principles

Strategic, not visual. Three to five, each a decision the whole site is accountable to.

1. **Assume every provider fails.** The product, the copy, and the design all start from the failure mode, not the happy path. The site proves reliability by showing the failover working (real degraded and ejected states, a band rerouting before users notice), not by claiming uptime.
2. **Honesty is the conversion mechanism.** Real numbers, real error strings, real economics, an uptime that is 99.9x and never 100. Every claim has a checkable artifact: a live demo, a real CU cost, a named incident. No fake precision, no decorative metrics; admitting the limit is what earns the trust that closes the sale.
3. **It reads like a field manual, not a launch.** Calm, procedural, operational. The grid, the ruled structure, the signal legend, the section numbers, the handbook serif all say "this is documentation an engineer trusts." If a cropped screenshot reads as "web3," it has failed.
4. **The instrument is the hero.** The live Playground demos (Failover Simulator, `getLogs` Backfill Walker) and the status console are the surfaces that earn belief; they get the design budget, the signature mechanical motion, and the highest fidelity. Marketing exists to deliver the reader to them.
5. **Show, do not decorate.** Every visual element is load-bearing: a schematic carries information, a color is a status, a mono string is real data. No ornament standing in for content, no colored block where a diagram belongs, never a faked animation loop where a real deterministic model is claimed.

## Accessibility & Inclusion

- **WCAG 2.1 AA minimum throughout** (AAA on long-form docs body where achievable). Body text on warm paper and on the dark operator ground meets at least 4.5:1; large text and UI components meet at least 3:1. The muted-neutral text is validated to pass on the paper ground and is never lightened further for body copy.
- **The green / amber / red signal palette never relies on color alone.** This is critical given the operator surfaces and the ops-console grammar. Every status carries a redundant non-color cue: a distinct shape or glyph per state (healthy = filled dot or check; degraded = half or hollow warning triangle; ejected = open square or x; info = ring) and a stamped-caps text label (`HEALTHY` / `DEGRADED` / `EJECTED`). Status pills, sparklines, and the schematic stay distinguishable in grayscale and for deuteranopia and protanopia by glyph plus label. The riskiest case, the "degraded amber," is contrast-checked per state.
- **Visible focus.** A 2px focus ring (brand-ochre on light, a light ring on dark) with a 2px offset; `outline: none` is never left without a replacement. Focus order follows the visible grid reading order. The multi-step Contact intake and the Playground controls are fully keyboard-operable.
- **Reduced motion.** `prefers-reduced-motion: reduce` disables the Home page-load sequence, the relay-and-needle animation, sparkline tweening, and log auto-scroll; state changes become instantaneous and the demos stay fully usable (the failover still ejects and reroutes, just without the mechanical animation). No essential information is conveyed by motion alone.
- **Full keyboard operation** across nav, the multi-step intake, and every Playground control. Disabled states read as genuinely disabled (muted fill, reduced-contrast label, `cursor: not-allowed`), never a washed-out brand color that still looks clickable. Interactive tap targets are at least 44x44px even in the dense operator and data surfaces, where the hit area is preserved even though the visual row is tight.
