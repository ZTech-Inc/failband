// tests/failover-machine.test.ts
// Unit tests for lib/playground/failover-machine.ts
// Pure reducer: no React, no DOM, no randomness.

import { describe, it, expect, beforeEach } from "vitest";
import {
  initFailoverState,
  failoverReducer,
  rankActive,
  simProviderFromSeed,
  registerSeed,
  toNodeId,
  formatBlock,
  EJECT_THRESHOLD_429,
  LOG_BUFFER_CAP,
} from "../lib/playground/failover-machine";
import type { SimProvider, FailoverState } from "../lib/playground/failover-machine";

// ---------------------------------------------------------------------------
// Test helpers
// ---------------------------------------------------------------------------

function makeProvider(overrides: Partial<SimProvider>): SimProvider {
  return {
    id: "alchemy",
    nodeId: "alchemy",
    name: "Alchemy",
    status: "healthy",
    blockHeight: 20_000_000,
    p50Ms: 50,
    costPerReqCU: 26,
    costNote: "26 CU/req",
    consecutive429: 0,
    armedFault: null,
    probeTicksLeft: 0,
    ...overrides,
  };
}

function twoProviderBand(): SimProvider[] {
  return [
    makeProvider({ id: "alchemy", nodeId: "alchemy", name: "Alchemy", blockHeight: 20_000_000, p50Ms: 48, costPerReqCU: 26 }),
    makeProvider({ id: "drpc", nodeId: "drpc", name: "dRPC", blockHeight: 19_999_990, p50Ms: 55, costPerReqCU: 20 }),
  ];
}

// Tick the state n times.
function tickN(state: FailoverState, n: number): FailoverState {
  let s = state;
  for (let i = 0; i < n; i++) s = failoverReducer(s, { type: "TICK" });
  return s;
}

// ---------------------------------------------------------------------------
// registerSeed: populate the SEED_BY_ID registry so ADD_PROVIDER + RESET work.
// ---------------------------------------------------------------------------

beforeEach(() => {
  registerSeed([
    {
      id: "alchemy",
      name: "Alchemy",
      status: "healthy",
      blockHeight: 20_918_447,
      p50Ms: 48,
      p99Ms: 330,
      p50Series: { "24h": [], "7d": [], "90d": [] },
      p99Series: { "24h": [], "7d": [], "90d": [] },
      rpsCurrent: 62,
      errorRate429: 0.002,
      uptime: { "24h": 99.97, "7d": 99.96, "90d": 99.95 },
      costPerReqNote: "$12 to $49 / mo flat plans; metered CU above",
    },
    {
      id: "drpc",
      name: "dRPC",
      status: "healthy",
      blockHeight: 20_918_430,
      p50Ms: 55,
      p99Ms: 310,
      p50Series: { "24h": [], "7d": [], "90d": [] },
      p99Series: { "24h": [], "7d": [], "90d": [] },
      rpsCurrent: 40,
      errorRate429: 0.001,
      uptime: { "24h": 99.95, "7d": 99.94, "90d": 99.93 },
      costPerReqNote: "20 CU/req flat",
    },
  ]);
});

// ---------------------------------------------------------------------------
// toNodeId
// ---------------------------------------------------------------------------

describe("toNodeId", () => {
  it("maps self-hosted-hetzner to selfhosted", () => {
    expect(toNodeId("self-hosted-hetzner")).toBe("selfhosted");
  });
  it("maps goldsky-edge to goldsky", () => {
    expect(toNodeId("goldsky-edge")).toBe("goldsky");
  });
  it("maps grove to grove (no hyphen)", () => {
    expect(toNodeId("grove")).toBe("grove");
  });
  it("strips suffix after hyphen for arbitrary ids", () => {
    expect(toNodeId("alchemy-free")).toBe("alchemy");
  });
  it("leaves bare ids unchanged", () => {
    expect(toNodeId("drpc")).toBe("drpc");
  });
});

// ---------------------------------------------------------------------------
// rankActive: the CANON RULE
// ---------------------------------------------------------------------------

describe("rankActive", () => {
  it("returns null when band is empty", () => {
    expect(rankActive([])).toBeNull();
  });

  it("returns the only servable provider", () => {
    const band = [makeProvider({ nodeId: "alchemy" })];
    expect(rankActive(band)).toBe("alchemy");
  });

  it("prefers higher block height (tiebreak 1)", () => {
    const band = [
      makeProvider({ nodeId: "low", blockHeight: 100, p50Ms: 10, costPerReqCU: 5 }),
      makeProvider({ nodeId: "high", blockHeight: 200, p50Ms: 50, costPerReqCU: 50 }),
    ];
    expect(rankActive(band)).toBe("high");
  });

  it("prefers lower latency at equal block height (tiebreak 2)", () => {
    const band = [
      makeProvider({ nodeId: "slow", blockHeight: 100, p50Ms: 200, costPerReqCU: 5 }),
      makeProvider({ nodeId: "fast", blockHeight: 100, p50Ms: 40, costPerReqCU: 50 }),
    ];
    expect(rankActive(band)).toBe("fast");
  });

  it("prefers lower cost at equal height and latency (tiebreak 3)", () => {
    const band = [
      makeProvider({ nodeId: "pricey", blockHeight: 100, p50Ms: 50, costPerReqCU: 30 }),
      makeProvider({ nodeId: "cheap", blockHeight: 100, p50Ms: 50, costPerReqCU: 20 }),
    ];
    expect(rankActive(band)).toBe("cheap");
  });

  it("healthy outranks degraded at equal block height", () => {
    const band = [
      makeProvider({ nodeId: "degraded", blockHeight: 200, p50Ms: 10, costPerReqCU: 5, status: "degraded" }),
      makeProvider({ nodeId: "healthy", blockHeight: 100, p50Ms: 100, costPerReqCU: 100, status: "healthy" }),
    ];
    expect(rankActive(band)).toBe("healthy");
  });

  it("excludes ejected providers from ranking", () => {
    const band = [
      makeProvider({ nodeId: "ejected", blockHeight: 999, status: "ejected" }),
      makeProvider({ nodeId: "ok", blockHeight: 1, status: "healthy" }),
    ];
    expect(rankActive(band)).toBe("ok");
  });

  it("excludes probing providers from ranking", () => {
    const band = [
      makeProvider({ nodeId: "probing", blockHeight: 999, status: "probing" }),
      makeProvider({ nodeId: "ok", blockHeight: 1, status: "healthy" }),
    ];
    expect(rankActive(band)).toBe("ok");
  });

  it("returns null when all providers are ejected", () => {
    const band = [
      makeProvider({ nodeId: "a", status: "ejected" }),
      makeProvider({ nodeId: "b", status: "ejected" }),
    ];
    expect(rankActive(band)).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// initFailoverState
// ---------------------------------------------------------------------------

describe("initFailoverState", () => {
  it("starts in idle phase with >= 2 providers", () => {
    const state = initFailoverState(twoProviderBand());
    expect(state.phase).toBe("idle");
    expect(state.ticking).toBe(false);
  });

  it("starts in empty phase with < 2 providers", () => {
    const state = initFailoverState([makeProvider({ nodeId: "solo" })]);
    expect(state.phase).toBe("empty");
  });

  it("sets activeNodeId to the canon-ranked winner", () => {
    const band = twoProviderBand(); // alchemy has higher block
    const state = initFailoverState(band);
    expect(state.activeNodeId).toBe("alchemy");
  });

  it("starts with empty log and tick 0", () => {
    const state = initFailoverState(twoProviderBand());
    expect(state.log).toHaveLength(0);
    expect(state.tick).toBe(0);
    expect(state.nextLogId).toBe(1);
  });
});

// ---------------------------------------------------------------------------
// RESET action
// ---------------------------------------------------------------------------

describe("RESET", () => {
  it("clears log, tick, and all provider faults", () => {
    let state = initFailoverState(twoProviderBand());
    state = failoverReducer(state, { type: "TOGGLE_RUN" });
    state = tickN(state, 2);
    state = failoverReducer(state, { type: "RESET" });
    expect(state.log).toHaveLength(0);
    expect(state.tick).toBe(0);
    expect(state.ticking).toBe(false);
    expect(state.band.every((p) => p.armedFault === null)).toBe(true);
    expect(state.band.every((p) => p.status === "healthy")).toBe(true);
  });

  it("RESET on a band does not require a render-time module import (pure function)", () => {
    // The RESET path reads from SEED_BY_ID which is populated by registerSeed.
    // This verifies no side-effectful module-level state escapes.
    const initialBand = twoProviderBand();
    const s0 = initFailoverState(initialBand);
    const s1 = failoverReducer(s0, { type: "ARM_FAULT", nodeId: "drpc", fault: "429-storm" });
    const s2 = failoverReducer(s1, { type: "RESET" });
    expect(s2.band.every((p) => p.status === "healthy")).toBe(true);
    expect(s2.phase).toBe("idle");
  });
});

// ---------------------------------------------------------------------------
// TOGGLE_RUN
// ---------------------------------------------------------------------------

describe("TOGGLE_RUN", () => {
  it("starts ticking and transitions to running phase", () => {
    let state = initFailoverState(twoProviderBand());
    state = failoverReducer(state, { type: "TOGGLE_RUN" });
    expect(state.ticking).toBe(true);
    expect(state.phase).toBe("running");
  });

  it("pushes an opening log entry on first run", () => {
    let state = initFailoverState(twoProviderBand());
    state = failoverReducer(state, { type: "TOGGLE_RUN" });
    expect(state.log).toHaveLength(1);
    expect(state.log[0].kind).toBe("event");
  });

  it("toggles back to not-ticking", () => {
    let state = initFailoverState(twoProviderBand());
    state = failoverReducer(state, { type: "TOGGLE_RUN" });
    state = failoverReducer(state, { type: "TOGGLE_RUN" });
    expect(state.ticking).toBe(false);
  });

  it("returns error phase when band has fewer than 2 providers", () => {
    const state = initFailoverState([makeProvider({})]);
    const next = failoverReducer(state, { type: "TOGGLE_RUN" });
    expect(next.phase).toBe("error");
    expect(next.guardMessage).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------
// 429-storm fault: ejects after EJECT_THRESHOLD_429 consecutive 429s
// ---------------------------------------------------------------------------

describe("429-storm fault", () => {
  it("ejects the faulted provider after EJECT_THRESHOLD_429 consecutive 429s", () => {
    let state = initFailoverState(twoProviderBand());
    state = failoverReducer(state, { type: "TOGGLE_RUN" });
    // Arm the fault on drpc (the lower-ranked provider).
    state = failoverReducer(state, { type: "ARM_FAULT", nodeId: "drpc", fault: "429-storm" });
    expect(state.phase).toBe("fault-injected");

    // Tick until drpc is ejected (needs EJECT_THRESHOLD_429 ticks to cross the threshold).
    state = tickN(state, EJECT_THRESHOLD_429);
    const drpc = state.band.find((p) => p.nodeId === "drpc");
    expect(drpc?.status).toBe("ejected");
  });

  it("reroutes the active edge away from the ejected provider", () => {
    let state = initFailoverState(twoProviderBand());
    state = failoverReducer(state, { type: "TOGGLE_RUN" });
    state = failoverReducer(state, { type: "ARM_FAULT", nodeId: "alchemy", fault: "429-storm" });
    state = tickN(state, EJECT_THRESHOLD_429);
    // After ejection, activeNodeId must not be alchemy.
    expect(state.activeNodeId).not.toBe("alchemy");
    expect(state.activeNodeId).toBe("drpc");
  });

  it("logs an ejection event with a reroute line", () => {
    let state = initFailoverState(twoProviderBand());
    state = failoverReducer(state, { type: "TOGGLE_RUN" });
    state = failoverReducer(state, { type: "ARM_FAULT", nodeId: "drpc", fault: "429-storm" });
    state = tickN(state, EJECT_THRESHOLD_429);
    const ejectEvent = state.log.find(
      (r) => r.kind === "event" && r.eventTone === "fail"
    );
    expect(ejectEvent).toBeTruthy();
    expect(ejectEvent?.text).toContain("Rerouted");
  });

  it("probes the ejected provider back in after the cooldown+probe period", () => {
    let state = initFailoverState(twoProviderBand());
    state = failoverReducer(state, { type: "TOGGLE_RUN" });
    state = failoverReducer(state, { type: "ARM_FAULT", nodeId: "drpc", fault: "429-storm" });
    // Enough ticks to eject + complete full cooldown + probe cycle.
    state = tickN(state, EJECT_THRESHOLD_429 + 10);
    const drpc = state.band.find((p) => p.nodeId === "drpc");
    expect(drpc?.status).toBe("healthy");
    expect(state.phase).toBe("complete");
  });

  it("transitions through probing status before recovery", () => {
    let state = initFailoverState(twoProviderBand());
    state = failoverReducer(state, { type: "TOGGLE_RUN" });
    state = failoverReducer(state, { type: "ARM_FAULT", nodeId: "drpc", fault: "429-storm" });
    state = tickN(state, EJECT_THRESHOLD_429);
    // After eject, advance through cooldown into probe phase.
    state = tickN(state, 2);
    const drpc = state.band.find((p) => p.nodeId === "drpc");
    expect(drpc?.status).toBe("probing");
  });
});

// ---------------------------------------------------------------------------
// ARM_FAULT guards
// ---------------------------------------------------------------------------

describe("ARM_FAULT guards", () => {
  it("returns error when fewer than 2 providers in band", () => {
    const state = initFailoverState([makeProvider({ nodeId: "solo" })]);
    const next = failoverReducer(state, { type: "ARM_FAULT", nodeId: "solo", fault: "429-storm" });
    expect(next.phase).toBe("error");
    expect(next.guardMessage).toContain("at least two providers");
  });

  it("returns error when arming the only servable provider", () => {
    // Build a state where one provider is already ejected via the reducer
    // (initFailoverState forces healthy, so we drive the reducer to eject one).
    let state = initFailoverState(twoProviderBand());
    state = failoverReducer(state, { type: "TOGGLE_RUN" });
    // Eject drpc via 429-storm.
    state = failoverReducer(state, { type: "ARM_FAULT", nodeId: "drpc", fault: "429-storm" });
    state = tickN(state, EJECT_THRESHOLD_429);
    const drpc = state.band.find((p) => p.nodeId === "drpc");
    expect(drpc?.status).toBe("ejected");
    // Now alchemy is the only servable provider. Trying to arm it should fail.
    const next = failoverReducer(state, { type: "ARM_FAULT", nodeId: "alchemy", fault: "429-storm" });
    expect(next.phase).toBe("error");
    expect(next.guardMessage).toContain("only provider still serving");
  });
});

// ---------------------------------------------------------------------------
// LOG_BUFFER_CAP: log is trimmed when it overflows
// ---------------------------------------------------------------------------

describe("log buffer cap", () => {
  it("does not exceed LOG_BUFFER_CAP rows", () => {
    let state = initFailoverState(twoProviderBand());
    state = failoverReducer(state, { type: "TOGGLE_RUN" });
    // Tick well beyond the cap.
    state = tickN(state, LOG_BUFFER_CAP + 50);
    expect(state.log.length).toBeLessThanOrEqual(LOG_BUFFER_CAP);
    expect(state.trimmedRows).toBeGreaterThan(0);
  });
});

// ---------------------------------------------------------------------------
// formatBlock
// ---------------------------------------------------------------------------

describe("formatBlock", () => {
  it("formats a block number with US locale separators", () => {
    expect(formatBlock(20_918_447)).toBe("20,918,447");
  });
  it("formats zero", () => {
    expect(formatBlock(0)).toBe("0");
  });
});

// ---------------------------------------------------------------------------
// simProviderFromSeed
// ---------------------------------------------------------------------------

describe("simProviderFromSeed", () => {
  it("sets status to healthy regardless of seed status", () => {
    const p = simProviderFromSeed({
      id: "alchemy",
      name: "Alchemy",
      status: "degraded",
      blockHeight: 100,
      p50Ms: 50,
      p99Ms: 200,
      p50Series: { "24h": [], "7d": [], "90d": [] },
      p99Series: { "24h": [], "7d": [], "90d": [] },
      rpsCurrent: 10,
      errorRate429: 0.01,
      uptime: { "24h": 99.9, "7d": 99.9, "90d": 99.9 },
      costPerReqNote: "26 CU/req",
    });
    expect(p.status).toBe("healthy");
  });

  it("extracts CU cost from costPerReqNote when present", () => {
    const p = simProviderFromSeed({
      id: "drpc",
      name: "dRPC",
      status: "healthy",
      blockHeight: 100,
      p50Ms: 55,
      p99Ms: 200,
      p50Series: { "24h": [], "7d": [], "90d": [] },
      p99Series: { "24h": [], "7d": [], "90d": [] },
      rpsCurrent: 10,
      errorRate429: 0.001,
      uptime: { "24h": 99.9, "7d": 99.9, "90d": 99.9 },
      costPerReqNote: "20 CU/req flat",
    });
    expect(p.costPerReqCU).toBe(20);
  });

  it("clamps p50Ms to at least 28", () => {
    const p = simProviderFromSeed({
      id: "test",
      name: "Test",
      status: "healthy",
      blockHeight: 100,
      p50Ms: 5,
      p99Ms: 10,
      p50Series: { "24h": [], "7d": [], "90d": [] },
      p99Series: { "24h": [], "7d": [], "90d": [] },
      rpsCurrent: 1,
      errorRate429: 0,
      uptime: { "24h": 100, "7d": 100, "90d": 100 },
      costPerReqNote: "unknown",
    });
    expect(p.p50Ms).toBeGreaterThanOrEqual(28);
  });
});

// ---------------------------------------------------------------------------
// ADD_PROVIDER / REMOVE_PROVIDER
// ---------------------------------------------------------------------------

describe("ADD_PROVIDER / REMOVE_PROVIDER", () => {
  it("transitions from empty to configuring when a second provider is added", () => {
    let state = initFailoverState([makeProvider({ id: "alchemy", nodeId: "alchemy" })]);
    expect(state.phase).toBe("empty");
    state = failoverReducer(state, { type: "ADD_PROVIDER", providerId: "drpc" });
    expect(state.band).toHaveLength(2);
    expect(state.phase).not.toBe("empty");
  });

  it("does not add a provider that is already in the band", () => {
    let state = initFailoverState(twoProviderBand());
    state = failoverReducer(state, { type: "ADD_PROVIDER", providerId: "alchemy" });
    expect(state.band).toHaveLength(2);
  });

  it("transitions to empty and stops ticking when band falls below 2", () => {
    let state = initFailoverState(twoProviderBand());
    state = failoverReducer(state, { type: "TOGGLE_RUN" });
    state = failoverReducer(state, { type: "REMOVE_PROVIDER", nodeId: "drpc" });
    expect(state.phase).toBe("empty");
    expect(state.ticking).toBe(false);
  });
});
