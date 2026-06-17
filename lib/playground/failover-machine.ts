// lib/playground/failover-machine.ts
//
// The Failover Simulator state machine. A PURE, DETERMINISTIC, SEEDED reducer
// over modeled provider data. No randomness, no wall clock: every transition is
// a function of (state, action), and the only "clock" is an explicit `tick`
// action the UI dispatches on a fixed interval. This is the honest core the
// brief demands (briefs/playground.md section 6, client-decisions section 3):
// the router ejects a faulted provider by the CANON RULE
//   1. highest block height, then 2. lowest latency, then 3. lowest cost-per-req
// reroutes the active edge, and probes the ejected provider back in.
//
// It is framework-free (no React) so it can be reasoned about and reused.
// The UI (components/playground/failover-simulator.tsx) drives it; Phase 4.5
// attaches motion to the markup, never to this logic.

import type { Provider } from "@/lib/data/types";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type FaultKind = "429-storm" | "falls-behind" | "latency-spike";

/** The live runtime status of a provider inside the simulator. */
export type SimStatus = "healthy" | "degraded" | "ejected" | "probing";

/** A provider as the simulator tracks it (live, mutable copy of seed data). */
export interface SimProvider {
  id: string;
  /** node-suffix used for SVG ids (#node-<nodeId>, #pill-<nodeId>). */
  nodeId: string;
  name: string;
  status: SimStatus;
  blockHeight: number;
  p50Ms: number;
  /** flat cost-per-request in CU, the routing tiebreak (lower wins). */
  costPerReqCU: number;
  /** short cost characterization for the roster row. */
  costNote: string;
  /** consecutive 429s observed (the circuit-breaker counter). */
  consecutive429: number;
  /** the fault currently armed on this provider, if any. */
  armedFault: FaultKind | null;
  /** ticks remaining before a probing provider recovers. */
  probeTicksLeft: number;
}

/** One routed-call row in the live request log. */
export interface LogRow {
  id: number;
  /** "call" = a routed RPC call; "event" = a diagnostic line (eject/reroute/probe). */
  kind: "call" | "event";
  provider?: string; // mono provider name (call rows)
  method?: string; // eth_getLogs / eth_chainId (call rows)
  outcome?: string; // "200 OK" | "429" | "timeout" (call rows)
  outcomeTone?: "ok" | "warn" | "fail"; // drives the row's signal color
  cu?: number; // CU cost (call rows)
  /** diagnostic text for event rows (the in-voice line). */
  text?: string;
  eventTone?: "fail" | "info" | "ok"; // drives event-row glyph + color
}

export type RunPhase =
  | "idle" // first load: healthy default band, nothing running
  | "configuring" // adding/removing providers (band not running)
  | "running" // steady state: routing to top-ranked healthy provider
  | "fault-injected" // a fault is armed and progressing toward ejection
  | "recovering" // an ejected provider is being probed back in
  | "complete" // settled after an incident; reader can read the log
  | "empty" // fewer than 2 providers
  | "error"; // a guarded impossible action was attempted

export interface FailoverState {
  phase: RunPhase;
  band: SimProvider[];
  /** nodeId of the provider currently serving the active edge, or null. */
  activeNodeId: string | null;
  log: LogRow[];
  /** monotonic id source for log rows. */
  nextLogId: number;
  /** monotonic tick counter (the deterministic seed for method/provider choice). */
  tick: number;
  /** rolling count of log rows trimmed off the top (kept honest, DOM stays light). */
  trimmedRows: number;
  /** a transient guard message for the error phase. */
  guardMessage: string | null;
  /** true while the deterministic clock should be ticking. */
  ticking: boolean;
}

export type FailoverAction =
  | { type: "ADD_PROVIDER"; providerId: string }
  | { type: "REMOVE_PROVIDER"; nodeId: string }
  | { type: "ARM_FAULT"; nodeId: string; fault: FaultKind }
  | { type: "TICK" }
  | { type: "TOGGLE_RUN" }
  | { type: "RESET" }
  | { type: "CLEAR_GUARD" };

// ---------------------------------------------------------------------------
// Constants (canon)
// ---------------------------------------------------------------------------

/** CU cost per method (client-decisions section 3: getLogs 75+, chainId 5). */
const CU_BY_METHOD: Record<string, number> = {
  eth_getLogs: 78,
  eth_chainId: 5,
  eth_blockNumber: 10,
  eth_call: 26,
  eth_getBalance: 19,
};

/** The deterministic method rotation (seeded by tick, never random). */
const METHOD_CYCLE = [
  "eth_getLogs",
  "eth_chainId",
  "eth_blockNumber",
  "eth_call",
  "eth_getLogs",
  "eth_getBalance",
];

/** Circuit-breaker threshold: eject after this many consecutive 429s. */
export const EJECT_THRESHOLD_429 = 3;

/** Block-height tolerance: a provider this far behind the band tip is ejected. */
const BLOCK_LAG_TOLERANCE = 6;

/** Latency past this (ms) loses every tiebreak and ejects past the timeout. */
const LATENCY_TIMEOUT_MS = 900;

/** Ticks an ejected provider sits EJECTED (circuit open) before probing starts. */
const COOLDOWN_TICKS = 2;

/** Ticks an ejected provider spends PROBING before it recovers. */
const PROBE_TICKS = 3;

/** Total ticks from eject to recovery (cool-down, then probe). */
const EJECT_TOTAL_TICKS = COOLDOWN_TICKS + PROBE_TICKS;

/** Max rendered log rows before trimming the oldest (rolling window). */
export const LOG_BUFFER_CAP = 200;

/** The canonical provider catalog the picker offers (lowercased node ids). */
export interface ProviderOption {
  providerId: string;
  nodeId: string;
  name: string;
}

// ---------------------------------------------------------------------------
// Seed mapping: seed Provider -> SimProvider
// ---------------------------------------------------------------------------

/** Map a seed provider id to the motion-plan node suffix (#node-<nodeId>). */
export function toNodeId(providerId: string): string {
  // self-hosted-hetzner -> selfhosted; goldsky-edge -> goldsky; grove -> grove
  if (providerId.startsWith("self-hosted")) return "selfhosted";
  if (providerId.startsWith("goldsky")) return "goldsky";
  return providerId.replace(/-.*$/, "");
}

/** Extract a flat CU/req number from a seed cost note, best-effort, for the tiebreak. */
function costCUFromProvider(p: Provider): number {
  // dRPC is the canonical flat-20-CU/req contrast point.
  const m = p.costPerReqNote.match(/(\d+)\s*CU\/req/i);
  if (m) return Number(m[1]);
  // Fallback heuristic by provider so the tiebreak is deterministic and plausible.
  const byId: Record<string, number> = {
    alchemy: 26,
    drpc: 20,
    grove: 22,
    "goldsky-edge": 24,
    quicknode: 30,
    chainstack: 28,
    "self-hosted-hetzner": 16,
  };
  return byId[p.id] ?? 25;
}

/** A short cost characterization for the roster row. */
function costNoteFromProvider(p: Provider): string {
  const cu = costCUFromProvider(p);
  return `${cu} CU/req`;
}

export function simProviderFromSeed(p: Provider): SimProvider {
  return {
    id: p.id,
    nodeId: toNodeId(p.id),
    name: p.name,
    status: "healthy", // the simulator always starts a provider healthy
    blockHeight: p.blockHeight,
    p50Ms: Math.max(28, p.p50Ms || 60),
    costPerReqCU: costCUFromProvider(p),
    costNote: costNoteFromProvider(p),
    consecutive429: 0,
    armedFault: null,
    probeTicksLeft: 0,
  };
}

/** Build the list of pickable providers from the full seed list. */
export function providerOptions(all: Provider[]): ProviderOption[] {
  return all.map((p) => ({
    providerId: p.id,
    nodeId: toNodeId(p.id),
    name: p.name,
  }));
}

// ---------------------------------------------------------------------------
// Ranking (the canon rule) and routing
// ---------------------------------------------------------------------------

/** Providers eligible to serve traffic (healthy or degraded, never ejected/probing). */
function servable(band: SimProvider[]): SimProvider[] {
  return band.filter((p) => p.status === "healthy" || p.status === "degraded");
}

/**
 * Rank servable providers by the CANON RULE and return the winner's nodeId.
 *   1. highest block height
 *   2. then lowest p50 latency
 *   3. then lowest cost-per-request
 * Healthy providers always outrank degraded ones at equal standing.
 */
export function rankActive(band: SimProvider[]): string | null {
  const pool = servable(band);
  if (pool.length === 0) return null;
  const sorted = [...pool].sort((a, b) => {
    // Prefer healthy over degraded first (a degraded provider is a worse pick).
    const healthRank = (p: SimProvider) => (p.status === "healthy" ? 0 : 1);
    if (healthRank(a) !== healthRank(b)) return healthRank(a) - healthRank(b);
    if (b.blockHeight !== a.blockHeight) return b.blockHeight - a.blockHeight;
    if (a.p50Ms !== b.p50Ms) return a.p50Ms - b.p50Ms;
    return a.costPerReqCU - b.costPerReqCU;
  });
  return sorted[0].nodeId;
}

/** The current band tip (highest block height across all providers). */
function bandTip(band: SimProvider[]): number {
  return band.reduce((max, p) => Math.max(max, p.blockHeight), 0);
}

// ---------------------------------------------------------------------------
// Reducer helpers
// ---------------------------------------------------------------------------

function pushLog(state: FailoverState, row: Omit<LogRow, "id">): FailoverState {
  const id = state.nextLogId;
  let log = [...state.log, { ...row, id }];
  let trimmedRows = state.trimmedRows;
  if (log.length > LOG_BUFFER_CAP) {
    const overflow = log.length - LOG_BUFFER_CAP;
    log = log.slice(overflow);
    trimmedRows += overflow;
  }
  return { ...state, log, nextLogId: id + 1, trimmedRows };
}

/** Derive the phase from the band shape, preserving incident phases. */
function derivePhase(band: SimProvider[], current: RunPhase): RunPhase {
  if (band.length < 2) return "empty";
  if (current === "empty") return "configuring";
  return current;
}

// ---------------------------------------------------------------------------
// Initial state
// ---------------------------------------------------------------------------

/**
 * Build the initial simulator state from a default band.
 * The default band is the first `count` healthy providers from the seed list,
 * so the page loads showing a healthy assembled band (the idle state).
 */
export function initFailoverState(defaultBand: SimProvider[]): FailoverState {
  const band = defaultBand.map((p) => ({ ...p, status: "healthy" as SimStatus }));
  const activeNodeId = rankActive(band);
  const phase: RunPhase = band.length < 2 ? "empty" : "idle";
  return {
    phase,
    band,
    activeNodeId,
    log: [],
    nextLogId: 1,
    tick: 0,
    trimmedRows: 0,
    guardMessage: null,
    ticking: false,
  };
}

// ---------------------------------------------------------------------------
// The reducer
// ---------------------------------------------------------------------------

export function failoverReducer(
  state: FailoverState,
  action: FailoverAction
): FailoverState {
  switch (action.type) {
    // -------------------------------------------------------------------
    case "ADD_PROVIDER": {
      if (state.band.some((p) => p.id === action.providerId)) return state;
      // Pull the canonical seed values for this provider id.
      const seed = SEED_BY_ID[action.providerId];
      if (!seed) return state;
      const next: SimProvider = { ...seed, status: "healthy" };
      const band = [...state.band, next];
      const phase = derivePhase(band, state.phase === "empty" ? "configuring" : state.phase === "idle" ? "configuring" : state.phase);
      return {
        ...state,
        band,
        phase,
        activeNodeId: rankActive(band),
        guardMessage: null,
      };
    }

    // -------------------------------------------------------------------
    case "REMOVE_PROVIDER": {
      const band = state.band.filter((p) => p.nodeId !== action.nodeId);
      const phase = band.length < 2 ? "empty" : "configuring";
      return {
        ...state,
        band,
        phase,
        activeNodeId: rankActive(band),
        ticking: band.length < 2 ? false : state.ticking,
        guardMessage: null,
      };
    }

    // -------------------------------------------------------------------
    case "ARM_FAULT": {
      // Guard: cannot inject a fault on an under-provisioned band.
      if (state.band.length < 2) {
        return {
          ...state,
          phase: "error",
          guardMessage:
            "Add at least two providers so the band has somewhere to fail over to.",
        };
      }
      const target = state.band.find((p) => p.nodeId === action.nodeId);
      if (!target) return state;
      // Guard: cannot eject the only servable provider.
      const servableCount = servable(state.band).length;
      if (servableCount <= 1 && (target.status === "healthy" || target.status === "degraded")) {
        return {
          ...state,
          phase: "error",
          guardMessage:
            "That is the only provider still serving traffic. Add another so the router has somewhere to reroute.",
        };
      }
      const band = state.band.map((p) =>
        p.nodeId === action.nodeId
          ? { ...p, armedFault: action.fault, consecutive429: 0 }
          : p
      );
      let next: FailoverState = {
        ...state,
        band,
        phase: "fault-injected",
        ticking: true,
        guardMessage: null,
        activeNodeId: rankActive(band),
      };
      // Stamp the diagnostic that the fault was armed.
      const faultLabel = FAULT_LABEL[action.fault];
      next = pushLog(next, {
        kind: "event",
        eventTone: "info",
        text: `Fault armed on ${target.name}: ${faultLabel}. Watching the circuit breaker.`,
      });
      return next;
    }

    // -------------------------------------------------------------------
    case "TICK": {
      if (state.band.length < 2) return state;
      let next = { ...state, tick: state.tick + 1 };
      const tip = bandTip(state.band);

      // 1. Advance the chain: every healthy/degraded provider ticks block height
      //    forward, EXCEPT a provider arming the "falls-behind" fault (it stalls).
      let band = next.band.map((p) => {
        if (p.status === "ejected") return p; // ejected providers freeze
        if (p.status === "probing") return p; // handled below
        const stalls = p.armedFault === "falls-behind";
        const advance = stalls ? 0 : 1;
        // latency-spike fault: latency climbs each tick toward the timeout.
        let p50 = p.p50Ms;
        if (p.armedFault === "latency-spike") {
          p50 = Math.min(LATENCY_TIMEOUT_MS + 120, Math.round(p.p50Ms + 140));
        }
        return { ...p, blockHeight: p.blockHeight + advance, p50Ms: p50 };
      });
      next = { ...next, band };

      // 2. Process the active provider's routed call for this tick (steady log).
      //    Skip it if the active provider has a fault armed: its failing call is
      //    logged by step 3, so it never logs a 200 OK and a 429 in one tick.
      const activeNode = next.activeNodeId;
      const active = band.find((p) => p.nodeId === activeNode);
      if (
        active &&
        active.status !== "ejected" &&
        active.status !== "probing" &&
        !active.armedFault
      ) {
        const method = METHOD_CYCLE[next.tick % METHOD_CYCLE.length];
        const cu = CU_BY_METHOD[method] ?? 12;
        next = pushLog(next, {
          kind: "call",
          provider: active.name,
          method,
          outcome: "200 OK",
          outcomeTone: "ok",
          cu,
        });
      }

      // 3. Process armed faults on each provider deterministically.
      band = next.band.map((p) => p);
      let mutated = false;
      for (let i = 0; i < band.length; i++) {
        const p = band[i];
        if (!p.armedFault || p.status === "ejected" || p.status === "probing") continue;

        if (p.armedFault === "429-storm") {
          // The faulted provider throws a 429 this tick.
          const consecutive429 = p.consecutive429 + 1;
          band[i] = {
            ...p,
            status: "degraded",
            consecutive429,
          };
          mutated = true;
          next = pushLog(next, {
            kind: "call",
            provider: p.name,
            method: "eth_getLogs",
            outcome: "429",
            outcomeTone: "fail",
            cu: 0,
          });
          if (consecutive429 >= EJECT_THRESHOLD_429) {
            band[i] = { ...band[i], status: "ejected", probeTicksLeft: EJECT_TOTAL_TICKS, armedFault: null };
            next = ejectAndReroute(next, band, band[i], `Provider ejected after ${EJECT_THRESHOLD_429} consecutive 429s.`);
            band = next.band.map((x) => x);
          }
        } else if (p.armedFault === "falls-behind") {
          // The provider stalled (step 1). If it has fallen outside tolerance, eject.
          band[i] = { ...p, status: "degraded" };
          mutated = true;
          const lag = tip - p.blockHeight;
          if (lag >= BLOCK_LAG_TOLERANCE) {
            band[i] = { ...band[i], status: "ejected", probeTicksLeft: EJECT_TOTAL_TICKS, armedFault: null };
            next = ejectAndReroute(
              next,
              band,
              band[i],
              `Provider fell ${lag} blocks behind the chain tip (tolerance ${BLOCK_LAG_TOLERANCE}).`
            );
            band = next.band.map((x) => x);
          }
        } else if (p.armedFault === "latency-spike") {
          band[i] = { ...p, status: "degraded" };
          mutated = true;
          if (p.p50Ms >= LATENCY_TIMEOUT_MS) {
            band[i] = { ...band[i], status: "ejected", probeTicksLeft: EJECT_TOTAL_TICKS, armedFault: null };
            next = ejectAndReroute(
              next,
              band,
              band[i],
              `Provider exceeded the ${LATENCY_TIMEOUT_MS} ms timeout (p50 ${band[i].p50Ms} ms).`
            );
            band = next.band.map((x) => x);
          }
        }
      }
      if (mutated) next = { ...next, band };

      // 4. Advance the recovery lifecycle: an ejected provider sits with the
      //    circuit OPEN for COOLDOWN_TICKS, then flips to PROBING (the dashed
      //    health-check loop activates), then recovers to HEALTHY and re-enters
      //    ranking. probeTicksLeft runs EJECT_TOTAL_TICKS -> 0 across both phases.
      band = next.band.map((p) => p);
      let recovered = false;
      for (let i = 0; i < band.length; i++) {
        const p = band[i];
        if (p.status !== "ejected" && p.status !== "probing") continue;
        const probeTicksLeft = p.probeTicksLeft - 1;

        if (probeTicksLeft <= 0) {
          // Recover: catch the block height up to the tip and re-enter ranking.
          band[i] = {
            ...p,
            status: "healthy",
            probeTicksLeft: 0,
            blockHeight: bandTip(band),
            p50Ms: SEED_BY_ID[p.id]?.p50Ms ?? p.p50Ms,
            consecutive429: 0,
          };
          recovered = true;
          next = pushLog({ ...next, band }, {
            kind: "event",
            eventTone: "ok",
            text: `${p.name} passed its health check, caught up to block ${formatBlock(band[i].blockHeight)}, and re-entered ranking as HEALTHY.`,
          });
          band = next.band.map((x) => x);
        } else if (p.status === "ejected" && probeTicksLeft <= PROBE_TICKS) {
          // Cool-down elapsed: begin probing the provider back in.
          band[i] = { ...p, status: "probing", probeTicksLeft };
          next = pushLog({ ...next, band }, {
            kind: "event",
            eventTone: "info",
            text: `Cool-down elapsed for ${p.name}. Probing it back in over the health-check path.`,
          });
          band = next.band.map((x) => x);
        } else {
          band[i] = { ...p, probeTicksLeft };
        }
      }
      next = { ...next, band };

      // 5. Recompute the active edge and the phase.
      const newActive = rankActive(next.band);
      next = { ...next, activeNodeId: newActive };

      const anyProbing = next.band.some((p) => p.status === "probing");
      const anyArmed = next.band.some((p) => p.armedFault);
      const anyEjected = next.band.some((p) => p.status === "ejected");
      let phase: RunPhase = next.phase;
      if (anyArmed) phase = "fault-injected";
      else if (anyProbing) phase = "recovering";
      else if (recovered && !anyEjected) phase = "complete";
      else if (phase === "fault-injected" || phase === "recovering") {
        phase = anyEjected ? "recovering" : "complete";
      }
      next = { ...next, phase };

      return next;
    }

    // -------------------------------------------------------------------
    case "TOGGLE_RUN": {
      if (state.band.length < 2) {
        return {
          ...state,
          phase: "error",
          guardMessage:
            "A band needs redundancy. Add two or more providers, then inject a fault to see the router fail over.",
        };
      }
      const ticking = !state.ticking;
      let next: FailoverState = {
        ...state,
        ticking,
        phase: ticking ? (state.phase === "idle" || state.phase === "configuring" || state.phase === "complete" ? "running" : state.phase) : state.phase,
        guardMessage: null,
      };
      if (ticking && state.log.length === 0) {
        next = pushLog(next, {
          kind: "event",
          eventTone: "info",
          text: `Band assembled with ${state.band.length} providers. Routing to the top-ranked healthy provider by block height, then latency, then cost.`,
        });
      }
      return next;
    }

    // -------------------------------------------------------------------
    case "RESET": {
      const band = state.band.map((p) => ({
        ...SEED_BY_ID[p.id]!,
        status: "healthy" as SimStatus,
      }));
      return {
        ...state,
        band,
        phase: band.length < 2 ? "empty" : "idle",
        activeNodeId: rankActive(band),
        log: [],
        nextLogId: 1,
        tick: 0,
        trimmedRows: 0,
        guardMessage: null,
        ticking: false,
      };
    }

    // -------------------------------------------------------------------
    case "CLEAR_GUARD": {
      // Return to a non-error phase consistent with the band.
      const phase = state.band.length < 2 ? "empty" : state.ticking ? "running" : "configuring";
      return { ...state, guardMessage: null, phase };
    }

    default:
      return state;
  }
}

/**
 * Eject a provider and reroute the active edge to the next-ranked healthy
 * provider, stamping the diagnostic log line with the new target and a
 * plausible (deterministic) reroute time.
 */
function ejectAndReroute(
  state: FailoverState,
  band: SimProvider[],
  ejected: SimProvider,
  reason: string
): FailoverState {
  const newActive = rankActive(band);
  const target = band.find((p) => p.nodeId === newActive);
  // Deterministic reroute time derived from the tick, in the 120 to 260 ms band.
  const rerouteMs = 120 + ((state.tick * 37) % 140);
  const targetName = target ? target.name : "no healthy provider";
  let next = { ...state, band, activeNodeId: newActive };
  // The ejected provider's failing call.
  next = pushLog(next, {
    kind: "event",
    eventTone: "fail",
    text: `${reason} Rerouted to ${targetName} in ${rerouteMs} ms. Probing the ejected provider back in.`,
  });
  return next;
}

// ---------------------------------------------------------------------------
// Labels and formatting
// ---------------------------------------------------------------------------

export const FAULT_LABEL: Record<FaultKind, string> = {
  "429-storm": "429 storm",
  "falls-behind": "falls behind on block height",
  "latency-spike": "latency spike",
};

export const FAULT_SHORT: Record<FaultKind, string> = {
  "429-storm": "429 STORM",
  "falls-behind": "FALLS BEHIND",
  "latency-spike": "LATENCY SPIKE",
};

export function formatBlock(n: number): string {
  return n.toLocaleString("en-US");
}

// ---------------------------------------------------------------------------
// Seed registry (populated once by the client component from getAdapter)
// ---------------------------------------------------------------------------
//
// The reducer needs canonical seed values when re-adding a provider. The client
// component calls `registerSeed` once with the adapter's provider list so the
// pure reducer can look records up by id without importing the data layer.

const SEED_BY_ID: Record<string, SimProvider> = {};

export function registerSeed(providers: Provider[]): void {
  for (const p of providers) {
    SEED_BY_ID[p.id] = simProviderFromSeed(p);
  }
}

export function seedById(id: string): SimProvider | undefined {
  return SEED_BY_ID[id];
}
