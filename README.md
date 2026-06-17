# Failband

A portfolio piece by Failband Labs. Self-contained Next.js app representing the **RPC Resilience Kit**: multi-provider EVM/Solana RPC failover, adaptive `getLogs` chunking, key rotation, a hosted gateway, and three reliability-hardening service tiers. All data is realistic mock data behind a swappable adapter layer.

---

## Requirements

- Node >= 22
- pnpm

---

## How to run

```bash
pnpm install
pnpm dev          # http://localhost:3000
pnpm build
pnpm run lint
npx tsc --noEmit
pnpm test         # vitest run — 261 tests
```

---

## Route map

| Route | What it is |
|---|---|
| `/` | Home: single-provider failure story, failover band as the fix, three adoption paths (OSS / gateway / hardening) |
| `/library` | OSS product page: capabilities, 3-line install, supported SDKs, GitHub link, playground entry points |
| `/playground` | Signature page: Failover Simulator + getLogs Backfill Walker (GSAP, deterministic live demos, not faked animations) |
| `/gateway` | Hosted SaaS page: managed endpoint, dashboard preview, pricing, sign-up path |
| `/status` | Dark operator console: per-provider health, composite uptime, p50/p99 latency, RPS, incident timeline |
| `/pricing` | Three consulting tiers, gateway pricing ($5/M), provider cost-comparison table, spend calculator |
| `/docs` | Documentation index with left-nav |
| `/docs/quickstart` | Quickstart guide (full) |
| `/docs/ethers` | ethers.js adapter guide (full) |
| `/docs/getlogs` | Adaptive getLogs guide: chunking, the 10K-result cap, resumable backfills (full) |
| `/docs/self-host` | Hetzner/Contabo provisioning playbook (full) |
| `/docs/viem` | viem transport adapter (intentional short stub) |
| `/docs/web3py` | web3.py middleware adapter (intentional short stub) |
| `/docs/reference` | Full API reference (intentional short stub) |
| `/blog` | Blog index: 10 teardown posts |
| `/blog/[slug]` | Individual posts (Blast shutdown post-mortem, true cost of getLogs, etc.) |
| `/about` | Studio and founders, on-call origin story, OSS-vs-paid explainer |
| `/contact` | Scoped engagement intake: 4-step form, server action wired to adapter |

---

## Adapter architecture

All data flows through `lib/data/`. The key files:

| File | Role |
|---|---|
| `lib/data/types.ts` | Domain types |
| `lib/data/adapter.ts` | `DataAdapter` interface (the contract every implementation must satisfy) |
| `lib/data/index.ts` | `getAdapter()` picks an implementation from `process.env.DATA_SOURCE` |
| `lib/data/mock/` | Default implementation: seed data + adapter that serves it |
| `lib/data/api/api-adapter.ts` | Stub that throws `NotImplemented` until wired |
| `lib/data/db/db-adapter.ts` | Stub that throws `NotImplemented` until wired |

Server components call `getAdapter().listX()` directly. Client components receive data via props. Forms submit through server actions that call the adapter. Nothing accesses data outside the adapter.

**To swap to real data:**

1. Create `.env.local` and set `DATA_SOURCE=api` (or `DATA_SOURCE=db`).
2. Open `lib/data/api/api-adapter.ts` (or `lib/data/db/db-adapter.ts`).
3. Implement the methods defined in `lib/data/adapter.ts` against your `API_BASE_URL` or db client.

That is the whole change. No route code touches a data source directly.

---

## Design system

**Fonts.** Archivo (display and UI workhorse: headlines, nav, labels, marketing body). Source Serif 4 (docs and blog reading prose, opt-in via `font-serif` class). JetBrains Mono (code and data only: provider names, block heights, error strings, endpoints). Geist is not used.

**Color strategy.** OKLCH throughout. Light ground is warm-paper neutrals: `paper-0` `#F4F1EA` and `paper-1` `#ECE7DC`, with deep ink-blue `#1B2A33` for text and a single warm ochre `#C0532B` for brand CTAs and focus rings. Structure comes from 1px hairline rules, never shadows. The operational signal palette (green/amber/red/info-slate) is strictly semantic and never decorative. Brand-ochre and signal-amber never collide ("Two Ambers" rule).

**Dark surfaces.** `/status` and the Gateway dashboard preview only. No user-facing light/dark toggle.

**North star.** The inside of a network-operations room at 3 a.m.: warm charcoal-blue ground, stamped equipment labels, a wall of green status pills where one just flipped red and the board quietly rerouted. Printed field manual meets instrument panel. No web3 neon, no glassmorphism, no gradient mesh.

**Signature motion.** GSAP failover-band reveal on `/playground` (ScrollTrigger + multi-cue timeline), gated on `gsap.matchMedia()` for `prefers-reduced-motion`. Everyday hover/press via Framer Motion. All ease-out exponential curves, no bounce, no elastic.

**Imagery.** Inline schematic SVGs only. No photography. Founder portraits on `/about` are CSS/SVG monogram tiles; real portraits can slot into `lib/images.tsx` later.

---

## Known limitations

These items were deferred from Phase 8 as benign (non-blocking, non-defect):

- **Benign duplication not yet consolidated.** A `fmtBlock` number formatter appears in 7 private copies across schematic and machine files (suggested home: `lib/utils.ts`); a copy-confirm hook (`useState` + clipboard + 1500ms reset) appears in 3 components (suggested home: `lib/use-copy.ts`); an SVG mono font-stack constant appears in 3 schematic components (suggested home: an exported constant). None are defects.
- **Founder portraits.** `/about` uses CSS/SVG monogram tiles. Real portraits can be added by dropping images into `lib/images.tsx`.
- **Docs stubs.** `/docs/viem`, `/docs/web3py`, and `/docs/reference` are intentional short stubs representing content scoped for a follow-on engagement.
- **Dark-surface ochre token.** The `--color-brick` override (`oklch(70% 0.140 45)`, 5.49:1 on panel) is live in `app/globals.css` but not yet mirrored into `.impeccable/design.json` or `DESIGN.md`.

---

## Project layout

```
app/                    Next.js App Router (routes + layouts + global CSS)
components/             UI components, organized by page/domain
lib/
  data/                 Adapter layer (types, interface, mock, api stub, db stub)
  images.tsx            Imagery manifest (schematic SVGs, monogram tiles)
  motion.ts             Shared GSAP/Framer utilities
  playground/           Failover and backfill state machines (deterministic)
  utils.ts              Shared utilities (cn, formatters)
briefs/                 Per-page shape briefs (impeccable output)
.portfolio-factory/     Build record: state, decisions log, QA reports
.impeccable/            design.json design token sidecar
```

Full design context: `BRIEF.md`, `PRODUCT.md`, `DESIGN.md`, `briefs/*.md`.
