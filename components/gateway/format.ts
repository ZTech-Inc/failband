// Gateway dashboard-preview formatters + deterministic series.
// Pure, deterministic, mono-friendly. The preview is a representative STATIC
// snapshot (briefs/gateway.md section 6 state 1), so every figure here is a
// fixed function of the snapshot data, never a live feed and never random.
//
// DETERMINISM matters: the volume sparkline renders inside the client Sparkline
// primitive, so its series must be identical on the server and the first client
// paint or React will warn about a hydration mismatch. The seed file's own
// status sparklines use Math.random (they are status-page series the operator
// console only renders client-side); the Gateway preview cannot reuse those for
// the volume figure, so it derives its own stable series from a fixed seed here.

import type { LatencyPoint, GatewayRequestEntry } from "@/lib/data/types";

/**
 * A pragmatic, conservative email check shared by the server action and the
 * client form so validation stays in sync without a "use server" file exporting
 * a non-async value (which Next.js 16 forbids).
 */
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** The flat Gateway rate, in dollars per 1,000,000 requests. Canon: $5 / 1M. */
export const RATE_PER_MILLION = 5;

/** The plausible endpoint host used consistently across the page (brief 8). */
export const ENDPOINT_URL = "https://gateway.failband.dev/v1/eth";

/**
 * Request volume as a compact mono figure, e.g. 42_300_000 -> "42.3M".
 * Honest small-fleet-to-mid range; one decimal at the M scale, no fake precision.
 */
export function fmtRequestsCompact(n: number): string {
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(2)}B`;
  if (n >= 1_000_000) {
    const m = n / 1_000_000;
    // one decimal, but drop a trailing .0 so 42.0M reads as 42M
    const s = m.toFixed(1);
    return `${s.endsWith(".0") ? s.slice(0, -2) : s}M`;
  }
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toLocaleString("en-US");
}

/** Full request count with separators, e.g. "42,300,000 requests". */
export function fmtRequestsFull(n: number): string {
  return n.toLocaleString("en-US");
}

/** This-month spend as USD with cents, e.g. 211.5 -> "$211.50". */
export function fmtSpend(dollars: number): string {
  return `$${dollars.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/**
 * Spend computed from a request count against the flat $5 / 1M rate. This is the
 * arithmetic made visible on the instrument so the price is concrete; it must
 * agree with the seeded spendThisMonth (42.3M * $5 / 1M = $211.50).
 */
export function spendFor(requests: number): number {
  return (requests / 1_000_000) * RATE_PER_MILLION;
}

/** CU cost as a mono figure, e.g. "75 CU". 0 stays "0 CU" (a rerouted call bills nothing here). */
export function fmtCU(cu: number): string {
  return `${cu.toLocaleString("en-US")} CU`;
}

/** Latency for a recent-requests row: "44 ms"; a rerouted (0 ms) call reads "rerouted". */
export function fmtLatency(ms: number): string {
  if (ms <= 0) return "rerouted";
  return `${ms.toLocaleString("en-US")} ms`;
}

/** The outcome vocabulary shown in the recent-requests strip. */
export type RequestOutcome = GatewayRequestEntry["outcome"];

/**
 * Outcome -> a short stamped word + the signal tone it reads in. "failover" is
 * the honest one: a call the band rerouted off the degraded provider. It is an
 * info-slate event (a reroute handled), not a red failure, consistent with the
 * status-console grammar where a reroute is the band working, not breaking.
 */
export const OUTCOME_META: Record<
  RequestOutcome,
  { label: string; tone: "green" | "amber" | "red" | "info" }
> = {
  success: { label: "ROUTED", tone: "green" },
  retry: { label: "RETRIED", tone: "amber" },
  failover: { label: "REROUTED", tone: "info" },
  error: { label: "ERROR", tone: "red" },
};

/**
 * A deterministic, gently varying volume series for the request-volume sparkline.
 * Derived from a fixed integer seed via a small LCG so it is identical on the
 * server and the client (no Math.random), and bounded so it reads as a plausible
 * recent-volume trend rather than noise. The series is the figure; the mono total
 * beside it is the readout.
 */
export function volumeSeries(seed: number, count = 24): LatencyPoint[] {
  // Tiny LCG (Numerical Recipes constants); deterministic from `seed`.
  let state = (seed % 2147483647) || 1;
  const next = () => {
    state = (state * 48271) % 2147483647;
    return state / 2147483647; // 0..1
  };
  // Anchor around a mid daily volume (~1.4M/day implies ~42M/mo) with a mild
  // upward drift so the trend reads as healthy growth, not a flat fake line.
  const base = 1.2; // millions/day
  const now = Date.UTC(2026, 5, 14, 9, 0, 0); // fixed reference (brand currentDate)
  return Array.from({ length: count }, (_, i) => {
    const drift = (i / (count - 1)) * 0.45; // gentle climb across the window
    const jitter = (next() - 0.5) * 0.28;
    const value = Math.max(0.4, base + drift + jitter);
    return {
      t: new Date(now - (count - 1 - i) * 3600_000).toISOString(),
      value: Math.round(value * 100) / 100, // millions/day, 2dp
    };
  });
}
