"use client";

import * as React from "react";
import Link from "next/link";
import { useInView } from "framer-motion";
import { cn } from "@/lib/utils";
import type { GatewayMetrics, GatewayRequestEntry, Provider } from "@/lib/data/types";
import { StatusPill, SignalLegend } from "@/components/operator/status-pill";
import { Sparkline } from "@/components/operator/sparkline";
import {
  RATE_PER_MILLION,
  OUTCOME_META,
  fmtRequestsCompact,
  fmtRequestsFull,
  fmtSpend,
  fmtCU,
  fmtLatency,
  volumeSeries,
} from "./format";

// GatewayDashboardPreview: the signature dark instrument inset on the otherwise
// light /gateway page (imagery-plan gateway.preview.dashboard; briefs/gateway.md
// section 5.3 + 8). It is a REPRESENTATIVE STATIC SNAPSHOT that shares the /status
// console's visual grammar so the two surfaces read as one product: it reuses the
// shared operator primitives (StatusPill / SignalLegend / Sparkline) on the dark
// operator palette, never a glossy SaaS card, no faux-browser chrome, no tilt, no
// glow. It is labeled a preview so it is never mistaken for a live feed; the live,
// ticking instrument is /status, linked from the page.
//
// The four regions (brief 8): request volume (mono figure + volume sparkline),
// band health (per-provider pills, glyph + label), this-month spend against the
// $5/M rate (mono, internally consistent with volume), and a recent-requests strip
// (provider / method / outcome / latency / CU). All numbers obey the canon and are
// internally consistent (spend = volume * $5/1M; the recent-requests reroute agrees
// with the degraded provider in the band-health strip).
//
// DARK + AA: the panel is scoped [data-theme="dark"] so the dk-* tokens and dark
// signal variants resolve. Every signal carries a glyph + stamped label (never
// color alone). The riskiest contrast (the DEGRADED amber pill on #1C262D) clears
// AA via the dark amber variant the .pill-degraded class resolves on dark.
//
// Honesty guard: this is a snapshot, not a perpetual fake-live loop. The reveal
// region carries data-motion="needle-settle" so Phase 4.5 may add a single
// one-time value settle; it must never become a live ticking loop.

const SNAPSHOT_NOTE =
  "Representative snapshot. The live band is on the status console.";

// usePreviewSettle: a one-shot count-up from a lower starting value to the real
// figure, gated on the element entering the viewport (motion-plan dashboard preview
// value-settle). Fires once per page load. Reduced-motion: the real value is shown
// immediately with no tween.
function usePreviewSettle(
  target: number,
  ref: React.RefObject<Element | null>,
  { fromFraction = 0.92, durationMs = 520 }: { fromFraction?: number; durationMs?: number } = {},
): number {
  const isInView = useInView(ref as React.RefObject<Element>, { once: true, amount: 0.3 });
  const [displayed, setDisplayed] = React.useState(target);
  const hasRun = React.useRef(false);

  React.useEffect(() => {
    if (!isInView || hasRun.current) return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    hasRun.current = true;
    const from = target * fromFraction;
    const ease = (t: number) => 1 - Math.pow(1 - t, 3); // ease-out cubic
    let raf = 0;
    let start = 0;
    const tick = (now: number) => {
      if (start === 0) start = now;
      const t = Math.min(1, (now - start) / durationMs);
      const v = t >= 1 ? target : from + (target - from) * ease(t);
      setDisplayed(v);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isInView, target, fromFraction, durationMs]);

  return displayed;
}

// ---------------------------------------------------------------------------
// Small stamped building blocks (dark grammar)
// ---------------------------------------------------------------------------

function RegionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="font-archivo text-[0.625rem] font-semibold uppercase tracking-[0.12em] leading-none text-dk-muted">
      {children}
    </p>
  );
}

/** A region card on the dark panel: nested dark-panel ground, 1px grid border. */
const Region = React.forwardRef<
  HTMLDivElement,
  { label: string } & React.HTMLAttributes<HTMLDivElement>
>(function Region({ label, className, children, ...props }, ref) {
  return (
    <div
      ref={ref}
      className={cn(
        "flex flex-col gap-3 rounded-[4px] border border-dk-grid bg-dk-ground/40 p-4",
        className,
      )}
      {...props}
    >
      <RegionLabel>{label}</RegionLabel>
      {children}
    </div>
  );
});

// ---------------------------------------------------------------------------
// Region 1: request volume
// ---------------------------------------------------------------------------

function RequestVolume({ total }: { total: number }) {
  // Deterministic series from a fixed seed (SSR-safe); the figure is the readout.
  const series = React.useMemo(() => volumeSeries(0x5a17), []);
  // One-shot value-settle on reveal (motion-plan dashboard preview settle).
  const regionRef = React.useRef<HTMLDivElement>(null);
  const settled = usePreviewSettle(total, regionRef as React.RefObject<Element | null>);
  return (
    <Region
      label="Request volume"
      data-motion="needle-settle"
      className="lg:col-span-1"
      ref={regionRef}
    >
      <div className="flex flex-col gap-1">
        <span className="font-mono text-[1.875rem] leading-none tracking-[-0.01em] text-dk-text tabular-nums">
          {fmtRequestsCompact(settled)}
        </span>
        <span className="font-mono text-[0.6875rem] leading-none text-dk-muted">
          {fmtRequestsFull(settled)} this month
        </span>
      </div>
      <div className="mt-auto flex items-end justify-between gap-3 pt-1">
        <Sparkline
          points={series}
          tone="neutral"
          width={150}
          height={34}
          unit="M/day"
          metricLabel="vol"
          idStem="gateway-volume"
          ariaLabel="Daily request volume across the last 24 hours, trending up."
          className="text-dk-text"
        />
        <span className="shrink-0 font-archivo text-[0.5625rem] uppercase tracking-[0.08em] leading-tight text-dk-muted">
          24h
          <br />
          window
        </span>
      </div>
    </Region>
  );
}

// ---------------------------------------------------------------------------
// Region 2: this-month spend against $5/M
// ---------------------------------------------------------------------------

function ThisMonthSpend({
  total,
  spend,
}: {
  total: number;
  spend: number;
}) {
  const regionRef = React.useRef<HTMLDivElement>(null);
  const settledSpend = usePreviewSettle(spend, regionRef as React.RefObject<Element | null>);
  const settledTotal = usePreviewSettle(total, regionRef as React.RefObject<Element | null>);
  return (
    <Region label="This month" data-motion="needle-settle" className="lg:col-span-1" ref={regionRef}>
      <div className="flex flex-col gap-1">
        <span className="font-mono text-[1.875rem] leading-none tracking-[-0.01em] text-dk-text tabular-nums">
          {fmtSpend(settledSpend)}
        </span>
        <span className="font-mono text-[0.6875rem] leading-none text-dk-muted">
          so far this month
        </span>
      </div>
      {/* The arithmetic, made visible: volume * $5/1M = spend. Honest, no extra precision. */}
      <div className="mt-auto flex flex-wrap items-center gap-x-2 gap-y-1 pt-1 font-mono text-[0.6875rem] leading-none text-dk-muted">
        <span className="text-dk-text">{fmtRequestsCompact(settledTotal)}</span>
        <span aria-hidden>x</span>
        <span>${RATE_PER_MILLION} / 1M</span>
        <span aria-hidden>=</span>
        <span className="text-dk-text">{fmtSpend(settledSpend)}</span>
      </div>
    </Region>
  );
}

// ---------------------------------------------------------------------------
// Region 3: band health (per-provider pills)
// ---------------------------------------------------------------------------

// Compact band ordering for the preview: surface non-healthy providers (so the
// failover reads as working), then the rest. Mirrors the /status ordering intent
// without importing the console's table.
const HEALTH_RANK: Record<Provider["status"], number> = {
  degraded: 0,
  probing: 1,
  ejected: 2,
  healthy: 3,
};

function BandHealthStrip({ providers }: { providers: Provider[] }) {
  const ordered = React.useMemo(
    () =>
      [...providers].sort((a, b) => {
        if (HEALTH_RANK[a.status] !== HEALTH_RANK[b.status]) {
          return HEALTH_RANK[a.status] - HEALTH_RANK[b.status];
        }
        return b.blockHeight - a.blockHeight;
      }),
    [providers],
  );
  const healthyCount = providers.filter((p) => p.status === "healthy").length;

  return (
    <Region label="Band health" className="lg:col-span-1">
      <div className="flex items-baseline gap-2">
        <span className="font-mono text-[0.8125rem] leading-none text-dk-text tabular-nums">
          {healthyCount}/{providers.length}
        </span>
        <span className="font-archivo text-[0.625rem] uppercase tracking-[0.08em] leading-none text-dk-muted">
          serving
        </span>
      </div>
      <ul role="list" className="flex flex-col gap-1.5">
        {ordered.map((p) => (
          <li
            key={p.id}
            className="flex items-center justify-between gap-2 border-t border-dk-grid/70 pt-1.5 first:border-t-0 first:pt-0"
          >
            <span className="min-w-0 truncate font-mono text-[0.6875rem] leading-none text-dk-muted">
              {p.name}
            </span>
            <StatusPill status={p.status} size="sm" />
          </li>
        ))}
      </ul>
    </Region>
  );
}

// ---------------------------------------------------------------------------
// Region 4: recent-requests strip
// ---------------------------------------------------------------------------

function OutcomeCell({ outcome }: { outcome: GatewayRequestEntry["outcome"] }) {
  const meta = OUTCOME_META[outcome];
  const toneClass =
    meta.tone === "green"
      ? "text-signal-green"
      : meta.tone === "amber"
        ? "text-signal-amber"
        : meta.tone === "red"
          ? "text-signal-red"
          : "text-signal-info";
  return (
    <span className={cn("inline-flex items-center gap-1.5", toneClass)}>
      <OutcomeGlyph tone={meta.tone} />
      <span className="font-archivo text-[0.625rem] font-semibold uppercase tracking-[0.06em] leading-none">
        {meta.label}
      </span>
    </span>
  );
}

// Distinct glyph per outcome so the strip never relies on color alone (the same
// discipline as the status pills). routed = filled dot, rerouted = ring (a
// handled reroute), retried = warning triangle, error = x.
function OutcomeGlyph({ tone }: { tone: "green" | "amber" | "red" | "info" }) {
  const common = {
    viewBox: "0 0 12 12",
    width: 10,
    height: 10,
    className: "shrink-0",
    "aria-hidden": true as const,
    focusable: false as const,
  };
  switch (tone) {
    case "green":
      return (
        <svg {...common}>
          <circle cx="6" cy="6" r="4" fill="currentColor" />
        </svg>
      );
    case "info":
      return (
        <svg {...common}>
          <circle cx="6" cy="6" r="3.7" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );
    case "amber":
      return (
        <svg {...common}>
          <path d="M6 1.5 L11 10.2 L1 10.2 Z" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="miter" />
        </svg>
      );
    case "red":
      return (
        <svg {...common}>
          <rect x="1.4" y="1.4" width="9.2" height="9.2" fill="none" stroke="currentColor" strokeWidth="1.3" />
          <path d="M3.7 3.7 L8.3 8.3 M8.3 3.7 L3.7 8.3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="butt" />
        </svg>
      );
  }
}

function RecentRequests({ rows }: { rows: GatewayRequestEntry[] }) {
  return (
    <Region label="Recent requests" className="lg:col-span-3">
      {/* Column heads (wide/mid). The narrow layout is self-labeling. */}
      <div
        role="table"
        aria-label="Recent routed requests"
        className="flex flex-col"
      >
        <div
          role="row"
          className="hidden grid-cols-[minmax(7rem,1.4fr)_minmax(7rem,1.4fr)_8rem_5rem_4.5rem] items-end gap-x-4 pb-1.5 sm:grid"
        >
          <ColHead>Provider</ColHead>
          <ColHead>Method</ColHead>
          <ColHead>Outcome</ColHead>
          <ColHead align="right">Latency</ColHead>
          <ColHead align="right">CU</ColHead>
        </div>

        {rows.map((r) => (
          <React.Fragment key={r.id}>
            {/* Wide / mid row */}
            <div
              role="row"
              className="hidden grid-cols-[minmax(7rem,1.4fr)_minmax(7rem,1.4fr)_8rem_5rem_4.5rem] items-center gap-x-4 border-t border-dk-grid/70 py-2 sm:grid"
            >
              <div role="cell" className="min-w-0">
                <span className="block truncate font-mono text-[0.75rem] leading-none text-dk-text">
                  {r.provider}
                </span>
              </div>
              <div role="cell" className="min-w-0">
                <span className="block truncate font-mono text-[0.75rem] leading-none text-dk-muted">
                  {r.method}
                </span>
              </div>
              <div role="cell">
                <OutcomeCell outcome={r.outcome} />
              </div>
              <div role="cell" className="text-right">
                <span
                  className={cn(
                    "font-mono text-[0.75rem] leading-none tabular-nums",
                    r.latencyMs <= 0 ? "text-dk-muted" : "text-dk-text",
                  )}
                >
                  {fmtLatency(r.latencyMs)}
                </span>
              </div>
              <div role="cell" className="text-right">
                <span
                  className={cn(
                    "font-mono text-[0.75rem] leading-none tabular-nums",
                    r.cuCost === 0 ? "text-dk-muted" : "text-dk-text",
                  )}
                >
                  {fmtCU(r.cuCost)}
                </span>
              </div>
            </div>

            {/* Narrow stacked card (375px): labeled rows, no horizontal scroll */}
            <div className="flex flex-col gap-0.5 border-t border-dk-grid/70 py-2.5 sm:hidden">
              {/* Line 1: provider name + outcome pill */}
              <div className="mb-1 flex items-center justify-between gap-2">
                <span className="min-w-0 truncate font-mono text-[0.8125rem] leading-none text-dk-text">
                  {r.provider}
                </span>
                <OutcomeCell outcome={r.outcome} />
              </div>
              {/* Labeled rows matching the operator-card grammar */}
              <div className="flex items-center justify-between gap-3 py-0.5">
                <span className="font-archivo text-[0.625rem] font-semibold uppercase tracking-[0.1em] leading-none text-dk-muted">
                  Method
                </span>
                <span className="min-w-0 truncate font-mono text-[0.75rem] leading-none text-dk-muted">
                  {r.method}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 py-0.5">
                <span className="font-archivo text-[0.625rem] font-semibold uppercase tracking-[0.1em] leading-none text-dk-muted">
                  Latency
                </span>
                <span
                  className={cn(
                    "font-mono text-[0.75rem] leading-none tabular-nums",
                    r.latencyMs <= 0 ? "text-dk-muted" : "text-dk-text",
                  )}
                >
                  {fmtLatency(r.latencyMs)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 py-0.5">
                <span className="font-archivo text-[0.625rem] font-semibold uppercase tracking-[0.1em] leading-none text-dk-muted">
                  CU
                </span>
                <span
                  className={cn(
                    "font-mono text-[0.75rem] leading-none tabular-nums",
                    r.cuCost === 0 ? "text-dk-muted" : "text-dk-text",
                  )}
                >
                  {fmtCU(r.cuCost)}
                </span>
              </div>
            </div>
          </React.Fragment>
        ))}
      </div>
    </Region>
  );
}

function ColHead({
  children,
  align = "left",
}: {
  children: React.ReactNode;
  align?: "left" | "right";
}) {
  return (
    <div
      role="columnheader"
      className={cn(
        "font-archivo text-[0.5625rem] font-semibold uppercase tracking-[0.1em] leading-none text-dk-muted",
        align === "right" ? "text-right" : "text-left",
      )}
    >
      {children}
    </div>
  );
}

// ---------------------------------------------------------------------------
// The panel chrome + states
// ---------------------------------------------------------------------------

/** Shared dark panel frame so the populated / empty / error states all read as the instrument. */
function PreviewFrame({ children }: { children: React.ReactNode }) {
  return (
    <div
      data-theme="dark"
      data-motion="failover-reveal"
      className="overflow-hidden rounded-[6px] border border-dk-grid bg-dk-panel text-dk-text"
    >
      {/* Header: the honest snapshot eyebrow, never a live-feed claim */}
      <header className="flex flex-col gap-3 border-b border-dk-grid px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            {/* dk-text (the warm-paper echo) for the stamp: AA on the dark panel
                (11.9:1). The light ochre token fails AA on dark, so it is not used
                for small text here; ochre on dark is reserved for active controls. */}
            <span className="font-archivo text-[0.625rem] font-semibold uppercase tracking-[0.18em] leading-none text-dk-text">
              Dashboard preview
            </span>
            <span aria-hidden className="hidden h-3 w-px bg-dk-grid sm:inline" />
            <span className="font-archivo text-[0.5625rem] font-semibold uppercase tracking-[0.12em] leading-none text-dk-muted">
              Representative snapshot
            </span>
          </div>
          <p className="font-mono text-[0.6875rem] leading-none text-dk-muted">
            {SNAPSHOT_NOTE}
          </p>
        </div>
        <Link
          href="/status"
          className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-[2px] px-2 py-1.5 font-archivo text-[0.625rem] font-semibold uppercase tracking-[0.08em] leading-none text-dk-text transition-colors duration-[120ms] hover:text-brick focus-visible:outline-2 focus-visible:outline-[var(--color-dk-text)] focus-visible:outline-offset-2 sm:self-auto"
        >
          See the live console
          <ArrowGlyph />
        </Link>
      </header>
      {children}
    </div>
  );
}

function ArrowGlyph() {
  return (
    <svg viewBox="0 0 12 12" width={11} height={11} aria-hidden focusable={false} className="shrink-0">
      <path d="M3 9 L9 3 M5 3 H9 V7" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="butt" strokeLinejoin="miter" />
    </svg>
  );
}

/** Populated snapshot: the norm. The four regions in a responsive grid. */
function PopulatedPreview({ metrics }: { metrics: GatewayMetrics }) {
  return (
    <PreviewFrame>
      <div className="grid grid-cols-1 gap-3 p-4 lg:grid-cols-3">
        <RequestVolume total={metrics.requestVolumeTotal} />
        <ThisMonthSpend total={metrics.requestVolumeTotal} spend={metrics.spendThisMonth} />
        <BandHealthStrip providers={metrics.bandHealth} />
        <RecentRequests rows={metrics.recentRequests} />
      </div>

      {/* Footer strip: the board keys its own grammar, exactly as /status does */}
      <div className="flex flex-col gap-3 border-t border-dk-grid px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <SignalLegend />
        <p className="max-w-[46ch] font-mono text-[0.625rem] leading-relaxed text-dk-muted">
          The dashboard you get with an endpoint. This is a fixed snapshot, not a
          live feed: the live band ticks on the status console.
        </p>
      </div>
    </PreviewFrame>
  );
}

/**
 * Empty / unavailable state (brief state 3): a calm in-voice message in the dark
 * palette with the /status link, never a blank dark rectangle. Defensive: the
 * seeded snapshot always resolves, so this is for a future real feed being down.
 */
export function PreviewUnavailable() {
  return (
    <PreviewFrame>
      <div className="flex flex-col items-start gap-3 px-4 py-10">
        <StatusPill status="probing" label="NO SNAPSHOT" size="md" />
        <p className="max-w-[52ch] font-archivo text-[var(--text-body-ui)] leading-relaxed text-dk-text">
          Preview snapshot unavailable right now. The live band is always on the
          status console.
        </p>
        <Link
          href="/status"
          className="inline-flex items-center gap-1.5 font-archivo text-[0.6875rem] font-semibold uppercase tracking-[0.08em] leading-none text-dk-text transition-colors duration-[120ms] hover:text-brick focus-visible:outline-2 focus-visible:outline-[var(--color-dk-text)] focus-visible:outline-offset-2"
        >
          Open the status console
          <ArrowGlyph />
        </Link>
      </div>
    </PreviewFrame>
  );
}

/**
 * Error state (brief state 4): an in-voice diagnostic line in the dark palette
 * (what / why / fix), keeping the chrome so it still reads as the instrument,
 * with the /status link as the honest fallback.
 */
export function PreviewError() {
  return (
    <PreviewFrame>
      <div className="flex flex-col items-start gap-3 px-4 py-10">
        <StatusPill status="ejected" label="SNAPSHOT ERROR" size="md" />
        <p className="max-w-[56ch] font-archivo text-[var(--text-body-ui)] leading-relaxed text-dk-text">
          We could not build the preview snapshot just now. Nothing is wrong with
          your endpoint, this is the marketing preview. The live band is on the
          status console.
        </p>
        <Link
          href="/status"
          className="inline-flex items-center gap-1.5 font-archivo text-[0.6875rem] font-semibold uppercase tracking-[0.08em] leading-none text-dk-text transition-colors duration-[120ms] hover:text-brick focus-visible:outline-2 focus-visible:outline-[var(--color-dk-text)] focus-visible:outline-offset-2"
        >
          Open the status console
          <ArrowGlyph />
        </Link>
      </div>
    </PreviewFrame>
  );
}

/**
 * The public component. Renders the populated snapshot, or the empty state if the
 * adapter returned no usable data (defensive: the snapshot always resolves in the
 * mock, but a future real feed has a real seam here). An error producing the
 * snapshot is surfaced by the page's error boundary as PreviewError.
 */
export function GatewayDashboardPreview({ metrics }: { metrics: GatewayMetrics }) {
  const usable =
    metrics &&
    metrics.bandHealth.length > 0 &&
    metrics.recentRequests.length > 0 &&
    metrics.requestVolumeTotal > 0;

  if (!usable) return <PreviewUnavailable />;
  return <PopulatedPreview metrics={metrics} />;
}
