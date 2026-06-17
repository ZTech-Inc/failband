// lib/data/mock/data.ts
// Typed placeholder records for development.
// Phase 9 (Content sweep) fills these with full real copy.
// All numbers obey the brief canons:
//   - Provider names from the canon set (briefs/status.md section 8)
//   - Block heights ~18.9M to ~21M mainnet range
//   - Composite uptime 99.9 to 99.97, NEVER 100
//   - dRPC degraded, Goldsky Edge ejected (briefs/status.md seeded snapshot)
//   - eth_getLogs 75+ CU/call vs 5 for eth_chainId
//   - Routing rule: highest block height, then lowest latency, then lowest cost

import type {
  Provider,
  BandHealth,
  Incident,
  BlogPost,
  DocsNavGroup,
  DocPage,
  Founder,
  PricingTier,
  ProviderCostRow,
  RepoStats,
  Testimonial,
  GatewayMetrics,
  Capability,
  CodeSnippet,
  LatencyPoint,
} from "../types";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function sparkleSeries(base: number, count: number, variance: number): LatencyPoint[] {
  const now = Date.now();
  return Array.from({ length: count }, (_, i) => ({
    t: new Date(now - (count - i) * 3600_000).toISOString(),
    value: Math.round(base + (Math.random() - 0.5) * variance),
  }));
}

function degradedSeries(base: number, count: number, variance: number): LatencyPoint[] {
  // Worsening trend: values climb as we approach the present
  const now = Date.now();
  return Array.from({ length: count }, (_, i) => {
    const progress = i / count; // 0 at start, 1 at now
    return {
      t: new Date(now - (count - i) * 3600_000).toISOString(),
      value: Math.round(base + progress * variance * 2 + (Math.random() - 0.3) * (variance * 0.5)),
    };
  });
}

// ---------------------------------------------------------------------------
// Providers (briefs/status.md seeded snapshot)
// ---------------------------------------------------------------------------

export const providers: Provider[] = [
  {
    id: "alchemy",
    name: "Alchemy",
    status: "healthy",
    blockHeight: 20_918_447,
    p50Ms: 48,
    p99Ms: 330,
    p50Series: {
      "24h": sparkleSeries(48, 24, 18),
      "7d": sparkleSeries(50, 28, 22),
      "90d": sparkleSeries(52, 30, 28),
    },
    p99Series: {
      "24h": sparkleSeries(330, 24, 90),
      "7d": sparkleSeries(345, 28, 110),
      "90d": sparkleSeries(360, 30, 140),
    },
    rpsCurrent: 62,
    errorRate429: 0.002,
    uptime: { "24h": 99.97, "7d": 99.96, "90d": 99.95 },
    costPerReqNote: "$12 to $49 / mo flat plans; metered CU above",
  },
  {
    id: "drpc",
    name: "dRPC",
    status: "degraded",
    blockHeight: 20_918_441, // slightly behind
    p50Ms: 194,
    p99Ms: 1_040,
    p50Series: {
      "24h": degradedSeries(80, 24, 120),
      "7d": sparkleSeries(70, 28, 30),
      "90d": sparkleSeries(68, 30, 28),
    },
    p99Series: {
      "24h": degradedSeries(380, 24, 680),
      "7d": sparkleSeries(390, 28, 90),
      "90d": sparkleSeries(380, 30, 100),
    },
    rpsCurrent: 8,
    errorRate429: 0.061,
    uptime: { "24h": 99.2, "7d": 99.71, "90d": 99.82 },
    costPerReqNote: "flat 20 CU/req, $6 / 1M",
  },
  {
    id: "grove",
    name: "Grove (Pocket Network)",
    status: "healthy",
    blockHeight: 20_918_445,
    p50Ms: 73,
    p99Ms: 510,
    p50Series: {
      "24h": sparkleSeries(73, 24, 22),
      "7d": sparkleSeries(75, 28, 26),
      "90d": sparkleSeries(78, 30, 30),
    },
    p99Series: {
      "24h": sparkleSeries(510, 24, 120),
      "7d": sparkleSeries(520, 28, 140),
      "90d": sparkleSeries(540, 30, 160),
    },
    rpsCurrent: 38,
    errorRate429: 0.003,
    uptime: { "24h": 99.94, "7d": 99.93, "90d": 99.91 },
    costPerReqNote: "$1 / 1M promo (reverts to $5 / 1M in 2026)",
  },
  {
    id: "goldsky-edge",
    name: "Goldsky Edge",
    status: "ejected",
    blockHeight: 20_917_890, // far behind
    p50Ms: 0,
    p99Ms: 0,
    p50Series: {
      "24h": sparkleSeries(120, 24, 80),
      "7d": sparkleSeries(115, 28, 60),
      "90d": sparkleSeries(110, 30, 50),
    },
    p99Series: {
      "24h": sparkleSeries(640, 24, 200),
      "7d": sparkleSeries(620, 28, 180),
      "90d": sparkleSeries(600, 30, 160),
    },
    rpsCurrent: 0,
    errorRate429: 0.0,
    uptime: { "24h": 97.8, "7d": 99.4, "90d": 99.7 },
    costPerReqNote: "$5 / 1M flat (managed eRPC)",
    note: "probing back in every 30 s",
  },
  {
    id: "quicknode",
    name: "QuickNode",
    status: "healthy",
    blockHeight: 20_918_446,
    p50Ms: 55,
    p99Ms: 420,
    p50Series: {
      "24h": sparkleSeries(55, 24, 20),
      "7d": sparkleSeries(58, 28, 24),
      "90d": sparkleSeries(60, 30, 28),
    },
    p99Series: {
      "24h": sparkleSeries(420, 24, 100),
      "7d": sparkleSeries(430, 28, 120),
      "90d": sparkleSeries(450, 30, 140),
    },
    rpsCurrent: 45,
    errorRate429: 0.0015,
    uptime: { "24h": 99.95, "7d": 99.94, "90d": 99.92 },
    costPerReqNote: "$9 / 1M bundled plans; metered above",
  },
  {
    id: "chainstack",
    name: "Chainstack",
    status: "healthy",
    blockHeight: 20_918_444,
    p50Ms: 88,
    p99Ms: 580,
    p50Series: {
      "24h": sparkleSeries(88, 24, 25),
      "7d": sparkleSeries(90, 28, 28),
      "90d": sparkleSeries(92, 30, 32),
    },
    p99Series: {
      "24h": sparkleSeries(580, 24, 130),
      "7d": sparkleSeries(600, 28, 150),
      "90d": sparkleSeries(620, 30, 170),
    },
    rpsCurrent: 29,
    errorRate429: 0.004,
    uptime: { "24h": 99.92, "7d": 99.91, "90d": 99.89 },
    costPerReqNote: "elastic / paid plans; ~$0.00015 per compute unit",
  },
  {
    id: "self-hosted-hetzner",
    name: "self-hosted-hetzner",
    status: "healthy",
    blockHeight: 20_918_447, // synced; highest
    p50Ms: 32,
    p99Ms: 295,
    p50Series: {
      "24h": sparkleSeries(32, 24, 10),
      "7d": sparkleSeries(33, 28, 12),
      "90d": sparkleSeries(34, 30, 14),
    },
    p99Series: {
      "24h": sparkleSeries(295, 24, 70),
      "7d": sparkleSeries(305, 28, 80),
      "90d": sparkleSeries(315, 30, 90),
    },
    rpsCurrent: 53,
    errorRate429: 0.0,
    uptime: { "24h": 99.97, "7d": 99.96, "90d": 99.94 },
    costPerReqNote: "~$150 / mo dedicated node (Hetzner AX41)",
  },
];

export const bandHealth: BandHealth = {
  uptime: { "24h": 99.94, "7d": 99.96, "90d": 99.93 },
  rpsCurrent: 235,
  errorRate429: 0.007,
  availabilitySeries: {
    "24h": sparkleSeries(99.94, 24, 0.04),
    "7d": sparkleSeries(99.96, 28, 0.03),
    "90d": sparkleSeries(99.93, 30, 0.05),
  },
  lastUpdated: new Date().toISOString(),
};

export const incidents: Incident[] = [
  {
    id: "inc-2026-06-14-drpc",
    startedAt: "2026-06-14T02:06:00.000Z",
    resolvedAt: null,
    severity: "DEGRADED",
    provider: "drpc",
    summary:
      "dRPC returning sustained 429s since 02:06. 429-rate up to 6.1%, p99 over 1,000 ms. Band reweighted reads to Alchemy and Grove by highest-block-then-latency; dRPC held in rotation at reduced weight while it recovers.",
  },
  {
    id: "inc-2026-06-14-goldsky",
    startedAt: "2026-06-14T01:52:00.000Z",
    resolvedAt: null,
    severity: "EJECTED",
    provider: "goldsky-edge",
    summary:
      "Goldsky Edge ejected at 01:52 after 3 consecutive timeouts. Circuit breaker open. Rerouted to next healthy by block height. Probing back in every 30 s.",
  },
  {
    id: "inc-2026-06-09-quicknode",
    startedAt: "2026-06-09T14:20:00.000Z",
    resolvedAt: "2026-06-09T14:51:00.000Z",
    severity: "RESOLVED",
    provider: "quicknode",
    summary:
      "QuickNode degraded 14:20 to 14:51 on 2026-06-09, elevated p99 reaching 920 ms. Band rerouted to Alchemy and self-hosted-hetzner. Recovered; probed back in at 14:53.",
  },
  {
    id: "inc-2026-05-22-grove",
    startedAt: "2026-05-22T07:44:00.000Z",
    resolvedAt: "2026-05-22T08:02:00.000Z",
    severity: "RESOLVED",
    provider: "grove",
    summary:
      "Grove (Pocket Network) returned HTTP 503 for 18 minutes on 2026-05-22. Reads shifted to Alchemy and QuickNode. Grove probed back in at 08:04; declared healthy at 08:06.",
  },
];

// ---------------------------------------------------------------------------
// Blog (briefs/blog.md): 10 posts, 3 full (Blast post-mortem, true cost of
// getLogs, highest-block routing), 1 real short field note (429 storm), 6 honest
// in-progress stubs. The index derives from these; the post page branches on status.
// ---------------------------------------------------------------------------

export const blogPosts: BlogPost[] = [
  {
    slug: "blast-api-shutdown-post-mortem",
    title: "The Blast API shutdown: a post-mortem",
    dek: "Bware Labs wound Blast API down weeks before the Alchemy acquisition, and the teams who had hard-coded one endpoint spent a weekend migrating. Here is what happened and the one lesson.",
    author: { id: "marit", name: "Marit Halvorsen" },
    date: "2025-10-28",
    readingTime: 7,
    tags: ["incident", "failover"],
    status: "full",
    body: [
      {
        type: "prose",
        md: "In late October 2025, Bware Labs wound down Blast API, the public RPC product it had run for the Ethereum ecosystem. The notice landed weeks before Bware finalized its acquisition by Alchemy, and for a stretch of teams the timing was the whole problem: they had a single Blast endpoint hard-coded into a production backend, and a weekend to do something about it. This is a short post-mortem of what happened, why it hurt the teams it hurt, and the one architectural lesson that turns a shutdown like this from a firefight into a config change.",
      },
      {
        type: "heading",
        id: "what-blast-was",
        text: "What Blast API was",
        level: 2,
      },
      {
        type: "prose",
        md: "Blast API offered free-tier and paid JSON-RPC access to Ethereum mainnet and a spread of other chains. It was popular for the reason free RPC is always popular: you paste one URL into your client and you are reading the chain. That convenience is exactly the trap. A single pasted URL is a single point of failure, and the failure does not have to be a 429 or a timeout. It can be the provider deciding, on its own schedule, to stop.",
      },
      {
        type: "heading",
        id: "the-scramble",
        text: "The weekend scramble",
        level: 2,
      },
      {
        type: "prose",
        md: "Teams that had wired one Blast endpoint into their app had a finite, unpleasant list: find an alternative provider, sign up, generate a key, change the URL, redeploy, and watch their error rates until they trusted the new endpoint. None of that is hard in isolation. All of it at once, unplanned, on a weekend, with the indexer falling behind while you work, is how a quiet Saturday becomes an incident.",
      },
      {
        type: "prose",
        md: "The market reacted the way it does to displaced traffic. GetBlock ran a migration discount to absorb teams coming off Blast: **50 percent off Enterprise and 40 percent off Pro, through 20 November 2025**. That discount is the concrete artifact of the scramble. A vendor does not price a promotion like that unless a real population of teams is moving providers under time pressure.",
      },
      {
        type: "heading",
        id: "single-endpoint-fragility",
        text: "Why one endpoint is fragile by construction",
        level: 2,
      },
      {
        type: "prose",
        md: "The shape of the failure is worth drawing, because it is the same shape every single-provider outage takes. One client wired to one provider has no move when that provider goes away. It does not matter how good the provider was. The fragility is in the topology, not the vendor.",
      },
      {
        type: "diagram",
        diagramId: "single-vs-band",
        caption:
          "Figure: a single hard-coded endpoint goes dark when its provider stops; a failover band reroutes around the dead provider to the next healthy one.",
      },
      {
        type: "prose",
        md: "In code, the difference is the difference between a string and a list. The fragile version names one provider. The resilient version hands a band of providers to one client and lets the band decide which one is serving right now.",
      },
      {
        type: "code",
        snippetId: "blast-hardcoded-vs-band-ts",
      },
      {
        type: "heading",
        id: "the-lesson",
        text: "The lesson",
        level: 2,
      },
      {
        type: "prose",
        md: "A failover band would have made the Blast shutdown a non-event. With several providers behind one client, an endpoint that starts erroring (or stops answering entirely) is demoted and then ejected, and reads shift to the next healthy provider ranked by block height, then latency, then cost. Dropping Blast becomes a one-line edit to the provider list, applied on Monday, not a weekend of groggy triage.",
      },
      {
        type: "quote",
        text: "Never hard-code one endpoint. Assume every provider fails.",
      },
      {
        type: "prose",
        md: "This is the whole reason failband exists. Not because any one provider is unreliable, but because depending on exactly one of them is fragile by construction, and the fix is cheap: assume each provider will fail, wire several, and let the band route around whichever one is down today. The next shutdown notice is somebody else's emergency, not yours.",
      },
    ],
    onward: { label: "Wrap your providers in a band", href: "/library" },
  },
  {
    slug: "true-cost-of-eth-getlogs",
    title: "The true cost of eth_getLogs",
    dek: "One call costs 75-plus compute units against 5 for eth_chainId. Here is the chunking math that keeps a backfill from blowing your budget.",
    author: { id: "marit", name: "Marit Halvorsen" },
    date: "2026-02-14",
    readingTime: 9,
    tags: ["cost", "getLogs"],
    status: "full",
    body: [
      {
        type: "prose",
        md: "If you have ever watched a provider bill double in a month and traced it to one line item, it was almost certainly `eth_getLogs`. On most metered providers a single `getLogs` call costs **75 or more compute units**, against **5** for `eth_chainId`. A backfill is mostly `getLogs` calls, so the number of `getLogs` calls you make is, to a first approximation, the bill. This piece walks the arithmetic on a real Ethereum mainnet range and shows where a naive scan goes wrong.",
      },
      {
        type: "heading",
        id: "why-getlogs-is-expensive",
        text: "Why getLogs is the expensive call",
        level: 2,
      },
      {
        type: "prose",
        md: "Most reads are cheap because they answer from a single piece of state: `eth_chainId`, `eth_blockNumber`, `eth_getBalance`. `eth_getLogs` is different. It asks the node to scan a block range, filter every log against your address and topics, and return the matches. That is real work, and providers price it accordingly. dRPC is the honest outlier here: it bills a **flat 20 CU per request** regardless of method, which makes it a useful contrast but does not change the shape of the problem. The shape of the problem is the call count.",
      },
      {
        type: "heading",
        id: "the-caps",
        text: "The two caps you will hit",
        level: 2,
      },
      {
        type: "prose",
        md: "A real backfill across a long range hits two separate caps, constantly. The first is a **block-range cap**: most providers reject a single `getLogs` request that scans more than **2,000 blocks**. The second is a **result-count cap**: even inside the range limit, a request that would return too many logs is refused with the verbatim error every indexer learns to recognize:",
      },
      {
        type: "quote",
        text: "more than 10000 results",
        attribution: "the result-count cap, returned verbatim by most providers",
      },
      {
        type: "prose",
        md: "Failband handles both adaptively. When a chunk comes back with the result-count error, it halves the chunk and retries the same cursor; it never just gives up or, worse, silently drops logs. The in-voice line the Backfill Walker stamps when this happens says exactly what it did and where your data is safe: *That block range returned more than 10,000 logs. Halving the range and retrying. Your backfill checkpoint is saved at block 18,994,201.*",
      },
      {
        type: "diagram",
        diagramId: "getlogs-cost-range",
        caption:
          "Figure: an adaptive getLogs walk over ~18.99M. Three chunks return; the dense chunk hits the 10,000-log cap, halves, and both halves return. The checkpoint marks the last committed block.",
      },
      {
        type: "heading",
        id: "the-code",
        text: "The adaptive scan in code",
        level: 2,
      },
      {
        type: "prose",
        md: "Here is the loop. It starts at the 2,000-block cap, halves a chunk on the cap error and retries the same cursor, widens again on a sparse window, and commits a checkpoint after every chunk that returns. The range scanned is a real one, roughly block 18,994,000 to 20,918,447 on Ethereum mainnet.",
      },
      {
        type: "code",
        snippetId: "getlogs-adaptive-ts",
      },
      {
        type: "heading",
        id: "the-math",
        text: "The chunking math",
        level: 2,
      },
      {
        type: "prose",
        md: "Take a backfill over roughly 1,000,000 blocks of USDC `Transfer` logs. At a 2,000-block chunk that is about **500** `getLogs` calls if every chunk fits under the result cap. In practice the dense windows around high-volume contracts do not fit, so each dense chunk halves once or twice and the real call count climbs. The table below makes the contrast concrete. The number to watch is the rightmost column, and the thing to notice is that the naive single-request scan is not cheaper; it does not complete at all.",
      },
      {
        type: "table",
        columns: ["Approach", "getLogs calls", "CU per call", "Total CU"],
        rows: [
          ["Naive single full-range request", "1 (rejected)", "75+", "fails on the 2,000-block cap"],
          ["Fixed 2,000-block chunks (no dense-window halving)", "~500", "75+", "~37,500"],
          ["Adaptive chunked (halve only the dense chunks)", "~560", "75+", "~42,000"],
          ["Adaptive + checkpoint resume after a crash", "remaining chunks only", "75+", "only what is left"],
          ["Same scan on dRPC's flat rate (reference)", "~560", "20 flat", "~11,200"],
        ],
        caption:
          "CU arithmetic for a ~1M-block USDC Transfer backfill. eth_getLogs 75+ CU, eth_chainId 5 CU, dRPC flat 20 CU/req (as of June 2, 2025). The naive request never completes; the win is keeping the call count down and never re-scanning what you already committed.",
      },
      {
        type: "prose",
        md: "Two takeaways. First, the expensive thing is the call count, so the discipline that saves money is halving only the dense chunks instead of using a tiny fixed chunk everywhere (which multiplies calls across the sparse 95 percent of the range). Second, a crash must not cost you the scan. A checkpoint after each committed chunk means a box dying at block 19.4M resumes at 19.4M, not at genesis, so you pay for the remaining range exactly once.",
      },
      {
        type: "quote",
        text: "A crashed indexer should restart where it stopped, not from genesis.",
      },
      {
        type: "prose",
        md: "If you want to watch this happen rather than read about it, the [Backfill Walker](/playground) runs the exact loop above: arm a range, watch it hit the cap, halve, checkpoint, survive a simulated crash, and resume. The [adaptive getLogs guide](/docs/getlogs) has the configuration and the Python middleware.",
      },
    ],
    onward: { label: "Drive the Backfill Walker", href: "/playground" },
  },
  {
    slug: "highest-block-routing",
    title: "Why highest-block routing matters",
    dek: "A fast provider that has fallen behind on block height serves a stale chain. Why the router ranks by highest block first, then latency, then cost.",
    author: { id: "priya", name: "Priya Nandakumar" },
    date: "2026-04-03",
    readingTime: 6,
    tags: ["routing", "failover"],
    status: "full",
    body: [
      {
        type: "prose",
        md: "The intuitive way to rank RPC providers is by speed: send each read to whichever endpoint answers fastest. It is also wrong, and the way it is wrong is dangerous, because it fails silently. A provider that has fallen a few blocks behind the chain tip can still be the fastest to answer. Rank by latency alone and you will happily route reads to it, and it will happily serve you a stale view of the chain. This is why failband ranks healthy providers by **highest block height first**, then latency, then cost.",
      },
      {
        type: "heading",
        id: "the-failure-mode",
        text: "The failure mode: fast and behind",
        level: 2,
      },
      {
        type: "prose",
        md: "Consider three providers. Two are at the chain tip; one is two blocks behind because its node is mid-sync after a brief hiccup. The lagging one happens to be the least loaded right now, so it has the lowest p50 latency. A latency-only router sends your `eth_getBalance` and `eth_call` to the fast, stale node. The balance you read is two blocks old. For a wallet UI that is a cosmetic glitch. For a liquidation bot or an indexer building canonical state, a two-block-old read is a correctness bug that surfaces as a mystery later, when the numbers do not reconcile.",
      },
      {
        type: "diagram",
        diagramId: "highest-block-routing",
        caption:
          "Figure: three providers. The router serves the highest-block healthy provider, not the fastest. A provider behind on block height is ejected for serving a stale chain even though its latency is lowest.",
      },
      {
        type: "heading",
        id: "the-ranking-rule",
        text: "The ranking rule",
        level: 2,
      },
      {
        type: "prose",
        md: "The rule is a strict ordering, applied only across providers that are currently healthy: rank by **highest block height**, break ties by **lowest latency**, break remaining ties by **lowest cost-per-request**. Block height comes first because it is a correctness property and the other two are performance properties. A correct-but-slightly-slower answer beats a fast-but-wrong one every time, so block height is never traded away for latency. Latency and cost only decide between providers that already agree on the tip.",
      },
      {
        type: "quote",
        text: "A fast provider on a stale chain is worse than a slow one on the right block.",
      },
      {
        type: "heading",
        id: "ejecting-on-lag",
        text: "Ejecting on block-lag, not just on errors",
        level: 2,
      },
      {
        type: "prose",
        md: "Ranking is the gentle half. The firm half is the circuit breaker. A provider that drifts past a configured block-lag threshold (failband defaults to three blocks behind the band's best) is ejected from rotation entirely, the same way a provider returning 429s or timing out is ejected. It does not get to serve traffic while it catches up. Once its block height rejoins the tip, the health check probes it back in and it becomes a ranking candidate again. Block-lag is treated as a failure signal in its own right, because serving a stale chain *is* a failure, even when every request returns 200 OK quickly.",
      },
      {
        type: "prose",
        md: "You can watch the ranking and the eject-and-probe cycle run in the [Failover Simulator](/playground): arm a fault, see the breaker trip, and watch the active route move to the next provider by exactly this rule. The [health-check configuration](/docs/ethers#health-checks) shows the `blockLagThreshold` knob and the eject conditions in code.",
      },
    ],
    onward: { label: "Try the Failover Simulator", href: "/playground" },
  },
  {
    slug: "429-storm-at-3am",
    title: "A 429 storm at 3 a.m.: an incident write-up",
    dek: "A single provider rate-limited, the indexer fell behind, the trading endpoints went dark. The timeline, and how a band would have routed around it.",
    author: { id: "tomas", name: "Tomas Reinholt" },
    date: "2026-01-17",
    readingTime: 6,
    tags: ["incident", "429"],
    status: "short",
    body: [
      {
        type: "prose",
        md: "At 03:14 on a Tuesday, a mid-size DeFi analytics shop's sole RPC provider returned its first 429. By 03:16, the indexer was throttled to a crawl; by 03:21, the trading dashboard was showing stale state. The on-call engineer woke to 47 PagerDuty alerts.",
      },
      {
        type: "prose",
        md: "The root cause was predictable: one provider, one API key, no retry budget. The fix took six hours of groggy triage and a manual key rotation. A failover band would have demoted the 429ing provider within two failed probes and shifted reads to the next healthy endpoint. The indexer would have noticed nothing.",
      },
    ],
    onward: { label: "See the Status console", href: "/status" },
  },
  {
    slug: "diversified-provider-architecture",
    title: "The case for a diversified provider architecture",
    dek: "Reliability in a decentralized system does not come from one strong provider. It comes from assuming every provider will fail.",
    author: { id: "tomas", name: "Tomas Reinholt" },
    date: "2025-11-20",
    readingTime: 5,
    tags: ["failover", "architecture"],
    status: "in-progress",
    body: [
      {
        type: "stub-notice",
        outline: [
          "Why single-provider reliance is structurally fragile, not just unlucky",
          "The diversified band as the operational pattern that solves it",
          "Real failure modes: rate limits, block-lag, shutdowns, CU surprises",
          "How the band absorbs each without a 3 a.m. page",
        ],
      },
    ],
  },
  {
    slug: "key-rotation-done-right",
    title: "Key rotation done right",
    dek: "A single API key's rate limit should not be your whole provider's ceiling. Rotating keys per provider, without leaking them into your repo.",
    author: { id: "wesley", name: "Wesley Okonkwo" },
    date: "2025-12-08",
    readingTime: 5,
    tags: ["key-rotation", "failover"],
    status: "in-progress",
    body: [
      {
        type: "stub-notice",
        outline: [
          "Why one key per provider is a ceiling problem",
          "Rotating keys per provider in the failband config",
          "Keeping keys out of repos: environment variables, secret managers",
          "The runtime rotation pattern: round-robin vs health-based",
        ],
      },
    ],
  },
  {
    slug: "resumable-backfills",
    title: "Resumable backfills: checkpoint, crash, resume",
    dek: "A crashed indexer should restart where it stopped, not from genesis. How checkpointed backfills survive a box dying mid-sync.",
    author: { id: "wesley", name: "Wesley Okonkwo" },
    date: "2026-03-11",
    readingTime: 6,
    tags: ["backfill", "getLogs"],
    status: "in-progress",
    body: [
      {
        type: "stub-notice",
        outline: [
          "The from-genesis restart problem and what it costs",
          "Block-height checkpointing: save progress per chunk",
          "Crash recovery: read the checkpoint, resume the getLogs loop",
          "Durability: where to persist the checkpoint (file, DB, env)",
        ],
      },
    ],
    onward: { label: "Read the getLogs guide", href: "/docs/getlogs" },
  },
  {
    slug: "self-hosting-the-crossover",
    title: "Self-hosting the crossover: when a dedicated node beats pay-as-you-go",
    dek: "Once monthly spend crosses roughly $80 to $150, a Hetzner or Contabo node is cheaper than the meter. The arithmetic.",
    author: { id: "tomas", name: "Tomas Reinholt" },
    date: "2026-05-01",
    readingTime: 6,
    tags: ["cost", "self-host"],
    status: "in-progress",
    body: [
      {
        type: "stub-notice",
        outline: [
          "The crossover point: $80 to $150 / mo in managed RPC spend",
          "Dedicated node costs: Hetzner AX41 at ~$50 / mo, Contabo at ~$40 / mo",
          "Setup time: 4 to 8 hours to sync a full node, one-time",
          "Running the node alongside managed providers in the failband config",
          "When managed is still right: low volume, no infra appetite",
        ],
      },
    ],
    onward: { label: "Read the self-host playbook", href: "/docs/self-host" },
  },
  {
    slug: "reading-a-status-console-honestly",
    title: "Reading a status console honestly: why we never show 100%",
    dek: "A composite band uptime of 99.94% is a real number. A flat 100% is a marketing lie. What an honest operator dashboard shows.",
    author: { id: "marit", name: "Marit Halvorsen" },
    date: "2026-05-19",
    readingTime: 5,
    tags: ["status", "architecture"],
    status: "in-progress",
    body: [
      {
        type: "stub-notice",
        outline: [
          "Why 100% uptime is always a lie",
          "What composite uptime means: the band absorbs provider failures",
          "How to read the 24h / 7d / 90d figures honestly",
          "The honest display: 99.94% means the band worked; a degraded incident is expected and handled",
        ],
      },
    ],
    onward: { label: "See the Status console", href: "/status" },
  },
  {
    slug: "circuit-breakers-for-rpc-providers",
    title: "Circuit breakers for RPC providers",
    dek: "Eject a provider on 429, timeout, or falling behind; probe it back in when it recovers. The circuit-breaker pattern applied to the failover band.",
    author: { id: "priya", name: "Priya Nandakumar" },
    date: "2026-06-02",
    readingTime: 7,
    tags: ["failover", "routing"],
    status: "in-progress",
    body: [
      {
        type: "stub-notice",
        outline: [
          "The circuit-breaker pattern: open, half-open, closed",
          "Applied to RPC providers: eject on N consecutive failures",
          "Probe-back-in: the half-open state with a test request",
          "Block-height lag as a circuit-breaker trigger (not just 429/timeout)",
          "Implementation in failband's health-check core",
        ],
      },
    ],
  },
];

// ---------------------------------------------------------------------------
// Docs (briefs/docs.md)
// ---------------------------------------------------------------------------

// The grouped left-nav, in reading order. Six groups (briefs/docs.md section 5).
// Configuration topics live as anchored sections inside Quickstart and the adapter
// pages for this build (briefs/docs.md section 10), so their nav items deep-link via
// a `slug` that carries a `#section` fragment (e.g. "quickstart#define-a-band"); the
// shell splits on "#" to render them and to scroll-spy them. `inProgress` drives the
// nav tag plus the stub rendering for the three lower-priority pages.
export const docsNavGroups: DocsNavGroup[] = [
  {
    label: "Getting Started",
    items: [
      { slug: "", title: "Overview" },
      { slug: "quickstart", title: "Quickstart" },
    ],
  },
  {
    label: "Configuration",
    items: [
      { slug: "quickstart#define-a-band", title: "Define a band" },
      { slug: "ethers#health-checks", title: "Health-check tuning" },
      { slug: "ethers#key-rotation", title: "Key rotation" },
    ],
  },
  {
    label: "SDK Adapters",
    items: [
      { slug: "ethers", title: "ethers.js" },
      { slug: "viem", title: "viem", inProgress: true },
      { slug: "web3py", title: "web3.py", inProgress: true },
    ],
  },
  {
    label: "Guides",
    items: [{ slug: "getlogs", title: "Adaptive getLogs" }],
  },
  {
    label: "Operations",
    items: [{ slug: "self-host", title: "Self-hosted node" }],
  },
  {
    label: "Reference",
    items: [{ slug: "reference", title: "API reference", inProgress: true }],
  },
];

// One DocPage per route. `heading` blocks carry stable `id`s: they are the in-page
// anchor targets and the scroll-spy keys the shell tracks, and the "On this page"
// rail is derived from them. Prose is Source Serif 4 reading copy; `code` blocks
// reference CodeSnippet records by id (authored once, copyable raw source); callouts
// are signal-colored only when genuinely a status; the getLogs page carries the CU
// table; self-host carries the stamped checklist. The three `in-progress` pages
// render a real, short, honest page (never blank, never a 404).
export const docPages: DocPage[] = [
  // ----------------------------------------------------------------------- /docs
  {
    slug: "",
    title: "Failband documentation",
    description:
      "An MIT-licensed TypeScript and Python client that wraps any set of RPC providers behind one resilient client. Start here, then go to the Quickstart.",
    body: [
      { type: "heading", id: "overview", text: "Overview", level: 2 },
      {
        type: "prose",
        md: "Failband is an MIT-licensed TypeScript and Python client that wraps any set of RPC providers behind one resilient interface. You give it a list of providers with their keys; it gives you a single client that load-balances reads, runs active health checks, fails over when a provider rate-limits or falls behind, rotates keys, chunks `eth_getLogs` adaptively, checkpoints backfills so a crash costs minutes not a day, and caches idempotent reads. The same package ships for `npm` and `pip`, with the Python API mirroring the TypeScript one.",
      },
      {
        type: "prose",
        md: "It is the open-source core of the Failband RPC Resilience Kit. The hosted Gateway puts the same band behind one URL; the consulting work deploys it into a backend that is already on fire. This documentation is for the library: install it, define a band, and run your first failover.",
      },
      { type: "heading", id: "the-failure-thesis", text: "The failure thesis", level: 2 },
      {
        type: "prose",
        md: "Reliability in a decentralized system does not come from one strong provider. It comes from a band that assumes every provider will fail. A single endpoint is a single point of failure no matter how good its SLA, and you learn this the night it rate-limits you mid-mint or the morning the provider shuts the API down. The Blast API shutdown in late October 2025 stranded teams who had hard-coded one endpoint; that is the failure mode this library exists to remove.",
      },
      {
        type: "prose",
        md: "So Failband is named for what it does, not for a chain or a coin. A failover band is the set of redundant providers a request can fall back across. The library ranks the healthy ones, routes to the best, ejects a degrading one before it costs you, and probes it back in when it recovers. You assume failure up front, and the failure stops being an incident.",
      },
      { type: "heading", id: "start-here", text: "Start here", level: 2 },
      {
        type: "callout",
        variant: "info",
        md: "New to Failband? Go to the [Quickstart](/docs/quickstart). It installs the package, defines a three-line band, and runs a first failover in about five minutes. Everything else in this handbook builds on it.",
      },
      {
        type: "prose",
        md: "The pages below are grouped the way the left navigation is, in reading order. The adapter pages show Failband as a true drop-in for `ethers`, `viem`, and `web3.py`. The Guides cover the load-bearing `getLogs` work. Operations covers self-hosting a node when your bill says it is time.",
      },
      { type: "heading", id: "the-doc-set", text: "The doc set", level: 2 },
      {
        type: "table",
        columns: ["Section", "Page", "What it covers"],
        rows: [
          ["Getting Started", "Quickstart", "Install, define a band, run a first failover"],
          ["Configuration", "Define a band", "Providers, keys, weights, health-check settings"],
          ["SDK Adapters", "ethers.js", "The ethers v6 drop-in FailbandProvider"],
          ["SDK Adapters", "viem", "The custom-transport adapter (in progress)"],
          ["SDK Adapters", "web3.py", "The middleware adapter (in progress)"],
          ["Guides", "Adaptive getLogs", "Chunking, the caps, halving, resumable backfills"],
          ["Operations", "Self-hosted node", "The Hetzner and Contabo provisioning playbook"],
          ["Reference", "API reference", "Methods, config, events (in progress)"],
        ],
        caption: "The eight pages of this handbook, grouped as the navigation is.",
      },
      {
        type: "prose",
        md: "The package is `failband` on both [npm](https://www.npmjs.com/package/failband) and [PyPI](https://pypi.org/project/failband/), MIT-licensed, source on [GitHub](https://github.com/failband/failband). The version line and changelog on the [Library](/library) page read like the real repo they are.",
      },
    ],
  },

  // -------------------------------------------------------------- /docs/quickstart
  {
    slug: "quickstart",
    title: "Quickstart",
    description:
      "Install Failband, define a band in three lines, and run your first failover. About five minutes end to end.",
    body: [
      {
        type: "prose",
        md: "This gets you from nothing to a resilient client and a transparent failover in three steps: install, define a band, make a call. There is almost no prose between them on purpose. Copy each block, paste it, and keep moving.",
      },
      { type: "heading", id: "install", text: "1. Install", level: 2 },
      {
        type: "prose",
        md: "Install the package for your stack. The TypeScript and Python packages share the same name and the same API shape.",
      },
      { type: "code", snippetId: "install-npm" },
      { type: "code", snippetId: "install-pip" },
      { type: "heading", id: "define-a-band", text: "2. Define a band", level: 2 },
      {
        type: "prose",
        md: "A band is a list of providers, each with its URL, one or more keys, and an optional `weight`. The `healthCheck` block tunes how aggressively Failband ejects a degrading provider. This is the whole configuration surface for a basic setup; everything has a sensible default except the providers and their keys.",
      },
      { type: "code", snippetId: "qs-band-config-ts" },
      {
        type: "callout",
        variant: "info",
        md: "Keys come from the environment, never the source. Failband reads whatever you pass in `keys`; keep them in `.env` and out of version control. A provider can carry several keys, and Failband rotates across them so one key's rate limit is not the whole provider's ceiling.",
      },
      { type: "heading", id: "first-failover", text: "3. Run a first failover", level: 2 },
      {
        type: "prose",
        md: "Make a call. Failover is transparent to the caller: you call the band, not a provider, and you get an answer or a real error, never a silent `429`. The schematic below is the band you just defined, with the router ranking the providers and one solid edge serving the call.",
      },
      { type: "code", snippetId: "qs-first-call-ts" },
      { type: "heading", id: "what-just-happened", text: "What just happened", level: 2 },
      {
        type: "prose",
        md: "Failband ranked your providers by **highest block height, then lowest latency, then lowest cost-per-request**, and made the call through the top-ranked one. Had that provider returned a `429`, timed out, or fallen behind the others by more than `blockLagThreshold` blocks, the circuit breaker would have ejected it, rerouted to the next healthy provider in the band, and then probed the ejected one back in on the `interval`. Your call site saw none of it. It saw a result.",
      },
      {
        type: "callout",
        variant: "info",
        md: "Next: see the same band as an [ethers.js](/docs/ethers) drop-in, or learn the adaptive [`getLogs`](/docs/getlogs) chunker that keeps a backfill from blowing your compute-unit budget.",
      },
    ],
  },

  // ----------------------------------------------------------------- /docs/ethers
  {
    slug: "ethers",
    title: "ethers.js adapter",
    description:
      "Drop Failband into an existing ethers v6 project without changing your call sites. A FallbackProvider-shaped wrapper over a band of providers.",
    body: [
      {
        type: "prose",
        md: "Failband ships an `ethers` v6 adapter that is a true drop-in. `FailbandProvider` is shaped like ethers' own `FallbackProvider`: you construct it over a band, and every call site you already have keeps working. There is no rewrite, no new call API to learn. The difference is that the failover, health checks, and key rotation happen underneath, instead of you hand-rolling them around a single `JsonRpcProvider`.",
      },
      { type: "heading", id: "install", text: "Install", level: 2 },
      {
        type: "prose",
        md: "Add `failband` alongside your existing `ethers` dependency. Failband lists `ethers` as a peer dependency, so it uses the version already in your project.",
      },
      { type: "code", snippetId: "ethers-install" },
      { type: "heading", id: "construct-the-provider", text: "Construct the provider", level: 2 },
      {
        type: "prose",
        md: "Define a band over your providers, then wrap it in `FailbandProvider`. The canonical band here is `alchemy`, `drpc`, and `grove`; add or remove providers freely. Then use the provider exactly as you would any ethers provider.",
      },
      { type: "code", snippetId: "ethers-adapter-ts" },
      {
        type: "prose",
        md: "That is the entire integration. `provider.getBlockNumber()`, `provider.getBalance(...)`, a `Contract` bound to this provider, an `eth_getLogs` query: all of it routes through the band. The provider names in mono (`alchemy`, `drpc`, `grove`, `quicknode`, `chainstack`) are the canonical set; they are real providers, and the URLs are their real mainnet shapes.",
      },
      { type: "heading", id: "health-checks", text: "Health-check tuning", level: 2 },
      {
        type: "prose",
        md: "The `healthCheck` block controls when a provider is ejected and how it is probed back. Failband ranks healthy providers by highest block height, then lowest latency, then lowest cost-per-request, and a provider that returns sustained `429`s, times out past `timeout`, or falls behind the band's best block by more than `blockLagThreshold` is ejected by the circuit breaker. The defaults below are a good starting point for a read-heavy mainnet workload.",
      },
      { type: "code", snippetId: "ethers-health-ts" },
      {
        type: "callout",
        variant: "info",
        md: "A falling-behind provider is the quiet failure the brand is named for. A provider can answer fast and still be wrong because it is serving a stale chain tip. Ranking by block height first, and ejecting past `blockLagThreshold`, is what catches it; latency alone would not.",
      },
      { type: "heading", id: "key-rotation", text: "Key rotation", level: 2 },
      {
        type: "prose",
        md: "Pass several keys for one provider and Failband rotates across them, so a single key hitting its rate limit does not take the whole provider out of the band. Rotation is round-robin by default, with a key that returns a `429` parked for a cool-down and rotated back in after it. This is how a free-tier or pay-as-you-go account survives a burst it could not survive on one key.",
      },
      { type: "code", snippetId: "ethers-keyrotation-ts" },
      {
        type: "callout",
        variant: "info",
        md: "viem and web3.py adapters cover the same ground for their stacks. The [viem](/docs/viem) custom transport and the [web3.py](/docs/web3py) middleware are in progress; the [Quickstart](/docs/quickstart) band config is identical across all three.",
      },
    ],
  },

  // ---------------------------------------------------------------- /docs/getlogs
  {
    slug: "getlogs",
    title: "Adaptive getLogs",
    description:
      "The 2,000-block range cap, the more-than-10000-results log cap, range halving, and resumable checkpointed backfills. The page that proves the adaptive-log claim.",
    body: [
      {
        type: "prose",
        md: "`eth_getLogs` is the call that blows the budget and breaks the backfill. It is expensive: most providers meter it at 75 or more compute units per call against 5 for `eth_chainId`, so a naive full-range scan is the single line item that doubles a provider bill. And it is capped twice: by block range and by result count. Failband handles both adaptively, and checkpoints as it goes so a crash resumes from the last committed block instead of from genesis.",
      },
      { type: "heading", id: "the-caps", text: "The two caps", level: 2 },
      {
        type: "prose",
        md: "Providers impose two limits on a single `eth_getLogs` request, and you hit them constantly on a real backfill across a long range:",
      },
      {
        type: "callout",
        variant: "warning",
        md: 'A **2,000-block range cap**: a request spanning more than 2,000 blocks is rejected outright. And a **log-count cap**: a request that would return too many entries fails with the verbatim error `more than 10000 results`, even inside a legal block range, because a busy contract emits more than 10,000 logs in far fewer than 2,000 blocks.',
      },
      {
        type: "prose",
        md: "A hand-rolled chunker handles the first cap by walking 2,000 blocks at a time. It breaks on the second, because the right chunk size is not fixed: it depends on how many logs the contract emitted in that window, which you do not know until the request fails. That is the part teams get wrong, and it is the part Failband does for you.",
      },
      { type: "heading", id: "halving", text: "Halving on the cap", level: 2 },
      {
        type: "prose",
        md: "Failband walks the range in chunks. When a chunk hits the `more than 10000 results` cap, it **halves** that chunk and retries, and keeps halving until the request returns. A dense window shrinks until it fits; a sparse window stays wide. The chunk size adapts to the data instead of being guessed up front. The figure below shows a chunk hitting the cap and splitting.",
      },
      { type: "code", snippetId: "getlogs-adaptive-ts" },
      {
        type: "prose",
        md: "On each cap, Failband emits the in-voice diagnostic so you can watch the backfill adapt in your logs rather than guess why it slowed down:",
      },
      {
        type: "callout",
        variant: "warning",
        md: "That block range returned more than 10,000 logs. Halving the range and retrying. Your backfill checkpoint is saved at block `18,994,201`.",
      },
      { type: "heading", id: "resumable-backfills", text: "Resumable backfills", level: 2 },
      {
        type: "prose",
        md: "Every committed chunk advances a checkpoint: the last block durably processed. Persist it (a row in your database, a file, Redis, whatever you already run), and a crash resumes from the checkpoint, not from genesis. For a backfill of millions of logs across a `~18.9M` to `~21M` block range, that is the difference between losing minutes and losing a day of re-syncing. The example below resumes a USDC Transfer backfill from a saved checkpoint at block `18,994,201`.",
      },
      { type: "code", snippetId: "getlogs-resume-ts" },
      { type: "heading", id: "the-cost-contrast", text: "The cost contrast", level: 2 },
      {
        type: "prose",
        md: "Why the chunking discipline is worth it: `eth_getLogs` is metered far higher than the cheap calls, so the number of `getLogs` calls a backfill makes is what the bill tracks. Halving only the dense chunks (instead of using a small fixed chunk everywhere) keeps the call count down. The compute-unit costs below are real; dRPC figures are as of June 2, 2025.",
      },
      {
        type: "table",
        columns: ["Method", "dRPC (flat)", "Typical metered", "Note"],
        rows: [
          ["eth_chainId", "20 CU", "5 CU", "Cheap; used for health checks"],
          ["eth_blockNumber", "20 CU", "10 CU", "Cheap; the routing probe"],
          ["eth_getBalance", "20 CU", "11 CU", "Cheap read"],
          ["eth_getLogs", "20 CU", "75+ CU", "The expensive one; chunk it"],
        ],
        caption:
          "dRPC bills a flat 20 CU per request; most metered providers charge 75 or more CU for eth_getLogs against 5 for eth_chainId. A backfill is mostly getLogs calls, so the call count is the bill.",
      },
      {
        type: "callout",
        variant: "info",
        md: "The [Playground getLogs Backfill Walker](/playground) runs this live: arm a range, watch it hit the cap, halve, checkpoint, survive a simulated crash, and resume from the checkpoint. The [true-cost-of-getLogs](/blog/true-cost-of-getlogs) teardown does the full CU arithmetic.",
      },
    ],
  },

  // ------------------------------------------------------------- /docs/self-host
  {
    slug: "self-host",
    title: "Self-hosted node",
    description:
      "The Hetzner and Contabo provisioning playbook: pick the box, provision, sync the node, point a band at it, and the cost crossover. A real ops checklist with copyable commands.",
    body: [
      {
        type: "prose",
        md: "Past a certain monthly spend, a dedicated node is cheaper than managed RPC, and it gives you the lowest-latency, highest-block, zero-marginal-cost provider in your band. This is the playbook the studio runs on a Self-Hosted Node and Cost Audit engagement: pick the box, provision it, sync the client to tip, and point a Failband band at it alongside your managed providers as fallback. It reads as a numbered ops checklist because that is what it is.",
      },
      { type: "heading", id: "the-cost-crossover", text: "The cost crossover", level: 2 },
      {
        type: "prose",
        md: "Run the math before you provision anything. A dedicated node runs `$50` to `$300/mo` depending on the box; a one-time setup gig is `$75` to `$300`. The crossover is real and worth checking honestly: self-hosting pays off once your managed spend crosses roughly `$80` to `$150/mo`. Below that, a managed provider or a flat-rate endpoint is genuinely the right call, and this playbook is premature.",
      },
      {
        type: "callout",
        variant: "info",
        md: "Not sure where you land? The [spend calculator on the Pricing page](/pricing) plots your pay-as-you-go, flat-rate, and self-hosted costs against your request volume and marks the crossover. If you are under the line, it says so.",
      },
      { type: "heading", id: "the-checklist", text: "The provisioning checklist", level: 2 },
      {
        type: "prose",
        md: "Six steps from a cloud account to a node serving traffic in your band. Each is a real action with a copyable command below.",
      },
      {
        type: "checklist",
        items: [
          "Pick the box: Hetzner AX52 (dedicated, Ryzen, NVMe, about $70/mo) for Ethereum mainnet, or Contabo VPS XL (about $55/mo) for a budget archive-light node.",
          "Provision it: spin up the server, harden SSH, open the JSON-RPC port only to your backend's IP range, never to the public internet.",
          "Install the execution and consensus clients (Geth or Erigon, plus a consensus client like Lighthouse). Post-merge, you need both.",
          "Let it sync to the chain tip. A snap sync is a few hours to a day or two depending on client, disk speed, and peers.",
          "Add the self-hosted endpoint to your Failband band alongside the managed providers, weighted highest.",
          "Verify the node is ranked first (highest block, lowest latency, zero per-request cost) and watch its block height in the status console so it ejects automatically if it ever lags.",
        ],
      },
      { type: "heading", id: "provision", text: "Provision the box", level: 2 },
      {
        type: "prose",
        md: "Order the server from Hetzner or Contabo, then harden it before anything else. The commands below set up a non-root user, lock SSH down to keys, and firewall the RPC port to your backend's address. Run them over your initial SSH session as root.",
      },
      { type: "code", snippetId: "selfhost-provision-sh" },
      { type: "heading", id: "sync-the-node", text: "Sync the node", level: 2 },
      {
        type: "prose",
        md: "Install and run Geth with a consensus client. The systemd unit below runs Geth as a service exposing JSON-RPC on the loopback and your private interface only. Snap sync gets you to tip; watch the logs until the block height matches a public explorer.",
      },
      { type: "code", snippetId: "selfhost-geth-sh" },
      {
        type: "callout",
        variant: "info",
        md: "Bind JSON-RPC to a private interface, never `0.0.0.0` on a public box. An open `8545` is scanned and abused within minutes. The firewall step above and the `--http.addr` binding here are both load-bearing, not optional hardening.",
      },
      { type: "heading", id: "point-a-band-at-it", text: "Point a band at it", level: 2 },
      {
        type: "prose",
        md: "Add the node to your Failband config with the highest weight, and keep your managed providers in the band as fallback. The node serves while it is healthy and at tip; if it lags past `blockLagThreshold` or goes down for maintenance, Failband ejects it and your managed providers carry the traffic until it is back. You get the node's economics without the node's single-point-of-failure risk.",
      },
      { type: "code", snippetId: "selfhost-config-ts" },
      {
        type: "callout",
        variant: "info",
        md: "This is the deliverable of a [Self-Hosted Node and Cost Audit](/pricing) engagement, done for you with a benchmarked before-and-after on your actual bill. The [Operations status console](/status) shows a self-hosted node sitting in a live band.",
      },
    ],
  },

  // ------------------------------------------------------------------- /docs/viem
  {
    slug: "viem",
    title: "viem transport adapter",
    description:
      "A custom viem transport that wraps a Failband band. In progress; the band config is identical to the ethers and Quickstart pages.",
    body: [
      {
        type: "prose",
        md: "The viem adapter exposes a Failband band as a custom viem `transport`. Your `createPublicClient` call does not change shape; you swap the transport for `failbandTransport(band)`, and viem's `getBlockNumber`, `getLogs`, `readContract`, and the rest route through the band with failover, health checks, and key rotation underneath. The band you define is the same object the [Quickstart](/docs/quickstart) and [ethers](/docs/ethers) pages use.",
      },
      {
        type: "prose",
        md: "Here is the shape it takes. The full guide (per-transport retry config, batching, and the WebSocket transport variant) is being written.",
      },
      { type: "code", snippetId: "viem-preview-ts" },
      {
        type: "in-progress",
        orientation:
          "This page is written and expanding. The viem transport works today; the reference-grade guide below is in progress. Until it lands, the ethers adapter page documents the identical band, health-check, and key-rotation configuration, and every option carries over unchanged.",
        outline: [
          "Installing the viem adapter and peer-dependency notes",
          "Constructing failbandTransport(band) and per-transport retry config",
          "Using it with createPublicClient and createWalletClient",
          "Batching and the WebSocket transport variant",
          "Health-check tuning and key rotation (identical to the ethers adapter)",
        ],
      },
    ],
  },

  // ----------------------------------------------------------------- /docs/web3py
  {
    slug: "web3py",
    title: "web3.py middleware adapter",
    description:
      "A web3.py middleware that routes calls across a Failband band. In progress; the routing and health-check behavior matches the rest of the library.",
    body: [
      {
        type: "prose",
        md: "The web3.py adapter injects Failband's routing and health-check logic into a web3.py provider stack as a middleware. You build a `Web3` instance as usual, inject `failband_middleware`, and point it at a list of provider URLs and keys. Calls route across the band, eject a degrading provider, and probe it back in, with the same ranking rule (highest block height, then latency, then cost) as the TypeScript library.",
      },
      {
        type: "prose",
        md: "The shape it takes is below. The full guide (async `web3.py`, the `eth_getLogs` chunking middleware, and key rotation config) is being written.",
      },
      { type: "code", snippetId: "web3py-preview-py" },
      {
        type: "in-progress",
        orientation:
          "This page is written and expanding. The middleware works today; the reference-grade guide below is in progress. The routing, health-check, and adaptive getLogs behavior is identical to the rest of the library, so the getLogs guide and the configuration sections apply directly while this page fills in.",
        outline: [
          "pip install failband and the web3.py version matrix",
          "Building failband_middleware and injecting it into a Web3 instance",
          "Async web3.py (AsyncWeb3) support",
          "The eth_getLogs chunking middleware for Python backfills",
          "Health-check thresholds, probe intervals, and key rotation",
        ],
      },
    ],
  },

  // -------------------------------------------------------------- /docs/reference
  {
    slug: "reference",
    title: "API reference",
    description:
      "Method and configuration reference for the Failband client. In progress; a short shell with example entries while the full table set is written.",
    body: [
      {
        type: "prose",
        md: "The full API reference documents every public method, configuration option, and event on the Failband client. The core interface is stable as of `v0.7`, and the Python bindings mirror the TypeScript API one to one. Below are two example entries in the format the finished reference uses: a method signature in mono with a one-line description, then the configuration options.",
      },
      { type: "heading", id: "example-entries", text: "Example entries", level: 2 },
      {
        type: "table",
        columns: ["Method", "Returns", "Description"],
        rows: [
          ["createBand(config)", "Band", "Constructs a band from a BandConfig. The entry point."],
          ["band.call(method, params?)", "Promise<unknown>", "Routes a JSON-RPC call through the band with failover."],
          ["band.getHealth()", "BandHealth", "Current per-provider status, block height, and latency."],
          ["band.eject(providerId)", "void", "Manually pulls a provider out of rotation."],
          ["band.probe(providerId)", "Promise<boolean>", "Health-checks an ejected provider; true if it can rejoin."],
        ],
        caption: "A sample of the FailbandClient surface, in the format the full reference uses.",
      },
      {
        type: "table",
        columns: ["BandConfig option", "Type", "Default"],
        rows: [
          ["providers", "ProviderConfig[]", "(required)"],
          ["healthCheck.interval", "number (ms)", "10000"],
          ["healthCheck.timeout", "number (ms)", "3000"],
          ["healthCheck.blockLagThreshold", "number (blocks)", "3"],
          ["keyRotation", '"round-robin" | "off"', '"round-robin"'],
          ["cache.ttl", "number (ms)", "0 (off)"],
        ],
        caption: "The BandConfig options, with their types and defaults.",
      },
      {
        type: "in-progress",
        orientation:
          "This page is written and expanding. The two tables above are real and current; the full per-method reference, the event catalog (provider.degraded, provider.ejected, provider.recovered), and the Python binding signatures are being written. Until they land, the Quickstart and adapter pages document the same options in worked context.",
        outline: [
          "FailbandClient: constructor, call, getHealth, eject, probe, on",
          "BandConfig: providers, weights, healthCheck, keyRotation, cache",
          "ProviderConfig: url, keys, weight, blockHeightTolerance",
          "HealthCheckConfig: interval, timeout, blockLagThreshold",
          "Events: provider.degraded, provider.ejected, provider.recovered",
          "Python bindings: the failband Python API, mirroring this surface",
        ],
      },
    ],
  },
];

// ---------------------------------------------------------------------------
// Code snippets (shared between docs and blog)
// ---------------------------------------------------------------------------

export const codeSnippets: CodeSnippet[] = [
  // Shared install chips (also consumed by Home and Library)
  {
    id: "install-npm",
    language: "bash",
    label: "npm",
    code: "npm i failband",
  },
  {
    id: "install-pip",
    language: "bash",
    label: "pip",
    code: "pip install failband",
  },

  // Blog: the Blast post-mortem's hard-coded-vs-band contrast.
  {
    id: "blast-hardcoded-vs-band-ts",
    language: "typescript",
    filename: "providers.ts",
    code: [
      "// Fragile: one hard-coded endpoint. When this provider stops,",
      "// every call site below it goes dark, on the provider's schedule.",
      'import { JsonRpcProvider } from "ethers";',
      "",
      'const provider = new JsonRpcProvider("https://eth.blastapi.io/" + KEY);',
      "const tip = await provider.getBlockNumber(); // <- nothing to fall back to",
      "",
      "// Resilient: a band of providers behind one client. Dropping a dead",
      "// provider is a one-line edit to the list, not a weekend migration.",
      'import { createBand, FailbandProvider } from "failband";',
      "",
      "const band = createBand({",
      "  providers: [",
      '    { id: "alchemy", url: "https://eth-mainnet.g.alchemy.com/v2/", keys: [process.env.ALCHEMY_KEY!] },',
      '    { id: "drpc",    url: "https://lb.drpc.org/ogrpc?network=ethereum&dkey=", keys: [process.env.DRPC_KEY!] },',
      '    { id: "grove",   url: "https://eth.rpc.grove.city/v1/", keys: [process.env.GROVE_KEY!] },',
      "  ],",
      "});",
      "",
      "const resilient = new FailbandProvider(band);",
      "const tipFromBand = await resilient.getBlockNumber(); // routes around any dead provider",
    ].join("\n"),
  },

  // Quickstart
  {
    id: "qs-band-config-ts",
    language: "typescript",
    filename: "band.ts",
    code: `import { createBand } from "failband";

// A band is a list of providers. failband ranks the healthy ones by
// highest block height, then lowest latency, then lowest cost-per-request.
export const band = createBand({
  providers: [
    {
      id: "alchemy",
      url: "https://eth-mainnet.g.alchemy.com/v2/",
      keys: [process.env.ALCHEMY_KEY!],
      weight: 3,
    },
    {
      id: "drpc",
      url: "https://lb.drpc.org/ogrpc?network=ethereum&dkey=",
      keys: [process.env.DRPC_KEY!],
      weight: 2,
    },
    {
      id: "grove",
      url: "https://eth.rpc.grove.city/v1/",
      keys: [process.env.GROVE_KEY!],
      weight: 2,
    },
  ],
  healthCheck: {
    interval: 10_000,        // probe cadence, ms
    timeout: 3_000,          // a slower answer than this counts as a miss
    blockLagThreshold: 3,    // eject if a provider falls 3+ blocks behind tip
  },
});`,
  },
  {
    id: "qs-first-call-ts",
    language: "typescript",
    filename: "index.ts",
    code: `import { band } from "./band";

// You call the band, not a provider. The answer comes from the
// top-ranked healthy provider.
const blockNumber = await band.call("eth_blockNumber");
console.log("tip:", parseInt(blockNumber, 16)); // e.g. 20,918,447

// If that provider had returned a 429 or timed out, failband would have
// ejected it, rerouted to the next healthy provider, and probed it back
// in. Your call site never sees the 429; it sees the result.`,
  },

  // ethers.js (v6)
  {
    id: "ethers-install",
    language: "bash",
    code: "npm i failband ethers",
  },
  {
    id: "ethers-adapter-ts",
    language: "typescript",
    filename: "provider.ts",
    code: `import { Contract } from "ethers";
import { createBand, FailbandProvider } from "failband";

const band = createBand({
  providers: [
    { id: "alchemy", url: "https://eth-mainnet.g.alchemy.com/v2/", keys: [process.env.ALCHEMY_KEY!] },
    { id: "drpc",    url: "https://lb.drpc.org/ogrpc?network=ethereum&dkey=", keys: [process.env.DRPC_KEY!] },
    { id: "grove",   url: "https://eth.rpc.grove.city/v1/", keys: [process.env.GROVE_KEY!] },
  ],
  healthCheck: { interval: 10_000, timeout: 3_000, blockLagThreshold: 3 },
});

// Drop-in: FailbandProvider is shaped like ethers' FallbackProvider.
// Hand it to anything that takes an ethers Provider.
export const provider = new FailbandProvider(band);

// Existing call sites do not change.
const tip = await provider.getBlockNumber();
const bal = await provider.getBalance("vitalik.eth");

// A contract bound to the band fails over transparently too.
const usdc = new Contract(
  "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
  ["function balanceOf(address) view returns (uint256)"],
  provider,
);
const held = await usdc.balanceOf("0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045");`,
  },
  {
    id: "ethers-health-ts",
    language: "typescript",
    filename: "band.ts",
    code: `const band = createBand({
  providers: [
    { id: "alchemy", url: "https://eth-mainnet.g.alchemy.com/v2/", keys: [process.env.ALCHEMY_KEY!] },
    { id: "drpc",    url: "https://lb.drpc.org/ogrpc?network=ethereum&dkey=", keys: [process.env.DRPC_KEY!] },
  ],
  healthCheck: {
    interval: 10_000,        // re-probe every 10s
    timeout: 3_000,          // an answer slower than 3s is a miss
    blockLagThreshold: 3,    // eject a provider 3+ blocks behind the band's best
    eject: {
      on: ["429", "timeout", "falling-behind"],
      after: 3,              // consecutive misses before the breaker trips
      probeBackAfter: 30_000, // re-admit window once it looks healthy again
    },
  },
});

// Watch the breaker fire without polling.
band.on("provider.ejected", ({ id, reason }) => {
  console.warn(\`ejected \${id}: \${reason}; rerouted to next healthy provider\`);
});`,
  },
  {
    id: "ethers-keyrotation-ts",
    language: "typescript",
    filename: "band.ts",
    code: `const band = createBand({
  providers: [
    {
      id: "alchemy",
      url: "https://eth-mainnet.g.alchemy.com/v2/",
      // Several keys for one provider: failband rotates across them, so a
      // single key's rate limit is not the whole provider's ceiling.
      keys: [
        process.env.ALCHEMY_KEY_A!,
        process.env.ALCHEMY_KEY_B!,
        process.env.ALCHEMY_KEY_C!,
      ],
      keyRotation: "round-robin", // a 429'd key parks for a cool-down, then rotates back
    },
  ],
});`,
  },

  // Adaptive getLogs (the load-bearing guide)
  {
    id: "getlogs-adaptive-ts",
    language: "typescript",
    filename: "backfill.ts",
    code: [
      'import { band } from "./band";',
      "",
      "const USDC = \"0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48\";",
      "const TRANSFER =",
      "  \"0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef\";",
      "",
      "// Walk a range in chunks, halving any chunk that hits the 10,000-log cap.",
      "async function scan(from: number, to: number) {",
      "  let cursor = from;",
      "  let span = 2_000; // start at the provider's block-range cap",
      "",
      "  while (cursor <= to) {",
      "    const end = Math.min(cursor + span - 1, to);",
      "    try {",
      "      const logs = await band.call(\"eth_getLogs\", [{",
      "        address: USDC,",
      "        topics: [TRANSFER],",
      "        fromBlock: \"0x\" + cursor.toString(16),",
      "        toBlock: \"0x\" + end.toString(16),",
      "      }]);",
      "",
      "      await processBatch(logs);",
      "      await saveCheckpoint(end); // durably commit the last processed block",
      "      cursor = end + 1;",
      "      span = Math.min(span * 2, 2_000); // widen again on a sparse window",
      "    } catch (err) {",
      "      if (isCapError(err)) {",
      "        span = Math.max(1, Math.floor(span / 2)); // halve and retry the same cursor",
      "        continue;",
      "      }",
      "      throw err;",
      "    }",
      "  }",
      "}",
      "",
      "// The two caps failband retries on: the verbatim log-count error and",
      "// the 2,000-block range rejection.",
      "function isCapError(err: unknown): boolean {",
      "  const msg = String((err as { message?: string })?.message ?? err);",
      "  return (",
      "    msg.includes(\"more than 10000 results\") ||",
      "    msg.includes(\"exceeds the 2000 block range\")",
      "  );",
      "}",
      "",
      "// Ethereum mainnet, ~18.9M to ~21M.",
      "await scan(18_994_000, 20_918_447);",
    ].join("\n"),
  },
  {
    id: "getlogs-resume-ts",
    language: "typescript",
    filename: "resume.ts",
    code: [
      'import { band } from "./band";',
      "",
      "// A crash costs minutes, not a day: resume from the saved checkpoint,",
      "// not from genesis.",
      "async function backfill(from: number, to: number) {",
      "  const checkpoint = await loadCheckpoint(); // e.g. 18,994,201",
      "  const start = checkpoint ? checkpoint + 1 : from;",
      "",
      "  if (checkpoint) {",
      "    console.log(",
      "      \"resuming backfill from checkpoint block \" +",
      "      checkpoint.toLocaleString(),",
      "    );",
      "  }",
      "  await scan(start, to);",
      "}",
      "",
      "// failband ships the checkpoint helpers, or bring your own store",
      "// (a Postgres row, a Redis key, a file). saveCheckpoint runs after each",
      "// committed chunk; loadCheckpoint returns the last durable block or null.",
      "await backfill(18_994_000, 20_918_447);",
    ].join("\n"),
  },

  // Self-host playbook
  {
    id: "selfhost-provision-sh",
    language: "bash",
    filename: "provision.sh",
    code: `# Run as root over your first SSH session to the new box.

# 1. A non-root user with sudo.
adduser --disabled-password --gecos "" failband
usermod -aG sudo failband
mkdir -p /home/failband/.ssh
cp ~/.ssh/authorized_keys /home/failband/.ssh/
chown -R failband:failband /home/failband/.ssh
chmod 700 /home/failband/.ssh && chmod 600 /home/failband/.ssh/authorized_keys

# 2. Lock SSH to keys only.
sed -i 's/^#\\?PasswordAuthentication.*/PasswordAuthentication no/' /etc/ssh/sshd_config
sed -i 's/^#\\?PermitRootLogin.*/PermitRootLogin no/' /etc/ssh/sshd_config
systemctl restart ssh

# 3. Firewall: SSH in, JSON-RPC only from your backend's IP. Never public.
ufw allow OpenSSH
ufw allow from 203.0.113.10 to any port 8545 proto tcp   # <- your backend
ufw --force enable`,
  },
  {
    id: "selfhost-geth-sh",
    language: "bash",
    filename: "geth.service",
    code: `# Install Geth (Ubuntu).
sudo add-apt-repository -y ppa:ethereum/ethereum
sudo apt-get update && sudo apt-get install -y ethereum

# /etc/systemd/system/geth.service
[Unit]
Description=Geth Execution Client
After=network-online.target

[Service]
User=failband
ExecStart=/usr/bin/geth \\
  --http \\
  --http.addr 127.0.0.1 \\
  --http.api eth,net,web3 \\
  --http.port 8545 \\
  --syncmode snap \\
  --authrpc.jwtsecret /home/failband/jwt.hex
Restart=on-failure

[Install]
WantedBy=multi-user.target

# Enable, start, and watch it sync to tip.
sudo systemctl daemon-reload
sudo systemctl enable --now geth
journalctl -u geth -f   # watch "Imported new chain segment" reach the tip`,
  },
  {
    id: "selfhost-config-ts",
    language: "typescript",
    filename: "band.ts",
    code: `import { createBand } from "failband";

export const band = createBand({
  providers: [
    // Your node: highest weight (highest block, lowest latency, $0 per request).
    {
      id: "self-hosted",
      url: "http://10.0.0.5:8545", // private interface, not the public IP
      keys: [],                    // your own node needs no key
      weight: 4,
    },
    // Managed providers stay in the band as fallback.
    {
      id: "alchemy",
      url: "https://eth-mainnet.g.alchemy.com/v2/",
      keys: [process.env.ALCHEMY_KEY!],
      weight: 2,
    },
    {
      id: "drpc",
      url: "https://lb.drpc.org/ogrpc?network=ethereum&dkey=",
      keys: [process.env.DRPC_KEY!],
      weight: 1,
    },
  ],
  healthCheck: {
    interval: 10_000,
    timeout: 3_000,
    blockLagThreshold: 3, // if the node lags (maintenance, resync), eject it automatically
  },
});`,
  },

  // Stub previews (short, correct, real)
  {
    id: "viem-preview-ts",
    language: "typescript",
    filename: "client.ts",
    code: `import { createPublicClient } from "viem";
import { mainnet } from "viem/chains";
import { createBand, failbandTransport } from "failband/viem";

const band = createBand({
  providers: [
    { id: "alchemy", url: "https://eth-mainnet.g.alchemy.com/v2/", keys: [process.env.ALCHEMY_KEY!] },
    { id: "drpc",    url: "https://lb.drpc.org/ogrpc?network=ethereum&dkey=", keys: [process.env.DRPC_KEY!] },
  ],
});

// Swap your transport; createPublicClient does not otherwise change.
export const client = createPublicClient({
  chain: mainnet,
  transport: failbandTransport(band),
});

const tip = await client.getBlockNumber(); // routes through the band`,
  },
  {
    id: "web3py-preview-py",
    language: "python",
    filename: "client.py",
    code: `from web3 import Web3
from failband import create_band, failband_middleware

band = create_band(providers=[
    {"id": "alchemy", "url": "https://eth-mainnet.g.alchemy.com/v2/", "keys": [ALCHEMY_KEY]},
    {"id": "drpc",    "url": "https://lb.drpc.org/ogrpc?network=ethereum&dkey=", "keys": [DRPC_KEY]},
])

w3 = Web3(Web3.HTTPProvider("https://eth-mainnet.g.alchemy.com/v2/"))
# Inject the middleware; existing w3 calls route across the band.
w3.middleware_onion.inject(failband_middleware(band), layer=0)

tip = w3.eth.block_number  # served by the top-ranked healthy provider`,
  },
];

// ---------------------------------------------------------------------------
// About (briefs/about.md)
// ---------------------------------------------------------------------------

export const founders: Founder[] = [
  {
    id: "priya",
    name: "Priya Nandakumar",
    role: "Co-founder",
    ownership: "Routing and health-check core; hardening engagements",
    bio: "Former backend lead at a mid-size NFT marketplace, Priya carried the 3 a.m. pager for two years before building the first version of failband's routing core on a weekend after the third provider outage in a month. She owns the library's failover logic and most of the Hardening engagements.",
    location: "Lisbon",
    onwardLabel: "Start a Hardening engagement",
    onwardHref: "/contact?tier=hardening",
  },
  {
    id: "tomas",
    name: "Tomas Reinholt",
    role: "Co-founder",
    ownership: "Node playbooks; gateway infrastructure",
    bio: "Ex-telco network engineer who moved into crypto infrastructure. Tomas provisioned the first Hetzner node for the DeFi analytics shop that became failband's second use case. He owns the self-hosted-node playbooks and the Gateway's infrastructure.",
    location: "Bristol",
    onwardLabel: "Read the self-host playbook",
    onwardHref: "/docs/self-host",
  },
  {
    id: "wesley",
    name: "Wesley Okonkwo",
    role: "Co-founder",
    ownership: "SDK adapters; documentation; CLI",
    bio: "Developer-experience engineer, former open-source maintainer. Wesley wrote the ethers.js and viem adapters and owns the docs. His rule: if a new user cannot integrate failband in an afternoon from the docs alone, the docs are broken.",
    location: "Toronto",
    onwardLabel: "Read the docs",
    onwardHref: "/docs",
  },
  {
    id: "marit",
    name: "Marit Halvorsen",
    role: "Co-founder",
    ownership: "Cost and quota audits; consulting",
    bio: "The one who reads the invoices. Marit built the CU-cost audit process after watching an indexer team's provider bill double three months in a row because of naive eth_getLogs calls. She runs the cost-and-quota audits and the consulting side.",
    location: "Lisbon",
    onwardLabel: "Start a Cost Audit",
    onwardHref: "/contact?tier=audit",
  },
];

// ---------------------------------------------------------------------------
// Pricing (briefs/pricing.md)
// ---------------------------------------------------------------------------

export const pricingTiers: PricingTier[] = [
  {
    id: "hardening",
    name: "RPC Resilience Hardening",
    price: "$1,500 to $3,500",
    forWho:
      "A solo dev or team running on one provider, firefighting 429s and looking for a tested fix.",
    inScope: [
      "Multi-provider failover deployed into your existing backend",
      "Active health checks (block height, latency, 429-rate)",
      "Retry and back-off for ethers.js, viem, and web3.py",
      "Adaptive getLogs chunking with resumable backfills",
    ],
    deliverable:
      "A tested failover band in your existing backend, not a box that boots.",
    cta: "Start an engagement",
    ctaHref: "/contact?tier=hardening",
  },
  {
    id: "audit",
    name: "Self-Hosted Node and Cost Audit",
    price: "$2,500 to $5,000",
    forWho:
      "An indexer or analytics team whose provider bill has jumped and may have crossed the self-host line.",
    inScope: [
      "Hetzner or Contabo dedicated node provisioned",
      "Quota and CU-spend audit against your real invoices",
      "Current bill benchmarked against flat-rate and self-hosted options",
      "ROI crossover identified with a written benchmark",
    ],
    deliverable:
      "A provisioned node plus a written cost benchmark with a clear crossover; ROI once spend crosses $80 to $150/mo.",
    cta: "Start the Cost Audit",
    ctaHref: "/contact?tier=audit",
  },
  {
    id: "retainer",
    name: "Reliability on Call",
    price: "$500 to $1,500 / month",
    forWho:
      "A solo dev, indexer, or bot operator who wants an engineer on call who already knows their band.",
    inScope: [
      "An on-call engineer who knows your band and your stack",
      "Help when a provider changes limits, shuts down, or degrades",
      "Priority response on incidents during your hours",
    ],
    deliverable:
      "Continuity: someone who already knows your setup is available at 3 a.m.",
    cta: "Start the retainer",
    ctaHref: "/contact?tier=retainer",
  },
];

export const providerCostRows: ProviderCostRow[] = [
  { id: "drpc", provider: "dRPC", billingModel: "flat per-M", priceDisplay: "$6 / 1M", note: "flat 20 CU/req as of June 2, 2025" },
  { id: "grove", provider: "Grove (Pocket Network)", billingModel: "flat per-M", priceDisplay: "$1 / 1M promo ($5 / 1M in 2026)", note: "promo pricing active now" },
  { id: "goldsky", provider: "Goldsky Edge", billingModel: "flat per-M", priceDisplay: "$5 / 1M", note: "managed eRPC endpoint" },
  { id: "failband-gateway", provider: "Failband Gateway", billingModel: "flat per-M", priceDisplay: "$5 / 1M", note: "failover + health checks + key rotation + adaptive getLogs", isReference: true },
  { id: "setup-gig", provider: "Node setup (one-time)", billingModel: "one-time", priceDisplay: "$75 to $300", note: "Hetzner or Contabo provisioning" },
  { id: "dedicated-node", provider: "Dedicated node (running)", billingModel: "monthly", priceDisplay: "$50 to $300 / mo", note: "Hetzner AX41 ~$50, Contabo VPS M ~$40" },
  { id: "managed-api", provider: "Production RPC API (managed)", billingModel: "monthly", priceDisplay: "$50 to $500 / mo", note: "Alchemy, QuickNode, Chainstack paid plans" },
];

// ---------------------------------------------------------------------------
// Library + Home (RepoStats, Testimonials, Capabilities)
// ---------------------------------------------------------------------------

export const repoStats: RepoStats = {
  stars: 2_847,
  version: "0.7.2",
  license: "MIT",
  latestRelease: {
    version: "0.7.2",
    summary: "Add Solana provider adapter; fix blockLagThreshold check in probe-back-in loop.",
    date: "2026-05-28",
  },
};

export const testimonials: Testimonial[] = [
  {
    id: "testimonial-indexer",
    engineerName: "S. Park",
    roleCompanyType: "indexer team lead, mid-size DeFi analytics shop",
    outcome:
      "Provider bill dropped from $3,200 to $640/mo after the Cost Audit identified 84% of CU spend coming from naive getLogs calls. Backfill stopped restarting from genesis.",
  },
  {
    id: "testimonial-bot",
    engineerName: "A. Eriksen",
    roleCompanyType: "solo bot operator, arbitrage and liquidation",
    outcome:
      "Three providers, zero downtime during the QuickNode degradation on 2026-06-09. The band rerouted in under 2 probe cycles; I saw it in the status console and went back to sleep.",
  },
];

export const capabilities: Capability[] = [
  {
    id: "failover",
    headline: "Multi-provider failover with highest-block health checks",
    mechanism:
      "Rank healthy providers by highest block height, then lowest latency, then lowest cost-per-request. Eject on 429, timeout, or block-lag via a circuit breaker. Probe back in on a configurable interval.",
    diagramId: "failover-band-schematic",
  },
  {
    id: "key-rotation",
    headline: "Key rotation",
    mechanism:
      "Rotate across multiple API keys per provider so a single key's rate limit is not the whole provider's ceiling.",
    diagramId: "key-rotation-schematic",
  },
  {
    id: "adaptive-getlogs",
    headline: "Adaptive getLogs chunking with resumable backfills",
    mechanism:
      'Automatic block-range chunking that halves the range the moment a provider returns "more than 10000 results" or a block-range-too-wide error. Checkpoints progress so a crashed indexer resumes at the last block, not from genesis.',
    diagramId: "getlogs-chunker-schematic",
  },
  {
    id: "caching",
    headline: "Response caching",
    mechanism:
      "Cache idempotent reads to cut CU spend on repeated calls. eth_getLogs costs 75-plus CU/call versus 5 for eth_chainId; caching the frequent reads is often the single highest-ROI change.",
    diagramId: "cache-schematic",
  },
];

// ---------------------------------------------------------------------------
// Gateway (briefs/gateway.md)
// ---------------------------------------------------------------------------

export const gatewayMetrics: GatewayMetrics = {
  requestVolumeTotal: 42_300_000,
  spendThisMonth: 211.5, // 42.3M * $5 / 1M
  bandHealth: providers,
  recentRequests: [
    { id: "r1", provider: "self-hosted-hetzner", method: "eth_blockNumber", outcome: "success", latencyMs: 29, cuCost: 5 },
    { id: "r2", provider: "alchemy", method: "eth_getLogs", outcome: "success", latencyMs: 44, cuCost: 75 },
    { id: "r3", provider: "drpc", method: "eth_getBalance", outcome: "failover", latencyMs: 0, cuCost: 0 },
    { id: "r4", provider: "grove", method: "eth_getBalance", outcome: "success", latencyMs: 71, cuCost: 20 },
    { id: "r5", provider: "quicknode", method: "eth_call", outcome: "success", latencyMs: 52, cuCost: 20 },
    { id: "r6", provider: "self-hosted-hetzner", method: "eth_getLogs", outcome: "success", latencyMs: 31, cuCost: 75 },
  ],
  lastUpdated: new Date().toISOString(),
};
