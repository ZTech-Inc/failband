"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import type { BandHealth, TimeWindow } from "@/lib/data/types";
import { Sparkline } from "@/components/operator/sparkline";
import { useCountUp } from "./use-count-up";
import { useNeedleValue } from "./use-needle-value";
import {
  WINDOWS,
  WINDOW_LABEL,
  WINDOW_SPAN_NOTE,
  fmtUptime,
  fmtRps,
  fmtRate,
} from "./format";

// CompositeRow: the band's live pulse at the top of the board.
//
// briefs/status.md section 5.2: three honest composite-uptime figures side by side
// (24h / 7d / 90d), the active window emphasized, NOT a single giant hero metric (the
// hero-metric template is banned). A composite-availability sparkline sits beneath, with a
// stamped COMPOSITE UPTIME label. Current band-wide RPS and 429-rate sit alongside as mono
// readouts so the live pulse of the band is the first thing read. Uptime is always 99.9x,
// never 100 (the hard rule).

function UptimeFigure({
  window,
  value,
  active,
  countUp,
}: {
  window: TimeWindow;
  value: number;
  active: boolean;
  countUp: boolean;
}) {
  // The count-up delight plays once on the active figure (motion-plan 6.1); the inactive
  // figures render their real value immediately.
  // After the one-shot count-up has fired, window-toggle changes needle-settle the
  // displayed figure (motion-plan 5.5). The needle settle runs on all three figures
  // so the full row reads as a panel of instruments responding together.
  const countedUp = useCountUp(value, { enabled: countUp && active });
  // useNeedleValue animates when `value` changes (window toggle); the initial
  // render starts from value directly (no double-animation with count-up) because
  // countedUp also starts at `value` on SSR and first paint.
  const needleSettled = useNeedleValue(value);
  // Composition: if countUp is active and active==true, show the count-up delight;
  // otherwise show the needle-settled value (handles window toggles for all three).
  const shown = countUp && active ? countedUp : needleSettled;
  return (
    <div
      className={cn(
        "flex flex-col gap-1 rounded-[2px] px-3 py-2",
        active
          ? "bg-dk-panel ring-1 ring-inset ring-dk-grid"
          : "bg-transparent",
      )}
      aria-current={active ? "true" : undefined}
    >
      <span
        className={cn(
          "font-archivo text-[0.625rem] font-semibold uppercase tracking-[0.1em] leading-none",
          active ? "text-dk-text" : "text-dk-muted",
        )}
      >
        {WINDOW_LABEL[window]}
      </span>
      <span
        className={cn(
          "font-mono tabular-nums leading-none",
          active
            ? "text-[1.5rem] text-dk-text"
            : "text-[1.125rem] text-dk-muted",
        )}
      >
        {fmtUptime(shown)}
      </span>
    </div>
  );
}

export function CompositeRow({
  health,
  window,
  series,
  providerCount,
}: {
  health: BandHealth;
  window: TimeWindow;
  /** The composite availability series for the active window (passed from the console). */
  series: BandHealth["availabilitySeries"]["24h"];
  /** Number of providers in the band, shown beside the composite-uptime label. */
  providerCount: number;
}) {
  return (
    <section
      aria-label="Composite band uptime and live pulse"
      className="grid grid-cols-1 gap-x-6 gap-y-5 border-b border-dk-grid px-4 py-5 lg:grid-cols-[minmax(0,1fr)_auto]"
    >
      {/* Left: the three honest uptime figures + the composite sparkline */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <span className="font-archivo text-[0.625rem] font-semibold uppercase tracking-[0.14em] leading-none text-dk-muted">
            Composite uptime
          </span>
          <span className="font-mono text-[0.625rem] leading-none text-dk-muted">
            band of {providerCount}
          </span>
        </div>

        <div className="flex flex-wrap items-stretch gap-2">
          {WINDOWS.map((w) => (
            <UptimeFigure
              key={w}
              window={w}
              value={health.uptime[w]}
              active={w === window}
              countUp
            />
          ))}
        </div>

        <div className="flex items-center gap-3">
          <Sparkline
            // key on window so the sparkline redraws (draw-in animation replays)
            // when the user toggles the time window. This is the "needle-settle"
            // for the sparkline: it unmounts and remounts with the new series,
            // replaying the subliminal draw-in rather than popping. Reduced-motion:
            // the SparkLine renders instantly at full pathLength on each key change.
            key={window}
            points={series}
            tone="neutral"
            width={220}
            height={32}
            unit="%"
            metricLabel="avail"
            idStem={`composite-${window}`}
            ariaLabel={`Composite availability, ${WINDOW_SPAN_NOTE[window]}.`}
            className="text-dk-text"
          />
          <span className="font-archivo text-[0.625rem] uppercase tracking-[0.08em] leading-tight text-dk-muted">
            availability,
            <br />
            {WINDOW_LABEL[window]} window
          </span>
        </div>
      </div>

      {/* Right: current band-wide RPS + 429-rate readouts. Both needle-settle
          on ambient liveness ticks (motion-plan 5.7). The raw numeric values
          are tweened and then formatted so the digits read like a live gauge. */}
      <div className="flex items-start gap-6 lg:gap-8 lg:pl-6 lg:border-l lg:border-dk-grid">
        <NeedleReadout label="Current RPS" rawValue={health.rpsCurrent} format={fmtRps} />
        <NeedleReadout
          label="429-rate"
          rawValue={health.errorRate429}
          format={fmtRate}
          tone={health.errorRate429 >= 0.01 ? "amber" : undefined}
        />
      </div>
    </section>
  );
}

// NeedleReadout: a live readout that needle-settles its displayed value when the
// raw number changes (ambient liveness, motion-plan 5.7). The raw number is
// tweened via useNeedleValue and then formatted, so the label itself is derived
// from the settled value and the digits animate correctly. Reduced-motion:
// useNeedleValue snaps instantly, so the number updates without tweening.
function NeedleReadout({
  label,
  rawValue,
  format,
  tone,
}: {
  label: string;
  rawValue: number;
  format: (v: number) => string;
  tone?: "amber";
}) {
  const settled = useNeedleValue(rawValue);
  return (
    <div className="flex flex-col gap-1">
      <span className="font-archivo text-[0.625rem] font-semibold uppercase tracking-[0.1em] leading-none text-dk-muted">
        {label}
      </span>
      <span
        className={cn(
          "font-mono text-[1.125rem] tabular-nums leading-none",
          tone === "amber" ? "text-signal-amber" : "text-dk-text",
        )}
      >
        {format(settled)}
      </span>
    </div>
  );
}

