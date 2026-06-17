// lib/data/types.ts
// Domain types for Failband, derived from briefs/*.md and PRODUCT.md.
// No `any`. No stub types. Every field is grounded in the brief canon.

// ---------------------------------------------------------------------------
// Shared primitives
// ---------------------------------------------------------------------------

/** Founder identifier union. Names are fixed canon (PRODUCT.md / briefs/about.md). */
export type FounderId = "priya" | "tomas" | "wesley" | "marit";

/** Compact founder reference (used as `author` on blog posts). */
export interface FounderRef {
  id: FounderId;
  name: string;
}

/** Full founder record for /about (briefs/about.md). */
export interface Founder {
  id: FounderId;
  name: string;
  role: string;
  ownership: string;
  bio: string;
  location: string;
  onwardLabel?: string;
  onwardHref?: string;
}

// ---------------------------------------------------------------------------
// Status console types (briefs/status.md)
// ---------------------------------------------------------------------------

export type ProviderStatus = "healthy" | "degraded" | "ejected" | "probing";

export type TimeWindow = "24h" | "7d" | "90d";

/** A single point in a time series (for sparklines). */
export interface LatencyPoint {
  t: string; // ISO timestamp
  value: number; // ms for latency series; 0-100 for uptime series
}

/** Per-window latency series for a provider. */
export interface LatencySeries {
  "24h": LatencyPoint[];
  "7d": LatencyPoint[];
  "90d": LatencyPoint[];
}

/** Per-window uptime figures. */
export interface UptimeByWindow {
  "24h": number; // percentage e.g. 99.94 (never 100)
  "7d": number;
  "90d": number;
}

/** One RPC provider in the failover band. */
export interface Provider {
  id: string;
  name: string; // mono display name e.g. "dRPC", "self-hosted-hetzner"
  status: ProviderStatus;
  blockHeight: number; // ~18.9M to ~21M mainnet range
  p50Ms: number; // current p50 latency
  p99Ms: number; // current p99 latency
  p50Series: LatencySeries;
  p99Series: LatencySeries;
  rpsCurrent: number; // 0 for ejected providers
  errorRate429: number; // fraction e.g. 0.061 = 6.1%
  uptime: UptimeByWindow;
  costPerReqNote: string; // e.g. "20 CU/req flat, $6/M"
  note?: string; // short operational note e.g. "probing back in"
}

/** Band-composite health metrics. */
export interface BandHealth {
  uptime: UptimeByWindow;
  rpsCurrent: number;
  errorRate429: number;
  availabilitySeries: LatencySeries;
  lastUpdated: string; // ISO timestamp
}

/** A single incident entry (briefs/status.md incident model). */
export interface Incident {
  id: string;
  startedAt: string; // ISO timestamp
  resolvedAt: string | null; // null = open
  severity: "DEGRADED" | "EJECTED" | "RESOLVED" | "PROBING";
  provider: string; // provider id
  summary: string; // 1-2 sentence procedural description
}

// ---------------------------------------------------------------------------
// Blog types (briefs/blog.md)
// ---------------------------------------------------------------------------

export type BlogTag =
  | "failover"
  | "getLogs"
  | "cost"
  | "incident"
  | "429"
  | "routing"
  | "key-rotation"
  | "backfill"
  | "architecture"
  | "self-host"
  | "status";

export type BlogPostStatus = "full" | "short" | "in-progress";

/** Individual content blocks that make up a blog article body. */
export type BlogBlock =
  | { type: "prose"; md: string }
  | { type: "heading"; id: string; text: string; level: 2 | 3 | 4 }
  | { type: "code"; snippetId: string }
  | { type: "diagram"; diagramId: string; caption?: string }
  | { type: "quote"; text: string; attribution?: string }
  | {
      type: "table";
      columns: string[];
      rows: (string | number)[][];
      caption?: string;
    }
  | { type: "stub-notice"; outline?: string[] };

/** Full blog post record (index entry + article). */
export interface BlogPost {
  slug: string;
  title: string;
  dek: string;
  author: FounderRef;
  date: string; // ISO date e.g. "2025-10-28"
  readingTime: number; // minutes, computed ~200 wpm
  tags: BlogTag[];
  status: BlogPostStatus;
  body: BlogBlock[];
  onward?: { label: string; href: string };
}

// ---------------------------------------------------------------------------
// Docs types (briefs/docs.md)
// ---------------------------------------------------------------------------

/** A copyable code snippet shared across docs and blog surfaces. */
export interface CodeSnippet {
  id: string;
  language: "bash" | "typescript" | "python" | "jsonc" | "text";
  label?: string;
  filename?: string;
  code: string; // raw source, the exact copyable text
}

/** Individual content blocks in a doc page body. */
export type DocBlock =
  | { type: "prose"; md: string }
  | { type: "heading"; id: string; text: string; level: 2 | 3 | 4 }
  | { type: "code"; snippetId: string }
  | { type: "callout"; variant: "info" | "warning" | "error"; md: string }
  | { type: "checklist"; items: string[] }
  | {
      type: "table";
      columns: string[];
      rows: (string | number)[][];
      caption?: string;
    }
  | { type: "in-progress"; orientation: string; outline?: string[] };

/** A single doc page (one per route under /docs). */
export interface DocPage {
  slug: string;
  title: string;
  description: string;
  body: DocBlock[];
}

/** A section within a doc page (for in-page anchor nav). */
export interface DocSection {
  id: string;
  text: string;
  level: 2 | 3 | 4;
}

/** A single item in the left-nav tree. */
export interface DocsNavItem {
  slug: string;
  title: string;
  inProgress?: boolean;
}

/** A group in the left-nav tree (Getting Started, SDK Adapters, etc.). */
export interface DocsNavGroup {
  label: string;
  items: DocsNavItem[];
}

// ---------------------------------------------------------------------------
// Pricing types (briefs/pricing.md)
// ---------------------------------------------------------------------------

export type PricingTierId = "hardening" | "audit" | "retainer";

/** One of the three consulting service tiers. */
export interface PricingTier {
  id: PricingTierId;
  name: string;
  price: string; // canonical display string e.g. "$1,500 to $3,500"
  forWho: string;
  inScope: string[];
  deliverable: string;
  cta: string; // button label
  ctaHref: string;
}

/** A row in the provider cost-comparison table. */
export interface ProviderCostRow {
  id: string;
  provider: string;
  billingModel: string; // e.g. "flat per-M" | "metered CU" | "setup" | "monthly"
  priceDisplay: string; // e.g. "$6 / 1M" | "$50 to $300 / mo"
  note?: string;
  isReference?: boolean; // true for the Failband Gateway row
}

// ---------------------------------------------------------------------------
// Contact / intake types (briefs/contact.md)
// ---------------------------------------------------------------------------

export type IntakeTier = PricingTierId | "gateway" | "not-sure";

export type IntakeProvider =
  | "alchemy"
  | "drpc"
  | "grove"
  | "quicknode"
  | "chainstack"
  | "goldsky"
  | "self-hosted"
  | "other";

export type IntakeSpendBand =
  | "under-80"
  | "80-150"
  | "150-500"
  | "500-plus"
  | "not-sure";

export type IntakeChain =
  | "ethereum"
  | "base"
  | "arbitrum"
  | "solana"
  | "other";

export type IntakeLibrary = "ethers" | "viem" | "web3py" | "other" | "not-sure";

export type IntakeWorkload = "dapp" | "indexer" | "bot" | "other";

/** Submitted engagement intake form data. */
export interface EngagementIntake {
  tier: IntakeTier;
  providers: IntakeProvider[];
  providerOther?: string;
  spendBand: IntakeSpendBand;
  chains: IntakeChain[];
  library: IntakeLibrary;
  workload: IntakeWorkload;
  description: string; // the free-text "stack and pain" field
}

// ---------------------------------------------------------------------------
// Home / Library types (briefs/home.md, briefs/library.md)
// ---------------------------------------------------------------------------

/** GitHub-style repo stats for the failband library. */
export interface RepoStats {
  stars: number; // 2000-4000 range
  version: string; // e.g. "0.7.2"
  license: "MIT";
  latestRelease: { version: string; summary: string; date: string };
}

/** A testimonial / concrete adoption note from an engineer. */
export interface Testimonial {
  id: string;
  engineerName: string;
  roleCompanyType: string; // e.g. "indexer team lead, mid-size DeFi analytics shop"
  outcome: string; // specific, checkable, no vague praise
}

/** A product capability of the failband library (for /library). */
export interface Capability {
  id: string;
  headline: string;
  mechanism: string; // the "how" in concrete operational terms
  diagramId?: string; // references a crafted SVG schematic
}

// ---------------------------------------------------------------------------
// Gateway types (briefs/gateway.md)
// ---------------------------------------------------------------------------

/** The dashboard preview metrics for the Gateway /gateway page. */
export interface GatewayMetrics {
  requestVolumeTotal: number; // e.g. 42_300_000 for "42.3M"
  spendThisMonth: number; // dollars, computed from volume * $5/M
  bandHealth: Provider[]; // subset or full band from status data
  recentRequests: GatewayRequestEntry[];
  lastUpdated: string; // ISO timestamp
}

/** A single entry in the recent-requests strip on the gateway dashboard preview. */
export interface GatewayRequestEntry {
  id: string;
  provider: string; // mono name
  method: string; // e.g. "eth_getLogs"
  outcome: "success" | "retry" | "failover" | "error";
  latencyMs: number;
  cuCost: number; // compute units, e.g. 75 for eth_getLogs
}
