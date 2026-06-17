// tests/gateway-format.test.ts
// Unit tests for components/gateway/format.ts
// Pure formatters and EMAIL_RE: no React, no DOM.

import { describe, it, expect } from "vitest";
import {
  EMAIL_RE,
  fmtRequestsCompact,
  fmtRequestsFull,
  fmtSpend,
  spendFor,
  fmtCU,
  fmtLatency,
  RATE_PER_MILLION,
  volumeSeries,
} from "../components/gateway/format";

// ---------------------------------------------------------------------------
// EMAIL_RE
// ---------------------------------------------------------------------------

describe("EMAIL_RE", () => {
  const valid = [
    "user@example.com",
    "user.name+tag@sub.domain.io",
    "a@b.c",
    "rainbowthemesteam@gmail.com",
    "hi@failband.dev",
  ];
  const invalid = [
    "",
    "notanemail",
    "@missing-local.com",
    "missing-at.com",
    "missing@",
    "two@@at.com",
    "spaces @example.com",
    "user@ domain .com",
  ];

  it.each(valid)("accepts valid email: %s", (email) => {
    expect(EMAIL_RE.test(email)).toBe(true);
  });

  it.each(invalid)("rejects invalid email: %s", (email) => {
    expect(EMAIL_RE.test(email)).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// fmtRequestsCompact
// ---------------------------------------------------------------------------

describe("fmtRequestsCompact", () => {
  it("formats millions with one decimal", () => {
    expect(fmtRequestsCompact(42_300_000)).toBe("42.3M");
  });

  it("drops trailing .0 at the million scale", () => {
    expect(fmtRequestsCompact(42_000_000)).toBe("42M");
  });

  it("formats thousands with one decimal", () => {
    expect(fmtRequestsCompact(1_500)).toBe("1.5K");
  });

  it("formats billions with two decimals", () => {
    expect(fmtRequestsCompact(1_200_000_000)).toBe("1.20B");
  });

  it("formats sub-thousand with locale separators", () => {
    expect(fmtRequestsCompact(500)).toBe("500");
  });

  it("handles exactly 1 million", () => {
    expect(fmtRequestsCompact(1_000_000)).toBe("1M");
  });

  it("handles exactly 1 billion", () => {
    expect(fmtRequestsCompact(1_000_000_000)).toBe("1.00B");
  });
});

// ---------------------------------------------------------------------------
// fmtRequestsFull
// ---------------------------------------------------------------------------

describe("fmtRequestsFull", () => {
  it("formats with locale comma separators", () => {
    expect(fmtRequestsFull(42_300_000)).toBe("42,300,000");
  });
  it("formats small numbers without separator", () => {
    expect(fmtRequestsFull(999)).toBe("999");
  });
});

// ---------------------------------------------------------------------------
// fmtSpend
// ---------------------------------------------------------------------------

describe("fmtSpend", () => {
  it("formats with $ prefix and two decimal places", () => {
    expect(fmtSpend(211.5)).toBe("$211.50");
  });
  it("formats whole dollar amounts with .00", () => {
    expect(fmtSpend(100)).toBe("$100.00");
  });
  it("formats large amounts with separators", () => {
    expect(fmtSpend(1_500.75)).toBe("$1,500.75");
  });
  it("formats zero as $0.00", () => {
    expect(fmtSpend(0)).toBe("$0.00");
  });
});

// ---------------------------------------------------------------------------
// spendFor
// ---------------------------------------------------------------------------

describe("spendFor", () => {
  it("computes spend at $5 per 1M requests (42.3M = $211.50)", () => {
    expect(spendFor(42_300_000)).toBeCloseTo(211.5, 5);
  });

  it("is zero for zero requests", () => {
    expect(spendFor(0)).toBe(0);
  });

  it("is linear with request count", () => {
    expect(spendFor(2_000_000)).toBeCloseTo(spendFor(1_000_000) * 2, 8);
  });

  it("agrees with RATE_PER_MILLION", () => {
    const n = 10_000_000;
    expect(spendFor(n)).toBeCloseTo((n / 1_000_000) * RATE_PER_MILLION, 8);
  });
});

// ---------------------------------------------------------------------------
// fmtCU
// ---------------------------------------------------------------------------

describe("fmtCU", () => {
  it("formats CU with a 'CU' suffix", () => {
    expect(fmtCU(75)).toBe("75 CU");
  });
  it("formats zero CU", () => {
    expect(fmtCU(0)).toBe("0 CU");
  });
  it("formats large CU with locale separator", () => {
    expect(fmtCU(1_000)).toBe("1,000 CU");
  });
});

// ---------------------------------------------------------------------------
// fmtLatency
// ---------------------------------------------------------------------------

describe("fmtLatency", () => {
  it("returns 'rerouted' for zero ms (a rerouted call)", () => {
    expect(fmtLatency(0)).toBe("rerouted");
  });
  it("returns 'rerouted' for negative ms", () => {
    expect(fmtLatency(-1)).toBe("rerouted");
  });
  it("formats positive ms with ' ms' suffix", () => {
    expect(fmtLatency(44)).toBe("44 ms");
  });
  it("formats large ms with separator", () => {
    expect(fmtLatency(1_200)).toBe("1,200 ms");
  });
});

// ---------------------------------------------------------------------------
// volumeSeries: deterministic LCG
// ---------------------------------------------------------------------------

describe("volumeSeries", () => {
  it("returns the requested count of data points", () => {
    expect(volumeSeries(42, 24)).toHaveLength(24);
  });

  it("is identical on repeated calls with the same seed (deterministic)", () => {
    const a = volumeSeries(42, 24);
    const b = volumeSeries(42, 24);
    expect(a).toEqual(b);
  });

  it("differs across seeds", () => {
    const a = volumeSeries(1, 24);
    const b = volumeSeries(2, 24);
    // At least one point should differ.
    expect(a.some((pt, i) => pt.value !== b[i].value)).toBe(true);
  });

  it("each data point has a t (ISO string) and a positive value", () => {
    const series = volumeSeries(7, 8);
    for (const pt of series) {
      expect(typeof pt.t).toBe("string");
      expect(new Date(pt.t).getTime()).not.toBeNaN();
      expect(pt.value).toBeGreaterThan(0);
    }
  });

  it("data points are in ascending time order", () => {
    const series = volumeSeries(7, 24);
    for (let i = 1; i < series.length; i++) {
      expect(new Date(series[i].t).getTime()).toBeGreaterThan(
        new Date(series[i - 1].t).getTime()
      );
    }
  });
});
