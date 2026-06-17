// tests/calc.test.ts
// Unit tests for components/pricing/calc.ts
// Pure arithmetic: CU model, band math, crossover points, cheapest selection.

import { describe, it, expect } from "vitest";
import {
  cuPerReq,
  paygBand,
  flatBand,
  selfhostBand,
  computeSpend,
  formatBand,
  CU_BASE,
  CU_GETLOGS_PREMIUM,
  FLAT_RATE,
  NODE_MO,
  AUDIT_ONE_TIME,
  AUDIT_MONTHS,
  P_CU,
  CROSSOVER_VOLUME,
} from "../components/pricing/calc";

// ---------------------------------------------------------------------------
// cuPerReq: 5 + 70*g
// ---------------------------------------------------------------------------

describe("cuPerReq", () => {
  it("returns CU_BASE at g=0 (no getLogs)", () => {
    expect(cuPerReq(0)).toBe(CU_BASE);
  });

  it("returns CU_BASE + CU_GETLOGS_PREMIUM at g=1 (all getLogs)", () => {
    expect(cuPerReq(1)).toBe(CU_BASE + CU_GETLOGS_PREMIUM);
  });

  it("is 5 + 70*g for an arbitrary g", () => {
    const g = 0.3;
    expect(cuPerReq(g)).toBeCloseTo(5 + 70 * g, 10);
  });

  it("at g=0 returns 5 (eth_chainId-like)", () => {
    expect(cuPerReq(0)).toBe(5);
  });

  it("at g=1 returns 75 (eth_getLogs-like)", () => {
    expect(cuPerReq(1)).toBe(75);
  });
});

// ---------------------------------------------------------------------------
// paygBand
// ---------------------------------------------------------------------------

describe("paygBand", () => {
  it("has lo <= mid <= hi", () => {
    const b = paygBand(10, 0.5);
    expect(b.lo).toBeLessThanOrEqual(b.mid);
    expect(b.mid).toBeLessThanOrEqual(b.hi);
  });

  it("mid is (lo + hi) / 2", () => {
    const b = paygBand(10, 0.5);
    expect(b.mid).toBeCloseTo((b.lo + b.hi) / 2, 10);
  });

  it("scales linearly with R", () => {
    const b1 = paygBand(1, 0.5);
    const b2 = paygBand(2, 0.5);
    expect(b2.mid).toBeCloseTo(b1.mid * 2, 6);
  });

  it("increases with higher getLogs share g", () => {
    const low = paygBand(10, 0.0);
    const high = paygBand(10, 1.0);
    expect(high.mid).toBeGreaterThan(low.mid);
  });

  it("computes lo as R * cu * P_CU.lo", () => {
    const R = 5;
    const g = 0.2;
    const cu = cuPerReq(g);
    const b = paygBand(R, g);
    expect(b.lo).toBeCloseTo(R * cu * P_CU.lo, 8);
  });

  it("computes hi as R * cu * P_CU.hi", () => {
    const R = 5;
    const g = 0.2;
    const cu = cuPerReq(g);
    const b = paygBand(R, g);
    expect(b.hi).toBeCloseTo(R * cu * P_CU.hi, 8);
  });
});

// ---------------------------------------------------------------------------
// flatBand
// ---------------------------------------------------------------------------

describe("flatBand", () => {
  it("is flat in g (not affected by getLogs share)", () => {
    const b0 = flatBand(10);
    // flatBand only takes R, no g; both calls with same R return the same band.
    expect(b0.mid).toBeCloseTo(flatBand(10).mid, 10);
  });

  it("mid is R * FLAT_RATE.mid per the anchor", () => {
    const R = 10;
    // FLAT_RATE.lo = 5, FLAT_RATE.hi = 6, so mid = 5.5 at R=10 => 55
    const b = flatBand(R);
    expect(b.mid).toBeCloseTo(R * (FLAT_RATE.lo + FLAT_RATE.hi) / 2, 6);
  });

  it("scales linearly with R", () => {
    expect(flatBand(20).mid).toBeCloseTo(flatBand(10).mid * 2, 6);
  });
});

// ---------------------------------------------------------------------------
// selfhostBand: flat in R and g
// ---------------------------------------------------------------------------

describe("selfhostBand", () => {
  it("lo is NODE_MO.lo + AUDIT_ONE_TIME.lo / AUDIT_MONTHS", () => {
    const b = selfhostBand();
    expect(b.lo).toBeCloseTo(NODE_MO.lo + AUDIT_ONE_TIME.lo / AUDIT_MONTHS, 8);
  });

  it("hi is NODE_MO.hi + AUDIT_ONE_TIME.hi / AUDIT_MONTHS", () => {
    const b = selfhostBand();
    expect(b.hi).toBeCloseTo(NODE_MO.hi + AUDIT_ONE_TIME.hi / AUDIT_MONTHS, 8);
  });

  it("is constant across calls (flat in R and g)", () => {
    const a = selfhostBand();
    const b = selfhostBand();
    expect(a.mid).toBe(b.mid);
  });

  it("mid is (lo + hi) / 2", () => {
    const b = selfhostBand();
    expect(b.mid).toBeCloseTo((b.lo + b.hi) / 2, 10);
  });
});

// ---------------------------------------------------------------------------
// computeSpend: crossover logic and cheapest selection
// ---------------------------------------------------------------------------

describe("computeSpend", () => {
  it("returns cuPerReq in the result", () => {
    const r = computeSpend(10, 0.5);
    expect(r.cuPerReq).toBeCloseTo(cuPerReq(0.5), 10);
  });

  it("payg-fine: at very low R and low g, payg is cheapest", () => {
    // Very low volume, mostly cheap reads -> payg should be cheapest.
    const r = computeSpend(0.1, 0.0);
    expect(r.cheapest).toBe("payg");
  });

  it("flat-wins: at moderate R and getLogs share above CROSSOVER_GETLOGS.lo%, flat beats payg", () => {
    // At g above ~16.7% (the analytic crossover), flat should beat payg for any R > 0.
    // Test at g=0.25, well above the crossover.
    const r = computeSpend(10, 0.25);
    // flat.mid at R=10, g=0.25: 10 * 5.5 = 55
    // payg.mid at R=10, g=0.25: 10 * (5 + 70*0.25) * 0.3 = 10 * 22.5 * 0.3 = 67.5
    expect(r.flat.mid).toBeLessThan(r.payg.mid);
  });

  it("self-host-wins: at very high R, self-host beats flat", () => {
    // Above ~90-100M req/mo the self-host node + audit amortizes below flat.
    // At R=200M and g=0.5, flat.mid = 200 * 5.5 = 1100; selfhost.mid ~= 358.
    const r = computeSpend(200, 0.5);
    expect(r.cheapest).toBe("selfhost");
  });

  it("crossover A: flat beats payg somewhere around the stated g=15 to 20% band", () => {
    // At g=0.20 (20%), flat should be cheaper than payg at R=10.
    const r20 = computeSpend(10, 0.20);
    expect(r20.flat.mid).toBeLessThan(r20.payg.mid);
    // At g=0.10 (10%), payg should still be cheaper than flat.
    const r10 = computeSpend(10, 0.10);
    expect(r10.payg.mid).toBeLessThan(r10.flat.mid);
  });

  it("crossover B: the flat-to-self-host crossover is in the 90-100M band", () => {
    // At R=CROSSOVER_VOLUME.lo (90M), self-host should be ahead of flat.
    const rLo = computeSpend(CROSSOVER_VOLUME.lo, 0.5);
    // At R=50M (below crossover), flat should still be cheaper.
    const rBelow = computeSpend(50, 0.5);
    expect(rBelow.cheapest).not.toBe("selfhost");
    // At 90M+ self-host wins.
    expect(rLo.cheapest).toBe("selfhost");
  });

  it("cheapest is always one of the three keys", () => {
    const keys = ["payg", "flat", "selfhost"];
    expect(keys).toContain(computeSpend(5, 0.1).cheapest);
    expect(keys).toContain(computeSpend(50, 0.5).cheapest);
    expect(keys).toContain(computeSpend(200, 0.8).cheapest);
  });

  it("selfhost band is the same across all R and g combos", () => {
    const a = computeSpend(1, 0);
    const b = computeSpend(1000, 1);
    expect(a.selfhost.mid).toBe(b.selfhost.mid);
  });
});

// ---------------------------------------------------------------------------
// formatBand
// ---------------------------------------------------------------------------

describe("formatBand", () => {
  it("shows a range when lo and hi round to different dollars", () => {
    const b = { lo: 100, hi: 200, mid: 150 };
    const s = formatBand(b);
    expect(s).toContain("$100");
    expect(s).toContain("$200");
    expect(s).toContain("to");
  });

  it("shows a single figure when lo and hi round to the same dollar", () => {
    const b = { lo: 100.1, hi: 100.4, mid: 100.25 };
    const s = formatBand(b);
    // lo rounds to 100, hi rounds to 100: single figure.
    expect(s).toBe("$100 / mo");
  });

  it("uses the custom suffix when provided", () => {
    const b = { lo: 10, hi: 20, mid: 15 };
    const s = formatBand(b, " per month");
    expect(s).toContain("per month");
  });

  it("formats large numbers with thousands separators", () => {
    const b = { lo: 1000, hi: 2000, mid: 1500 };
    const s = formatBand(b);
    expect(s).toContain("$1,000");
  });

  it("default suffix is ' / mo'", () => {
    const b = { lo: 50, hi: 60, mid: 55 };
    const s = formatBand(b);
    expect(s).toContain("/ mo");
  });
});
