// components/pricing/calc.ts
//
// The honest spend model for the /pricing calculator and the cost-curve diagram.
// Pure, deterministic arithmetic. No fetch, no randomness, no fake precision.
//
// Derived and numerically verified against the canon figures in
// briefs/pricing.md section 7 and .portfolio-factory/client-decisions.md
// section "Provider economics canon":
//
//   cu_per_req = 5 + 70*g        (eth_getLogs ~75 CU, a cheap read ~5 CU)
//   pay-as-you-go = R * cu_per_req * P_cu
//   flat-rate     = R * rate_per_M           (Gateway $5/M anchor, flat in g)
//   self-hosted   = node_mo + audit_amortized (flat in both R and g)
//
// where R is monthly requests in MILLIONS and g is the getLogs share in 0..1.
//
// P_cu is anchored to dRPC's own economics: $6 / 1M requests at a flat 20 CU/req
// implies $6 / 20M CU = $0.30 / 1M CU. We carry a band ($0.25 to $0.40) so the
// output is an honest range, never a single false-precise number.
//
// Crossovers (verified):
//   A. flat beats pay-as-you-go past g ~= 16.7% at the $0.30 anchor (band ~15 to 20%);
//      R cancels, so it is a pure getLogs-share threshold.
//   B. self-host + Audit beats flat past R ~= 93M req/mo at $5/M (band ~90 to 100M);
//      that is where the Audit pays for itself.

/** A low-to-high dollar band. Displayed as a range; compared by its midpoint. */
export interface Band {
  lo: number;
  hi: number;
  mid: number;
}

export type OptionKey = "payg" | "flat" | "selfhost";

export interface SpendResult {
  payg: Band;
  flat: Band;
  selfhost: Band;
  /** The cheapest option by midpoint. */
  cheapest: OptionKey;
  /** Effective CU per request at this getLogs share. */
  cuPerReq: number;
}

// --- Canon constants (the honest model anchors) ---

/** Per-1M-CU rate band, anchored to dRPC $6/M at 20 CU/req => $0.30/1M CU. */
export const P_CU = { lo: 0.25, mid: 0.3, hi: 0.4 } as const;

/** Flat per-1M-request rate band. Gateway $5/M anchor; table flats span $5 to $6. */
export const FLAT_RATE = { lo: 5, mid: 5, hi: 6 } as const;

/** Dedicated-node monthly band ($50 Hetzner AX41 to $300). Mid ~$150. */
export const NODE_MO = { lo: 50, mid: 150, hi: 300 } as const;

/** Cost Audit one-time band, amortized over 12 months. */
export const AUDIT_ONE_TIME = { lo: 2500, hi: 5000 } as const;
export const AUDIT_MONTHS = 12;

/** CU facts: eth_getLogs ~75 CU, a cheap read (eth_chainId etc.) ~5 CU. */
export const CU_BASE = 5;
export const CU_GETLOGS_PREMIUM = 70; // 75 - 5

/** Crossover bands, stated honestly as approximate ranges (not single figures). */
export const CROSSOVER_GETLOGS = { lo: 15, hi: 20 } as const; // percent
export const CROSSOVER_VOLUME = { lo: 90, hi: 100 } as const; // millions req/mo

function band(lo: number, hi: number): Band {
  return { lo, hi, mid: (lo + hi) / 2 };
}

/** Effective CU per request at getLogs share g (0..1). */
export function cuPerReq(g: number): number {
  return CU_BASE + CU_GETLOGS_PREMIUM * g;
}

/** Pay-as-you-go monthly band. R = requests in millions, g = getLogs share 0..1. */
export function paygBand(R: number, g: number): Band {
  const cu = cuPerReq(g);
  return band(R * cu * P_CU.lo, R * cu * P_CU.hi);
}

/** Flat-rate (Gateway-style) monthly band. Flat in g by design. */
export function flatBand(R: number): Band {
  return band(R * FLAT_RATE.lo, R * FLAT_RATE.hi);
}

/** Self-hosted monthly band: node + amortized Audit. Flat in R and g. */
export function selfhostBand(): Band {
  return band(
    NODE_MO.lo + AUDIT_ONE_TIME.lo / AUDIT_MONTHS,
    NODE_MO.hi + AUDIT_ONE_TIME.hi / AUDIT_MONTHS
  );
}

/**
 * The full result at inputs (R millions, g 0..1).
 * Cheapest is chosen by midpoint; ranges are what we display.
 */
export function computeSpend(R: number, g: number): SpendResult {
  const payg = paygBand(R, g);
  const flat = flatBand(R);
  const selfhost = selfhostBand();

  const mids: Record<OptionKey, number> = {
    payg: payg.mid,
    flat: flat.mid,
    selfhost: selfhost.mid,
  };
  const cheapest = (Object.keys(mids) as OptionKey[]).reduce((best, k) =>
    mids[k] < mids[best] ? k : best
  );

  return { payg, flat, selfhost, cheapest, cuPerReq: cuPerReq(g) };
}

/** Format a dollar band as a stamped mono range, e.g. "$148 to $236 / mo". */
export function formatBand(b: Band, suffix = " / mo"): string {
  const fmt = (n: number) =>
    `$${Math.round(n).toLocaleString("en-US")}`;
  // Honest ranges: when lo and hi round to the same dollar, show the single figure.
  if (Math.round(b.lo) === Math.round(b.hi)) return `${fmt(b.lo)}${suffix}`;
  return `${fmt(b.lo)} to ${fmt(b.hi)}${suffix}`;
}
