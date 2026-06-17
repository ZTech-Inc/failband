"use client";

// components/playground/failover-simulator.tsx
//
// Demo 01: the Failover Simulator. A real client-side DETERMINISTIC state
// machine (lib/playground/failover-machine.ts) driving an honest instrument:
//   - left/top: the light control rail (band roster, fault switches, run/reset)
//   - right/main: the dark instrument console (failover-band schematic + live
//     request log)
// The model advances on a fixed seeded internal clock (a setInterval dispatching
// TICK), so it is reproducible, never random. Phase 4.5 attaches the
// failover-reveal / relay-switch motion to the schematic markup this lays down.
//
// Every Key State from briefs/playground.md section 6 is here: idle, configuring,
// running, fault-injected, recovering, complete, empty, error (guarded input).
// Fault switches are genuinely disabled (not a washed-out ochre) when the band
// has fewer than two providers.

import * as React from "react";
import { Trash2Icon, PlayIcon, PauseIcon, RotateCcwIcon, ZapIcon, AlertTriangleIcon } from "lucide-react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import type { Provider } from "@/lib/data/types";
import { NO_PREFERENCE } from "@/lib/motion";
import { buildRelayThrow, buildPillFlip, buildHealthcheckProbe } from "@/lib/playground/failover-motion";
import {
  failoverReducer,
  initFailoverState,
  registerSeed,
  simProviderFromSeed,
  providerOptions,
  FAULT_SHORT,
  FAULT_LABEL,
  formatBlock,
  type FaultKind,
  type SimProvider,
  type FailoverState,
} from "@/lib/playground/failover-machine";
import { FailoverBand, type BandNode } from "@/components/schematics/failover-band";
import { RequestLog } from "@/components/playground/request-log";
import { ProviderPicker } from "@/components/playground/provider-picker";
import { SignalPill, SignalLegend, type PillState } from "@/components/playground/signal-pill";
import { cn } from "@/lib/utils";

const FAULTS: FaultKind[] = ["429-storm", "falls-behind", "latency-spike"];
const TICK_MS = 850; // steady-state cadence: ~1.2 routed calls/sec, legible

// Map the machine status to the pill state (they share the union).
function toPill(status: SimProvider["status"]): PillState {
  return status;
}

const PHASE_LABEL: Record<FailoverState["phase"], { label: string; tone: PillState | "idle" }> = {
  idle: { label: "IDLE", tone: "idle" },
  configuring: { label: "CONFIGURING", tone: "idle" },
  running: { label: "RUNNING", tone: "healthy" },
  "fault-injected": { label: "FAULT INJECTED", tone: "ejected" },
  recovering: { label: "RECOVERING", tone: "probing" },
  complete: { label: "SETTLED", tone: "healthy" },
  empty: { label: "UNDER-PROVISIONED", tone: "degraded" },
  error: { label: "BLOCKED", tone: "ejected" },
};

export function FailoverSimulator({ seedProviders }: { seedProviders: Provider[] }) {
  // Populate the seed registry so the pure reducer can look providers up by id
  // when it processes ADD_PROVIDER or RESET. Runs in an effect (not the render
  // body) to avoid mutating module-level state during React 19 concurrent render.
  React.useEffect(() => {
    registerSeed(seedProviders);
  }, [seedProviders]);

  const options = React.useMemo(() => providerOptions(seedProviders), [seedProviders]);

  // Default band: a 4-provider band that has clear ranking and room to fail over.
  const defaultBand: SimProvider[] = React.useMemo(() => {
    const wanted = ["self-hosted-hetzner", "alchemy", "drpc", "grove"];
    return wanted
      .map((id) => seedProviders.find((p) => p.id === id))
      .filter((p): p is Provider => Boolean(p))
      .map(simProviderFromSeed);
  }, [seedProviders]);

  const [state, dispatch] = React.useReducer(failoverReducer, defaultBand, initFailoverState);

  // The deterministic internal clock: dispatch TICK on a fixed interval while
  // the machine is ticking. Reduced-motion does not stop the model; it only
  // removes the animation layer (Phase 4.5), so the clock runs regardless.
  React.useEffect(() => {
    if (!state.ticking) return;
    const id = window.setInterval(() => dispatch({ type: "TICK" }), TICK_MS);
    return () => window.clearInterval(id);
  }, [state.ticking]);

  const inBand = React.useMemo(() => new Set(state.band.map((p) => p.id)), [state.band]);
  const probingNode = state.band.find((p) => p.status === "probing")?.nodeId ?? null;

  const bandNodes: BandNode[] = state.band.map((p) => ({
    nodeId: p.nodeId,
    name: p.name,
    status: toPill(p.status),
    blockHeight: p.blockHeight,
    p50Ms: p.p50Ms,
  }));

  const faultsDisabled = state.band.length < 2;

  // ----------------------------------------------------------------------
  // SIGNATURE MOTION (GSAP). The reducer already re-renders the schematic with
  // the correct END STATE on every TICK; this layer adds the mechanical relay
  // FEEL on the EDGES of meaningful transitions, so the three signature beats
  // read as distinct events (client sign-off craft note 1):
  //   beat 1  a provider's pill flips to EJECTED       (buildPillFlip)
  //   beat 2  the active edge throws to the new route  (buildRelayThrow)
  //   beat 3  the ejected node is probed back in       (healthcheck + pill flip)
  // All gated on gsap.matchMedia(no-preference): reduced-motion users get the
  // re-rendered end state with no tween. Scoped to the dark console so the ids
  // resolve locally and cleanup is automatic on unmount (useGSAP + context).
  // ----------------------------------------------------------------------
  const consoleRef = React.useRef<HTMLDivElement>(null);
  const prevActiveRef = React.useRef<string | null>(state.activeNodeId);
  const prevStatusRef = React.useRef<Map<string, PillState>>(
    new Map(state.band.map((p) => [p.nodeId, toPill(p.status)]))
  );

  // Beat 2: relay throw whenever the active route moves to a different provider.
  useGSAP(
    () => {
      const scope = consoleRef.current;
      const prev = prevActiveRef.current;
      prevActiveRef.current = state.activeNodeId;
      if (!scope) return;
      // Only punctuate a genuine reroute (not the first mount, not a no-op tick).
      if (prev === null || prev === state.activeNodeId || state.activeNodeId === null) return;
      const mm = gsap.matchMedia();
      mm.add(NO_PREFERENCE, () => {
        buildRelayThrow(scope).play(0);
      });
      return () => mm.revert();
    },
    { scope: consoleRef, dependencies: [state.activeNodeId] }
  );

  // Beats 1 + 3: stamp each pill whose state actually changed this tick, and
  // wipe in the health-check loop when a provider enters PROBING.
  useGSAP(
    () => {
      const scope = consoleRef.current;
      const prevMap = prevStatusRef.current;
      const nextMap = new Map<string, PillState>(state.band.map((p) => [p.nodeId, toPill(p.status)]));
      // Compute the set of nodes whose pill state flipped since the last render.
      const flipped: string[] = [];
      let enteredProbing = false;
      for (const [nodeId, st] of nextMap) {
        const before = prevMap.get(nodeId);
        if (before !== undefined && before !== st) {
          flipped.push(nodeId);
          if (st === "probing") enteredProbing = true;
        }
      }
      prevStatusRef.current = nextMap;
      if (!scope || flipped.length === 0) return;

      const mm = gsap.matchMedia();
      mm.add(NO_PREFERENCE, () => {
        const tl = gsap.timeline();
        // Stamp each flipped pill as its own legible beat, lightly staggered so a
        // simultaneous eject + reroute does not blur into one flash.
        flipped.forEach((nodeId, i) => {
          tl.add(buildPillFlip(scope, `pill-${nodeId}`).play(0), i * 0.04);
        });
        if (enteredProbing) {
          // The probe-back-in cue rides just after the pill stamp (beat 3).
          tl.add(buildHealthcheckProbe(scope).play(0), 0.06);
        }
      });
      return () => mm.revert();
    },
    { scope: consoleRef, dependencies: [state.band.map((p) => `${p.nodeId}:${p.status}`).join("|")] }
  );

  return (
    <div className="grid gap-[var(--space-1)] lg:grid-cols-[minmax(280px,340px)_1fr]">
      {/* ---- LEFT: the light control rail ---- */}
      <div className="flex flex-col gap-[var(--space-1)]">
        {/* Band roster */}
        <div className="rounded-[4px] border border-[var(--color-rule)] bg-[var(--color-paper-0)]">
          <div className="flex items-center justify-between border-b border-[var(--color-rule)] px-3 py-2.5">
            <h3 className="font-[var(--font-archivo)] text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-[var(--color-muted)]">
              Band roster
            </h3>
            <span className="font-mono text-[0.6875rem] text-[var(--color-muted)]">
              {state.band.length} providers
            </span>
          </div>

          <ul role="list" className="divide-y divide-[var(--color-rule)]">
            {state.band.map((p) => {
              const isActive = p.nodeId === state.activeNodeId;
              return (
                <li key={p.id} className="flex items-start justify-between gap-2 px-3 py-2.5">
                  <div className="flex min-w-0 flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[0.8125rem] text-[var(--color-ink)]">{p.nodeId}</span>
                      {isActive && (
                        <span className="font-[var(--font-archivo)] text-[0.5625rem] font-semibold uppercase tracking-[0.08em] text-[var(--color-brick)]">
                          active
                        </span>
                      )}
                    </div>
                    <span className="font-mono text-[0.6875rem] text-[var(--color-muted)]">
                      blk {formatBlock(p.blockHeight)} · {p.p50Ms}ms · {p.costNote}
                    </span>
                    <SignalPill state={toPill(p.status)} className="mt-0.5 self-start" />
                  </div>
                  <button
                    type="button"
                    onClick={() => dispatch({ type: "REMOVE_PROVIDER", nodeId: p.nodeId })}
                    aria-label={`Remove ${p.nodeId} from the band`}
                    className={cn(
                      "inline-flex size-11 shrink-0 items-center justify-center rounded-[4px]",
                      "text-[var(--color-muted)]",
                      "transition-colors duration-[120ms]",
                      "hover:bg-[var(--color-paper-1)] hover:text-[var(--color-signal-red)]",
                      "focus-visible:outline-2 focus-visible:outline-[var(--color-brick)] focus-visible:outline-offset-2"
                    )}
                  >
                    <Trash2Icon className="size-4" />
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="border-t border-[var(--color-rule)] p-3">
            <ProviderPicker options={options} inBand={inBand} onAdd={(id) => dispatch({ type: "ADD_PROVIDER", providerId: id })} />
          </div>
        </div>

        {/* Fault switches */}
        <fieldset
          className="rounded-[4px] border border-[var(--color-rule)] bg-[var(--color-paper-0)]"
          aria-describedby={faultsDisabled ? "fault-hint" : undefined}
        >
          <legend className="sr-only">Inject a fault on a provider</legend>
          <div className="flex items-center justify-between border-b border-[var(--color-rule)] px-3 py-2.5">
            <span className="font-[var(--font-archivo)] text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-[var(--color-muted)]">
              Fault switches
            </span>
          </div>

          {faultsDisabled && (
            <p id="fault-hint" className="border-b border-[var(--color-rule)] bg-[var(--color-paper-1)] px-3 py-2.5 font-[var(--font-archivo)] text-[0.8125rem] leading-snug text-[var(--color-muted)]">
              Add at least two providers so the band has somewhere to fail over to.
            </p>
          )}

          <div className="flex flex-col gap-2 p-3">
            {state.band.length >= 1 && (
              <FaultRail band={state.band} disabled={faultsDisabled} onArm={(nodeId, fault) => dispatch({ type: "ARM_FAULT", nodeId, fault })} />
            )}
          </div>
        </fieldset>

        {/* Run / reset */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => dispatch({ type: "TOGGLE_RUN" })}
            disabled={faultsDisabled}
            className={cn("btn-press btn-press-primary flex-1", "disabled:opacity-100")}
            data-variant="primary"
          >
            {state.ticking ? <PauseIcon className="size-3.5" /> : <PlayIcon className="size-3.5" />}
            {state.ticking ? "Pause" : "Run"}
          </button>
          <button
            type="button"
            onClick={() => dispatch({ type: "RESET" })}
            className="btn-press btn-press-secondary"
            data-variant="secondary"
          >
            <RotateCcwIcon className="size-3.5" />
            Reset
          </button>
        </div>

        {/* Guard message (error state) */}
        {state.guardMessage && (
          <div role="alert" className="flex items-start gap-2 rounded-[4px] border border-[var(--color-signal-red)] bg-[var(--color-paper-1)] px-3 py-2.5">
            <AlertTriangleIcon className="mt-px size-4 shrink-0 text-[var(--color-signal-red)]" aria-hidden="true" />
            <p className="font-[var(--font-archivo)] text-[0.8125rem] leading-snug text-[var(--color-ink)]">{state.guardMessage}</p>
          </div>
        )}
      </div>

      {/* ---- RIGHT: the dark instrument console ---- */}
      <div ref={consoleRef} data-theme="dark" className="dark flex flex-col overflow-hidden rounded-[6px] border border-[var(--color-dk-grid)] bg-[var(--color-dk-ground)] text-[var(--color-dk-text)]">
        {/* Console header: phase pill + legend */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-dk-grid)] px-3 py-2.5">
          <div className="flex items-center gap-2">
            <span className="font-[var(--font-archivo)] text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-[var(--color-dk-muted)]">
              Failover console
            </span>
            <PhasePill phase={state.phase} />
          </div>
          <SignalLegend compact />
        </div>

        {/* The schematic (or empty/under-provisioned state) */}
        <div className="border-b border-[var(--color-dk-grid)] p-[var(--space-1)]">
          {state.band.length < 2 ? (
            <EmptyBand />
          ) : (
            <FailoverBand nodes={bandNodes} activeNodeId={state.activeNodeId} probingNodeId={probingNode} variant="dark" />
          )}
        </div>

        {/* The live request log */}
        <RequestLog rows={state.log} trimmedRows={state.trimmedRows} running={state.ticking} />
      </div>
    </div>
  );
}

// The fault-switch rail: for each provider, a row of three equipment switches.
function FaultRail({
  band,
  disabled,
  onArm,
}: {
  band: SimProvider[];
  disabled: boolean;
  onArm: (nodeId: string, fault: FaultKind) => void;
}) {
  return (
    <div className="flex flex-col gap-2.5">
      {band.map((p) => {
        const ejected = p.status === "ejected" || p.status === "probing";
        return (
          <div key={p.id} className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[0.75rem] text-[var(--color-ink)]">{p.nodeId}</span>
              {p.armedFault && (
                <span className="inline-flex items-center gap-1 font-[var(--font-archivo)] text-[0.5625rem] font-semibold uppercase tracking-[0.08em] text-[var(--color-signal-amber)]">
                  <ZapIcon className="size-2.5" aria-hidden="true" />
                  armed: {FAULT_SHORT[p.armedFault]}
                </span>
              )}
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {FAULTS.map((fault) => {
                const armed = p.armedFault === fault;
                const isDisabled = disabled || ejected;
                return (
                  <button
                    key={fault}
                    type="button"
                    disabled={isDisabled}
                    aria-pressed={armed}
                    aria-label={`Inject ${FAULT_LABEL[fault]} on ${p.nodeId}`}
                    onClick={() => onArm(p.nodeId, fault)}
                    className={cn(
                      "chip-select min-h-11 px-1.5 text-[0.5625rem] leading-tight",
                      isDisabled && "cursor-not-allowed border-[var(--color-neutral-3)] !text-[var(--color-muted)] opacity-100 hover:border-[var(--color-neutral-3)]"
                    )}
                  >
                    {FAULT_SHORT[fault]}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function PhasePill({ phase }: { phase: FailoverState["phase"] }) {
  const info = PHASE_LABEL[phase];
  if (info.tone === "idle") {
    return (
      <span className="pill border-[var(--color-dk-grid)] text-[var(--color-dk-muted)]">
        <span className="inline-block size-2 rounded-[1px] border border-current" aria-hidden="true" />
        {info.label}
      </span>
    );
  }
  return <SignalPill state={info.tone} />;
}

function EmptyBand() {
  return (
    <div className="flex min-h-[200px] flex-col items-center justify-center gap-3 rounded-[4px] border border-dashed border-[var(--color-dk-grid)] px-4 py-8 text-center">
      <svg viewBox="0 0 48 32" width="64" height="42" aria-hidden="true">
        <rect x="1" y="6" width="20" height="20" rx="2" fill="none" stroke="#2B3740" strokeWidth="1.25" strokeDasharray="3 3" />
        <rect x="27" y="6" width="20" height="20" rx="2" fill="none" stroke="#2B3740" strokeWidth="1.25" strokeDasharray="3 3" />
      </svg>
      <p className="max-w-[40ch] font-[var(--font-archivo)] text-[0.875rem] leading-relaxed text-[var(--color-dk-muted)]">
        A band needs redundancy. Add two or more providers, then inject a fault to see the router fail over.
      </p>
    </div>
  );
}
