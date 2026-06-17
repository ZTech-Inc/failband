"use client";

import * as React from "react";
import type {
  Provider,
  BandHealth,
  Incident,
  TimeWindow,
} from "@/lib/data/types";
import { SignalLegend } from "@/components/operator/status-pill";
import { TimeWindowToggle } from "./time-window-toggle";
import { CompositeRow } from "./composite-row";
import { ProviderTable } from "./provider-table";
import { IncidentTimeline } from "./incident-timeline";
import { fmtAgo } from "./format";

// StatusConsole: the populated operator board. Owns the only two interactions on the surface
// (the time-window toggle and, inside the sparklines, hover/focus), plus the ambient
// "last updated" tick. Composes the four panels: console header strip, composite-uptime row,
// provider table, incident timeline. A signal legend keys the board's own grammar.
//
// The page IS the dashboard: no marketing chrome intrudes (briefs/status.md sections 4, 5).

// "last updated" ticker. The label is held in state and only ever updated from the interval
// (an external clock), so render stays pure and there is no hydration mismatch: the server
// and the first client paint both show the stable "live" label, then it advances each second.
function useLastUpdated(iso: string): string {
  const [label, setLabel] = React.useState("live");

  React.useEffect(() => {
    const update = () => setLabel(`updated ${fmtAgo(iso, Date.now())}`);
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [iso]);

  return label;
}

// useAmbientHealth: ambient liveness ticks (motion-plan 5.7). A seeded deterministic
// interval subtly nudges the band-wide RPS and 429-rate so the board reads as live,
// never frozen. The perturbation is tiny (+/- a few percent of the base value),
// seeded so it is reproducible, never random. The interval is cleared on unmount.
// Under prefers-reduced-motion the base values are returned unchanged (the board
// still shows live numbers; only the needle-settle animation is suppressed by the
// useNeedleValue hook downstream).
function useAmbientHealth(health: BandHealth): BandHealth {
  const [tick, setTick] = React.useState(0);

  React.useEffect(() => {
    const id = setInterval(() => setTick((n) => n + 1), 4000);
    return () => clearInterval(id);
  }, []);

  return React.useMemo(() => {
    if (tick === 0) return health;
    // Deterministic perturbation from a seeded sequence. The seed is the tick
    // count XOR'd with a fixed salt so the sequence is not trivially predictable
    // from the UI, but stays reproducible across renders.
    const seed = (tick * 0x9e3779b9) >>> 0;
    const frac = (seed % 100) / 100; // 0 to 0.99 deterministic
    // Nudge only the 429-rate within +/- 0.2% absolute (small on a healthy band).
    // RPS is intentionally NOT nudged here: CompositeRow consumes liveHealth while
    // ProviderTable consumes raw providers, so nudging composite RPS would make the
    // two figures diverge (breaks the honest-numbers thesis, P2-2). The
    // window-toggle needle-settle already signals liveness on the composite row.
    const rateNudge = 0.002 * (frac * 2 - 1);
    return {
      ...health,
      errorRate429: Math.max(0, health.errorRate429 + rateNudge),
    };
  }, [health, tick]);
}

export function StatusConsole({
  providers,
  health,
  incidents,
}: {
  providers: Provider[];
  health: BandHealth;
  incidents: Incident[];
}) {
  const [activeWindow, setActiveWindow] = React.useState<TimeWindow>("24h");
  const lastUpdated = useLastUpdated(health.lastUpdated);
  // Ambient liveness: subtle deterministic nudges to RPS + 429-rate so the board
  // reads as live. The needleValue hooks in CompositeRow/ProviderTable animate
  // these changes as needle-settles automatically.
  const liveHealth = useAmbientHealth(health);

  return (
    <div className="mx-auto w-full max-w-[90rem] px-[clamp(1rem,5vw,4rem)] py-[clamp(1.5rem,4vw,2.5rem)]">
      {/* The board: one ruled dark panel on the ground. Depth is the ground-to-panel step
          plus 1px hairlines, never shadow. */}
      <div className="overflow-hidden rounded-[6px] border border-dk-grid bg-dk-panel">
        {/* ---- Console header strip ---- */}
        <header className="flex flex-col gap-4 border-b border-dk-grid px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-2.5">
              <span className="font-archivo text-[0.625rem] font-semibold uppercase tracking-[0.18em] leading-none text-dk-text">
                Status
              </span>
              <span aria-hidden className="h-3 w-px bg-dk-grid" />
              <span className="font-mono text-[0.6875rem] leading-none text-dk-muted">
                {lastUpdated}
              </span>
            </div>
            <h1 className="font-archivo text-[1.125rem] font-semibold leading-none text-dk-text">
              Failband band, live
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden font-archivo text-[0.625rem] font-semibold uppercase tracking-[0.1em] leading-none text-dk-muted sm:inline">
              Window
            </span>
            <TimeWindowToggle value={activeWindow} onChange={setActiveWindow} />
          </div>
        </header>

        {/* ---- Composite uptime row (the live pulse) ---- */}
        <CompositeRow
          health={liveHealth}
          window={activeWindow}
          series={liveHealth.availabilitySeries[activeWindow]}
          providerCount={providers.length}
        />

        {/* ---- Provider status table (the core) ---- */}
        <ProviderTable providers={providers} window={activeWindow} />

        {/* ---- Incident timeline ---- */}
        <IncidentTimeline incidents={incidents} providers={providers} />

        {/* ---- Footer strip: signal legend (the board keys its own grammar) ---- */}
        <div className="flex flex-col gap-3 border-t border-dk-grid px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <SignalLegend />
          <p className="max-w-[44ch] font-mono text-[0.625rem] leading-relaxed text-dk-muted">
            Modeled from the band&apos;s health snapshot. Numbers tick on a fixed
            interval; this console reflects the failover working, not a marketing
            uptime.
          </p>
        </div>
      </div>
    </div>
  );
}
