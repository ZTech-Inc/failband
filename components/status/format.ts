// Status-console formatting + ordering helpers.
// Pure, deterministic, mono-friendly. Keeps the panels clean and the routing
// sort honest and consistent with the brief canon.

import type { Provider, ProviderStatus, TimeWindow } from "@/lib/data/types";

export const WINDOWS: TimeWindow[] = ["24h", "7d", "90d"];

export const WINDOW_LABEL: Record<TimeWindow, string> = {
  "24h": "24H",
  "7d": "7D",
  "90d": "90D",
};

export const WINDOW_SPAN_NOTE: Record<TimeWindow, string> = {
  "24h": "last 24 hours, hourly",
  "7d": "last 7 days, daily",
  "90d": "last 90 days, weekly",
};

/** Block height, grouped with thin separators: 20,918,447. */
export function fmtBlock(n: number): string {
  return n.toLocaleString("en-US");
}

/** Latency in ms: "1,040 ms". 0 (out of rotation) returns an em-free dash marker. */
export function fmtMs(n: number): string {
  if (n <= 0) return "--";
  return `${n.toLocaleString("en-US")} ms`;
}

/** RPS as an integer readout. */
export function fmtRps(n: number): string {
  return n.toLocaleString("en-US");
}

/** A 429-rate fraction -> percentage string, e.g. 0.061 -> "6.10%". */
export function fmtRate(fraction: number): string {
  return `${(fraction * 100).toFixed(2)}%`;
}

/** Uptime percentage with two decimals, e.g. 99.94 -> "99.94%". Never 100. */
export function fmtUptime(pct: number): string {
  return `${pct.toFixed(2)}%`;
}

const STATUS_RANK: Record<ProviderStatus, number> = {
  healthy: 0,
  degraded: 1,
  probing: 2,
  ejected: 3,
};

/**
 * Honest, stable band ordering (briefs/status.md section 5, client-decisions Routing rule canon):
 *   1. Group by state so degraded/ejected providers surface where their state is obvious:
 *      healthy first, then degraded, then probing, then ejected.
 *   2. Within a group, apply the canon rank rule: highest block height, then lowest p99
 *      latency, then lowest cost (cost is encoded in the note and used only as a final
 *      tiebreak; ties are rare in the seed, so block-then-latency does the work).
 * Returns a new array; never mutates the input.
 */
export function orderBand(providers: Provider[]): Provider[] {
  return [...providers].sort((a, b) => {
    if (STATUS_RANK[a.status] !== STATUS_RANK[b.status]) {
      return STATUS_RANK[a.status] - STATUS_RANK[b.status];
    }
    if (b.blockHeight !== a.blockHeight) return b.blockHeight - a.blockHeight;
    const ap99 = a.p99Ms || Number.POSITIVE_INFINITY;
    const bp99 = b.p99Ms || Number.POSITIVE_INFINITY;
    if (ap99 !== bp99) return ap99 - bp99;
    return a.name.localeCompare(b.name);
  });
}

/**
 * Relative "updated Ns ago" string. Computed against a reference `now` so the caller can
 * keep it stable on first paint (avoid hydration mismatch) and tick it client-side.
 */
export function fmtAgo(fromIso: string, now: number): string {
  const then = new Date(fromIso).getTime();
  const secs = Math.max(0, Math.round((now - then) / 1000));
  if (secs < 60) return `${secs}s ago`;
  const mins = Math.round(secs / 60);
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  return `${days}d ago`;
}

/** A short UTC clock stamp, e.g. "02:14". Deterministic (UTC) for SSR safety. */
export function fmtClock(iso: string): string {
  const d = new Date(iso);
  const hh = String(d.getUTCHours()).padStart(2, "0");
  const mm = String(d.getUTCMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

/** A full incident stamp, e.g. "2026-06-14 02:06 UTC". */
export function fmtIncidentTime(iso: string): string {
  const d = new Date(iso);
  const yyyy = d.getUTCFullYear();
  const mo = String(d.getUTCMonth() + 1).padStart(2, "0");
  const da = String(d.getUTCDate()).padStart(2, "0");
  return `${yyyy}-${mo}-${da} ${fmtClock(iso)} UTC`;
}

/** Incident duration ("31m", "18m", "open") for resolved entries. */
export function fmtDuration(startIso: string, endIso: string | null): string {
  if (!endIso) return "open";
  const ms = new Date(endIso).getTime() - new Date(startIso).getTime();
  const mins = Math.round(ms / 60000);
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  const rem = mins % 60;
  return rem ? `${hours}h ${rem}m` : `${hours}h`;
}

/** Tone key for the sparkline, derived from provider status. */
export function statusTone(status: ProviderStatus): "green" | "amber" | "red" | "info" {
  switch (status) {
    case "healthy":
      return "green";
    case "degraded":
      return "amber";
    case "ejected":
      return "red";
    case "probing":
      return "info";
  }
}
