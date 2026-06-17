// tests/status-format.test.ts
// Unit tests for components/status/format.ts
// Pure formatters: no React, no DOM.

import { describe, it, expect } from "vitest";
import {
  fmtBlock,
  fmtMs,
  fmtRps,
  fmtRate,
  fmtUptime,
  fmtAgo,
  fmtClock,
  fmtIncidentTime,
  fmtDuration,
  statusTone,
  orderBand,
} from "../components/status/format";
import type { Provider } from "../lib/data/types";

// ---------------------------------------------------------------------------
// fmtBlock
// ---------------------------------------------------------------------------

describe("fmtBlock", () => {
  it("formats with US comma separators", () => {
    expect(fmtBlock(20_918_447)).toBe("20,918,447");
  });
  it("formats single digits without separators", () => {
    expect(fmtBlock(5)).toBe("5");
  });
  it("formats 1000 as 1,000", () => {
    expect(fmtBlock(1000)).toBe("1,000");
  });
});

// ---------------------------------------------------------------------------
// fmtMs
// ---------------------------------------------------------------------------

describe("fmtMs", () => {
  it("returns '--' for 0 (out of rotation)", () => {
    expect(fmtMs(0)).toBe("--");
  });
  it("returns '--' for negative values", () => {
    expect(fmtMs(-1)).toBe("--");
  });
  it("formats positive ms correctly", () => {
    expect(fmtMs(44)).toBe("44 ms");
  });
  it("formats values >= 1000 with comma separator", () => {
    expect(fmtMs(1040)).toBe("1,040 ms");
  });
});

// ---------------------------------------------------------------------------
// fmtRps
// ---------------------------------------------------------------------------

describe("fmtRps", () => {
  it("formats integer RPS", () => {
    expect(fmtRps(62)).toBe("62");
  });
  it("formats large RPS with separators", () => {
    expect(fmtRps(1200)).toBe("1,200");
  });
});

// ---------------------------------------------------------------------------
// fmtRate
// ---------------------------------------------------------------------------

describe("fmtRate", () => {
  it("converts fraction to percentage with two decimals", () => {
    expect(fmtRate(0.061)).toBe("6.10%");
  });
  it("handles zero", () => {
    expect(fmtRate(0)).toBe("0.00%");
  });
  it("handles small fractions", () => {
    expect(fmtRate(0.002)).toBe("0.20%");
  });
});

// ---------------------------------------------------------------------------
// fmtUptime
// ---------------------------------------------------------------------------

describe("fmtUptime", () => {
  it("formats with two decimal places", () => {
    expect(fmtUptime(99.97)).toBe("99.97%");
  });
  it("formats 99.9 as 99.90%", () => {
    expect(fmtUptime(99.9)).toBe("99.90%");
  });
  it("formats 99 as 99.00%", () => {
    expect(fmtUptime(99)).toBe("99.00%");
  });
});

// ---------------------------------------------------------------------------
// fmtAgo
// ---------------------------------------------------------------------------

describe("fmtAgo", () => {
  const now = Date.UTC(2026, 5, 14, 12, 0, 0);

  it("shows seconds when less than 60s ago", () => {
    const iso = new Date(now - 30_000).toISOString();
    expect(fmtAgo(iso, now)).toBe("30s ago");
  });

  it("shows minutes when less than 60m ago", () => {
    const iso = new Date(now - 5 * 60_000).toISOString();
    expect(fmtAgo(iso, now)).toBe("5m ago");
  });

  it("shows hours when less than 24h ago", () => {
    const iso = new Date(now - 3 * 3600_000).toISOString();
    expect(fmtAgo(iso, now)).toBe("3h ago");
  });

  it("shows days when 1+ days ago", () => {
    const iso = new Date(now - 2 * 86400_000).toISOString();
    expect(fmtAgo(iso, now)).toBe("2d ago");
  });

  it("clamps to 0s for future timestamps", () => {
    const iso = new Date(now + 10_000).toISOString();
    expect(fmtAgo(iso, now)).toBe("0s ago");
  });
});

// ---------------------------------------------------------------------------
// fmtClock
// ---------------------------------------------------------------------------

describe("fmtClock", () => {
  it("formats UTC HH:MM with zero-padding", () => {
    const iso = "2026-06-14T02:06:00.000Z";
    expect(fmtClock(iso)).toBe("02:06");
  });
  it("formats noon correctly", () => {
    const iso = "2026-06-14T12:30:00.000Z";
    expect(fmtClock(iso)).toBe("12:30");
  });
});

// ---------------------------------------------------------------------------
// fmtIncidentTime
// ---------------------------------------------------------------------------

describe("fmtIncidentTime", () => {
  it("formats a full incident stamp in UTC", () => {
    const iso = "2026-06-14T02:06:00.000Z";
    expect(fmtIncidentTime(iso)).toBe("2026-06-14 02:06 UTC");
  });
});

// ---------------------------------------------------------------------------
// fmtDuration
// ---------------------------------------------------------------------------

describe("fmtDuration", () => {
  it("returns 'open' for a null end time", () => {
    expect(fmtDuration("2026-06-14T00:00:00Z", null)).toBe("open");
  });

  it("formats duration in minutes", () => {
    const start = "2026-06-14T00:00:00Z";
    const end = "2026-06-14T00:31:00Z";
    expect(fmtDuration(start, end)).toBe("31m");
  });

  it("formats duration in hours and minutes", () => {
    const start = "2026-06-14T00:00:00Z";
    const end = "2026-06-14T01:18:00Z";
    expect(fmtDuration(start, end)).toBe("1h 18m");
  });

  it("formats exact hours without a trailing 0m", () => {
    const start = "2026-06-14T00:00:00Z";
    const end = "2026-06-14T02:00:00Z";
    expect(fmtDuration(start, end)).toBe("2h");
  });
});

// ---------------------------------------------------------------------------
// statusTone
// ---------------------------------------------------------------------------

describe("statusTone", () => {
  it("healthy -> green", () => expect(statusTone("healthy")).toBe("green"));
  it("degraded -> amber", () => expect(statusTone("degraded")).toBe("amber"));
  it("ejected -> red", () => expect(statusTone("ejected")).toBe("red"));
  it("probing -> info", () => expect(statusTone("probing")).toBe("info"));
});

// ---------------------------------------------------------------------------
// orderBand
// ---------------------------------------------------------------------------

function makeProvider(overrides: Partial<Provider>): Provider {
  return {
    id: "test",
    name: "Test",
    status: "healthy",
    blockHeight: 100,
    p50Ms: 50,
    p99Ms: 200,
    p50Series: { "24h": [], "7d": [], "90d": [] },
    p99Series: { "24h": [], "7d": [], "90d": [] },
    rpsCurrent: 10,
    errorRate429: 0,
    uptime: { "24h": 99.9, "7d": 99.9, "90d": 99.9 },
    costPerReqNote: "unknown",
    ...overrides,
  };
}

describe("orderBand", () => {
  it("does not mutate the input array", () => {
    const providers = [
      makeProvider({ id: "a", status: "ejected" }),
      makeProvider({ id: "b", status: "healthy" }),
    ];
    const original = [...providers];
    orderBand(providers);
    expect(providers).toEqual(original);
  });

  it("places healthy providers before degraded", () => {
    const providers = [
      makeProvider({ id: "degraded", status: "degraded", blockHeight: 999 }),
      makeProvider({ id: "healthy", status: "healthy", blockHeight: 1 }),
    ];
    const ordered = orderBand(providers);
    expect(ordered[0].id).toBe("healthy");
  });

  it("within healthy group, orders by block height descending", () => {
    const providers = [
      makeProvider({ id: "low", blockHeight: 100, status: "healthy" }),
      makeProvider({ id: "high", blockHeight: 200, status: "healthy" }),
    ];
    const ordered = orderBand(providers);
    expect(ordered[0].id).toBe("high");
  });

  it("within healthy group with same block height, orders by p99 ascending", () => {
    const providers = [
      makeProvider({ id: "slow", blockHeight: 100, p99Ms: 500, status: "healthy" }),
      makeProvider({ id: "fast", blockHeight: 100, p99Ms: 100, status: "healthy" }),
    ];
    const ordered = orderBand(providers);
    expect(ordered[0].id).toBe("fast");
  });

  it("places ejected last", () => {
    const providers = [
      makeProvider({ id: "ejected", status: "ejected" }),
      makeProvider({ id: "healthy", status: "healthy" }),
      makeProvider({ id: "degraded", status: "degraded" }),
    ];
    const ordered = orderBand(providers);
    expect(ordered[ordered.length - 1].id).toBe("ejected");
  });

  it("handles an empty array", () => {
    expect(orderBand([])).toEqual([]);
  });
});
