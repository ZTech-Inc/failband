"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import type { Provider, TimeWindow } from "@/lib/data/types";
import { StatusPill } from "@/components/operator/status-pill";
import { Sparkline } from "@/components/operator/sparkline";
import { useNeedleValue } from "./use-needle-value";
import {
  orderBand,
  statusTone,
  fmtBlock,
  fmtMs,
  fmtRps,
  fmtRate,
  fmtUptime,
  WINDOW_LABEL,
  WINDOW_SPAN_NOTE,
} from "./format";

// ProviderTable: the core of the board, the highest information density on the site
// (briefs/status.md section 5.3). One row per provider, columns:
//   PROVIDER (mono) | STATUS (pill: glyph + label) | P50 (mono + spark) | P99 (mono + spark)
//   | RPS (mono) | 429-RATE (mono) | UPTIME (mono, windowed).
// Rows are tight and ruled by 1px grid hairlines.
//
// A degraded provider's row carries visibly worse numbers (higher p99, elevated 429-rate,
// lower uptime) and an amber pill; an ejected provider shows a red pill, a struck/dashed
// latency cell (out of rotation), and 0 RPS.
//
// Responsive: a real ruled table at wide; secondary columns fold at mid; each provider
// becomes a stacked tabular card at narrow (375px), checked cell by cell, no horizontal
// scroll, no clipped cells. Built as an ARIA grid (role=table) rather than a <table> so the
// narrow reflow is exact and the dense layout stays under our control.

// Column templates. PROVIDER | STATUS | P50 | P99 | RPS | 429 | UPTIME.
// Two tracks so the dense table never overflows: at the `md` band (768 to 1023px) the columns
// are tight and the inline sparklines are hidden (mono values only); at `lg` (>=1024px) the
// sparklines return and the columns get roomier. Verified to fit at 768px and 1440px. Below
// `md` the table reflows to stacked cards (NarrowCard).
const COLS_GRID =
  // md (tight, no sparkline space)
  "md:grid-cols-[minmax(6rem,1.4fr)_6rem_minmax(4.5rem,0.9fr)_minmax(4.5rem,0.9fr)_3.25rem_4rem_4.5rem] " +
  // lg (roomy, room for the 64px inline sparklines)
  "lg:grid-cols-[minmax(8.5rem,1.6fr)_7rem_minmax(8rem,1.2fr)_minmax(8rem,1.2fr)_4rem_4.5rem_5rem]";

function ColHead({ children, align = "left" }: { children: React.ReactNode; align?: "left" | "right" }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "font-archivo text-[0.625rem] font-semibold uppercase tracking-[0.1em] leading-none text-dk-muted",
        align === "right" ? "text-right" : "text-left",
      )}
    >
      {children}
    </div>
  );
}

function LatencyCell({
  provider,
  metric,
  window,
}: {
  provider: Provider;
  metric: "p50" | "p99";
  window: TimeWindow;
}) {
  const ejected = provider.status === "ejected";
  const ms = metric === "p50" ? provider.p50Ms : provider.p99Ms;
  const series =
    metric === "p50" ? provider.p50Series[window] : provider.p99Series[window];
  const tone = statusTone(provider.status);
  return (
    <div className="flex items-center justify-end gap-2">
      <span
        className={cn(
          "font-mono text-[0.8125rem] tabular-nums leading-none",
          ejected ? "text-dk-muted line-through decoration-1" : "text-dk-text",
        )}
        title={ejected ? "out of rotation" : undefined}
      >
        {fmtMs(ms)}
      </span>
      <Sparkline
        // key on window so sparklines redraw with needle-settle draw-in when the
        // time window toggles. Reduced-motion: instant full render per new key.
        key={`${provider.id}-${metric}-${window}`}
        points={series}
        tone={ejected ? "red" : tone}
        flatBaseline={ejected}
        width={64}
        height={22}
        unit="ms"
        metricLabel={metric}
        idStem={`${provider.id}-${metric}-${window}`}
        ariaLabel={`${provider.name} ${metric} latency, ${WINDOW_SPAN_NOTE[window]}${
          provider.status === "degraded" ? ", trending worse" : ""
        }.`}
        className="hidden lg:inline-block"
      />
    </div>
  );
}

function NumCell({
  children,
  tone,
  muted,
}: {
  children: React.ReactNode;
  tone?: "amber" | "red";
  muted?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex items-center justify-end font-mono text-[0.8125rem] tabular-nums leading-none",
        tone === "amber" && "text-signal-amber",
        tone === "red" && "text-signal-red",
        !tone && (muted ? "text-dk-muted" : "text-dk-text"),
      )}
    >
      {children}
    </div>
  );
}

// NeedleUptimeInline: same needle-settle as NeedleUptime but rendered as a plain
// span for use inside CardCell (the narrow-card layout).
function NeedleUptimeInline({
  value,
  degraded,
  ejected,
}: {
  value: number;
  degraded: boolean;
  ejected: boolean;
}) {
  const settled = useNeedleValue(value);
  return (
    <span
      className={cn(
        "font-mono text-[0.8125rem] tabular-nums",
        degraded || ejected ? "text-signal-amber" : "text-dk-text",
      )}
    >
      {fmtUptime(settled)}
    </span>
  );
}

// NeedleUptime: needle-settles the windowed uptime figure when the time window
// changes (motion-plan 5.5). The raw number tweens from old to new with
// --ease-needle; the formatted string is derived after tweening so the digit
// display reads like a real instrument needle finding its reading.
function NeedleUptime({
  value,
  tone,
  muted,
}: {
  value: number;
  tone?: "amber";
  muted?: boolean;
}) {
  const settled = useNeedleValue(value);
  return (
    <div
      className={cn(
        "flex items-center justify-end font-mono text-[0.8125rem] tabular-nums leading-none",
        tone === "amber" && "text-signal-amber",
        !tone && (muted ? "text-dk-muted" : "text-dk-text"),
      )}
    >
      {fmtUptime(settled)}
    </div>
  );
}

// ---- Wide / mid row ----
function WideRow({ provider, window }: { provider: Provider; window: TimeWindow }) {
  const degraded = provider.status === "degraded";
  const ejected = provider.status === "ejected";
  return (
    <div
      className={cn(
        "hidden md:grid items-center gap-x-4 border-t border-dk-grid px-4 py-2.5",
        COLS_GRID,
        // a faint state wash so a failing row reads even before the eye reaches the pill
        degraded && "bg-signal-amber/[0.05]",
        ejected && "bg-signal-red/[0.05]",
      )}
    >
      {/* PROVIDER */}
      <div className="flex min-w-0 flex-col gap-1">
        <span className="truncate font-mono text-[0.8125rem] leading-none text-dk-text">
          {provider.name}
        </span>
        <span className="truncate font-mono text-[0.625rem] leading-none text-dk-muted">
          blk {fmtBlock(provider.blockHeight)}
        </span>
      </div>

      {/* STATUS */}
      <div className="flex items-center">
        <StatusPill status={provider.status} size="sm" />
      </div>

      {/* P50 */}
      <LatencyCell provider={provider} metric="p50" window={window} />
      {/* P99 */}
      <LatencyCell provider={provider} metric="p99" window={window} />

      {/* RPS */}
      <NumCell muted={ejected}>{fmtRps(provider.rpsCurrent)}</NumCell>

      {/* 429-RATE */}
      <NumCell tone={degraded ? "amber" : undefined} muted={ejected}>
        {fmtRate(provider.errorRate429)}
      </NumCell>

      {/* UPTIME (windowed): needle-settles on window toggle */}
      <NeedleUptime
        value={provider.uptime[window]}
        tone={degraded || ejected ? "amber" : undefined}
      />
    </div>
  );
}

// ---- Narrow stacked card (375px) ----
function CardCell({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-1">
      <span className="font-archivo text-[0.625rem] font-semibold uppercase tracking-[0.1em] leading-none text-dk-muted">
        {label}
      </span>
      <span className="min-w-0">{children}</span>
    </div>
  );
}

function NarrowCard({ provider, window }: { provider: Provider; window: TimeWindow }) {
  const degraded = provider.status === "degraded";
  const ejected = provider.status === "ejected";
  return (
    <div
      className={cn(
        "flex flex-col gap-0.5 border-t border-dk-grid px-4 py-3 md:hidden",
        degraded && "bg-signal-amber/[0.05]",
        ejected && "bg-signal-red/[0.05]",
      )}
    >
      {/* line 1: name + pill */}
      <div className="mb-1 flex items-center justify-between gap-2">
        <span className="min-w-0 truncate font-mono text-[0.875rem] leading-none text-dk-text">
          {provider.name}
        </span>
        <StatusPill status={provider.status} size="sm" />
      </div>

      <CardCell label="Block">
        <span className="font-mono text-[0.75rem] tabular-nums text-dk-muted">
          {fmtBlock(provider.blockHeight)}
        </span>
      </CardCell>

      <CardCell label="p50">
        <span className="flex items-center justify-end gap-2">
          <span
            className={cn(
              "font-mono text-[0.8125rem] tabular-nums",
              ejected ? "text-dk-muted line-through decoration-1" : "text-dk-text",
            )}
          >
            {fmtMs(provider.p50Ms)}
          </span>
          <Sparkline
            key={`${provider.id}-p50-n-${window}`}
            points={provider.p50Series[window]}
            tone={ejected ? "red" : statusTone(provider.status)}
            flatBaseline={ejected}
            width={56}
            height={20}
            unit="ms"
            metricLabel="p50"
            idStem={`${provider.id}-p50-n-${window}`}
            ariaLabel={`${provider.name} p50 latency.`}
          />
        </span>
      </CardCell>

      <CardCell label="p99">
        <span className="flex items-center justify-end gap-2">
          <span
            className={cn(
              "font-mono text-[0.8125rem] tabular-nums",
              ejected ? "text-dk-muted line-through decoration-1" : "text-dk-text",
            )}
          >
            {fmtMs(provider.p99Ms)}
          </span>
          <Sparkline
            key={`${provider.id}-p99-n-${window}`}
            points={provider.p99Series[window]}
            tone={ejected ? "red" : statusTone(provider.status)}
            flatBaseline={ejected}
            width={56}
            height={20}
            unit="ms"
            metricLabel="p99"
            idStem={`${provider.id}-p99-n-${window}`}
            ariaLabel={`${provider.name} p99 latency${
              degraded ? ", trending worse" : ""
            }.`}
          />
        </span>
      </CardCell>

      <CardCell label="RPS">
        <span className={cn("font-mono text-[0.8125rem] tabular-nums", ejected ? "text-dk-muted" : "text-dk-text")}>
          {fmtRps(provider.rpsCurrent)}
        </span>
      </CardCell>

      <CardCell label="429-rate">
        <span className={cn("font-mono text-[0.8125rem] tabular-nums", degraded ? "text-signal-amber" : ejected ? "text-dk-muted" : "text-dk-text")}>
          {fmtRate(provider.errorRate429)}
        </span>
      </CardCell>

      <CardCell label={`Uptime ${WINDOW_LABEL[window]}`}>
        <NeedleUptimeInline
          value={provider.uptime[window]}
          degraded={degraded}
          ejected={ejected}
        />
      </CardCell>

      {provider.note && (
        <p className="mt-1 font-mono text-[0.6875rem] leading-snug text-signal-info">
          {provider.note}
        </p>
      )}
    </div>
  );
}

export function ProviderTable({
  providers,
  window,
}: {
  providers: Provider[];
  window: TimeWindow;
}) {
  const ordered = React.useMemo(() => orderBand(providers), [providers]);

  return (
    <section aria-label="Provider status table" className="border-b border-dk-grid">
      <div className="flex items-center justify-between px-4 pt-5 pb-2">
        <h2 className="font-archivo text-[0.8125rem] font-semibold uppercase tracking-[0.08em] text-dk-text">
          Providers in band
        </h2>
        <span className="font-mono text-[0.6875rem] text-dk-muted">
          {ordered.length} providers
        </span>
      </div>

      <div>
        {/* Header row (wide/mid only; the narrow cards are self-labeling via CardCell labels) */}
        <div
          aria-hidden="true"
          className={cn("hidden md:grid items-end gap-x-4 px-4 pb-2", COLS_GRID)}
        >
          <ColHead>Provider</ColHead>
          <ColHead>Status</ColHead>
          <ColHead align="right">P50</ColHead>
          <ColHead align="right">P99</ColHead>
          <ColHead align="right">RPS</ColHead>
          <ColHead align="right">429-rate</ColHead>
          <ColHead align="right">Uptime {WINDOW_LABEL[window]}</ColHead>
        </div>

        {ordered.map((p) => (
          <React.Fragment key={p.id}>
            <WideRow provider={p} window={window} />
            <NarrowCard provider={p} window={window} />
          </React.Fragment>
        ))}
      </div>
    </section>
  );
}
