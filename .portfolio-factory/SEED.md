# Seed Brief: RPC Resilience Kit (web3 infrastructure / developer tooling)

**Invocation domain bias:** web3. This is a developer-infrastructure product, not a token/NFT play.

**One-liner:** Multi-Provider Failover plus Adaptive Log-Fetching for EVM/Solana RPC. A resilience library and a hardening service that stop dApp backends, indexers, and bots from breaking on rate limits and log caps.

## Pain point
RPC providers rate-limit (HTTP 429) and overage fees blow solo-dev budgets overnight ($26 in hours); `eth_getLogs` caps ("more than 10000 results", block-range limits) force hand-rolled chunking; libraries do not handle these gracefully; "trustless" apps ironically depend on single centralized indexers/RPC.

## Real-world evidence
r/ethdev "Affordable RPC Alternatives", "around Alchemy's rate limit" (429 plus cannot retry); r/solana "killed by pay-as-you-go overage ($26 in hours)"; wagmi #1146 (429), edr #345 (startup 429); ethers.js #4703 (libraries should handle provider errors); HN Shinzo/AurFlow (RPC load balancer, "single endpoint is fragile").

## What to build (the product the portfolio site represents)
An open-source RPC-resilience library plus a setup service: multi-provider load-balancing/failover with health checks (highest-block selection), key rotation, caching, retry/back-off middleware for ethers.js / viem / web3.py, and adaptive block-range chunking with auto-retry on 10K-log errors and resumable backfills. Plus a self-hosted-node (Hetzner/Contabo) provisioning guide.

## Who uses it
dApp backends, indexers, and trading bots that keep breaking on rate limits and log caps; teams that want reliability hardening plus a cost/quota comparison consult.

## Monetization (three tiers, these become the pricing page)
1. **Productized setup**, the "RPC Resilience Hardening" fixed-scope at **$1,500 to $3,500**: deploy multi-provider failover (wrap or self-host eRPC/NodeCore), health checks, retry/back-off middleware for ethers/viem/web3.py, and adaptive `getLogs` chunking with resumable backfills. Positions above the $75 to $300 Fiverr node-setup gigs by selling reliability, not just a box.
2. **Self-hosted node plus cost-comparison consult** at **$2,500 to $5,000**: Hetzner/Contabo provisioning guide plus a quota/CU spend audit benchmarking the client's bill against dRPC/Grove/Goldsky flat rates (clear ROI when monthly spend exceeds ~$80 to $150).
3. **Retainer "reliability on call"** at **$500 to $1,500/mo** for solo devs and bots, or productized as a **hosted gateway SaaS at $5 per million requests** to match Goldsky Edge. The library stays fully open-source as the lead-gen funnel (the eRPC/AurFlow playbook).

## Why the money is real
Solo-dev budgets run $26 to $80/mo and dedicated nodes at $2k-plus are seen as out of reach; the pain is constant background friction that spikes on provider changes and shutdowns (Blast API shutdown 2025); broadly relatable across the EVM and Solana dev communities.

## Verified pricing (real anchors for the pricing/consult pages)
Fiverr: "I will setup bitcoin and ethereum node on vps" by crypto_expert9 is $75 (includes wiring an app to the node for JSON-RPC); "I will setup one or multiple private solana rpc nodes" by j3rzyd3v11lstre is $300. Fiverr's Cryptocurrency Developer Cost Guide 2026 cites dedicated nodes at $50 to $300/mo and production RPC API access at $50 to $500/mo. Upwork: median blockchain dev $40/hr (range $30 to $59); specialized web3 freelancers at $80 to $150/hr (junior) up to $250-plus/hr for DeFi/infra experts. Provider pricing that anchors the cost-comparison consult: dRPC flat $6/M requests (flat 20 CU/request as of June 2 2025), Grove $1/M (promo) reverting to $5/M in 2026, Goldsky Edge (managed eRPC) flat $5/M. A $1K to $5K reliability-hardening engagement is consistent with 15 to 40 hours at specialist web3 rates.

## Verified demand
The Blast API shutdown (Bware Labs, late Oct 2025, just before its Alchemy acquisition) is confirmed by BeInCrypto/Bitget/HackerNoon and forced a community-wide scramble; GetBlock ran a migration discount campaign (50% off Enterprise, 40% off Pro through Nov 20 2025) explicitly courting stranded Blast users, concrete proof that providers can vanish and devs must re-architect. The `eth_getLogs` "more than 10000 results" pain is documented in live GitHub issues: graph-node #776, ethers.js #4703, bnb-chain/bsc #113, foundry #12687, plus QuickNode/Chainstack/MetaMask docs explaining the 2K-block / 10K-log caps and manual chunking. `eth_getLogs` alone consumes 75-plus CUs per call versus 5 for `eth_chainId`, blowing free-tier budgets. Industry consensus: "reliability in decentralized systems does not come from one strong provider but from a diversified architecture."

## Competitors and anti-references (for positioning, and for what NOT to look like)
- **eRPC** (github.com/erpc): open-source fault-tolerant EVM RPC proxy with retries, circuit breakers, failover, hedged requests, per-provider quotas; monetized via Goldsky Edge at flat $5/M requests (added Solana service pricing Feb 2026).
- **NodeCore by dRPC**: open-source RPC load balancer / AI routing engine distributing traffic across providers by latency/availability/cost.
- **AurFlow** (github.com/p-stanchev/AurFlow, HN item 46478859 Jan 2026): open-source method-aware Solana RPC load balancer; author's framing is the exact thesis, "relying on a single RPC endpoint is fragile, and managing multiple endpoints manually is messy."
- Fiverr freelancers (crypto_expert9 $75, j3rzyd3v11lstre $300) already sell the adjacent node-setup service.

**Visual anti-reference note:** the web3 / RPC-infra category reflex is neon-on-black, glassmorphism, generic gradient meshes, and "blockchain cube" clip art. Do NOT reach for that. The brand should read like serious, trustworthy developer infrastructure with real taste, distinct from the eRPC/Alchemy/dRPC house looks.

## Tech stack the product is built on (informs docs/code surfaces)
TypeScript/Python, ethers.js / viem / web3.py, multi-RPC routing, Hetzner/Contabo node ops, caching, health checks.

## Target client
Solo devs and small teams running dApps, indexers, and bots on free or pay-as-you-go RPC.
