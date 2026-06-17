"use client";

// components/home/status-band.tsx
//
// Section 02, the live-reading status band (imagery-plan `home.fix.status-band`,
// time-series group). An HONEST readout, not the interactive simulator: a
// composite uptime figure (99.9x, NEVER 100), band RPS + 429-rate, and a tight
// tabular per-provider strip with status pills (glyph + label, never color
// alone) and p99 latency sparklines. At least one provider is non-healthy
// (dRPC degraded, Goldsky Edge ejected) so the honesty reads, exactly per the
// brand's "never a frozen, all-green widget" rule.
//
// Data arrives via props from the server page (getAdapter().getBandHealth() +
// listProviders()), so nothing here touches the adapter directly. The component
// is `"use client"` only so it can render the error fallback when the page hands
// it a null payload, and to host the sparkline hover affordance.
//
// Motion contract (Phase 4.5): the whole strip carries `data-home-statusband`
// (the page-load step-4 target); each pill row carries `data-motion="status-pill-stamp"`
// so the pills can stamp in left-to-right, and each sparkline keeps the operator
// `data-motion="needle-settle"` from the Sparkline primitive. No motion is
// implemented here beyond the resting state; this build lays the markup.

import * as React from "react";
import Link from "next/link";
import { ArrowRightIcon, RadioIcon } from "lucide-react";

import type { BandHealth, Provider } from "@/lib/data/types";
import { Sparkline, type SparkTone } from "@/components/operator/sparkline";
import { SignalPill, type PillState } from "@/components/playground/signal-pill";
import { cn } from "@/lib/utils";

// Map the domain ProviderStatus to the sparkline tone + the active-route rule.
const STATUS_TONE: Record<Provider["status"], SparkTone> = {
  healthy: "neutral",
  degraded: "amber",
  ejected: "red",
  probing: "info",
};

function formatUptime(pct: number): string {
  return `${pct.toFixed(2)}%`;
}

function formatClock(iso: string): string {
  const d = new Date(iso);
  const hh = String(d.getUTCHours()).padStart(2, "0");
  const mm = String(d.getUTCMinutes()).padStart(2, "0");
  const ss = String(d.getUTCSeconds()).padStart(2, "0");
  return `${hh}:${mm}:${ss} UTC`;
}

// ---------------------------------------------------------------------------
// The error fallback (Key States: "Status feed unreachable")
// ---------------------------------------------------------------------------
function StatusBandError({ lastKnown }: { lastKnown?: string }) {
  return (
    <div className="rounded-[4px] border border-[var(--color-rule)] bg-[var(--color-paper-1)] px-4 py-5">
      <p className="flex items-center gap-2 font-[var(--font-archivo)] text-[0.625rem] font-semibold uppercase tracking-[0.1em] text-[var(--color-signal-amber)]">
        <SignalPill state="degraded" />
        Status feed
      </p>
      <p className="mt-3 max-w-[48ch] font-[var(--font-mono)] text-[0.8125rem] leading-relaxed text-[var(--color-ink)]">
        Status feed unreachable. Showing the last known band state
        {lastKnown ? ` from ${lastKnown}` : ""}. The rest of this page is
        unaffected; the live console has the current read.
      </p>
      <Link
        href="/status"
        className="link-underline-draw mt-3 inline-flex items-center gap-1.5 text-[0.8125rem] font-medium"
      >
        Open the live console
        <ArrowRightIcon className="size-3.5" aria-hidden="true" />
      </Link>
    </div>
  );
}

// ---------------------------------------------------------------------------
// The loading skeleton (Key States: a calm instrument warming up, not a spinner)
// ---------------------------------------------------------------------------
export function StatusBandSkeleton() {
  return (
    <div
      className="overflow-hidden rounded-[4px] border border-[var(--color-rule)] bg-[var(--color-paper-1)]"
      aria-hidden="true"
    >
      <div className="flex items-center justify-between border-b border-[var(--color-rule)] bg-[var(--color-paper-0)] px-4 py-2.5">
        <span className="h-2.5 w-24 rounded-[2px] bg-[var(--color-rule)]" />
        <span className="font-[var(--font-mono)] text-[0.6875rem] text-[var(--color-neutral-3)]">
          00:00:00 UTC
        </span>
      </div>
      <div className="grid grid-cols-3 divide-x divide-[var(--color-rule)] border-b border-[var(--color-rule)]">
        {[0, 1, 2].map((i) => (
          <div key={i} className="px-4 py-3">
            <span className="block h-2 w-20 rounded-[2px] bg-[var(--color-rule)]" />
            <span className="mt-2 block h-4 w-16 rounded-[2px] bg-[var(--color-rule)]" />
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-3 px-4 py-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex items-center gap-4">
            <span className="h-2.5 w-28 rounded-[2px] bg-[var(--color-rule)]" />
            <span className="h-2.5 w-16 rounded-[2px] bg-[var(--color-rule)]" />
            <span className="ml-auto font-[var(--font-mono)] text-[0.75rem] text-[var(--color-neutral-3)]">
              ----
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export interface StatusBandProps {
  band: BandHealth | null;
  providers: Provider[];
  /** Pre-formatted "last known" timestamp for the error fallback. */
  lastKnownLabel?: string;
}

export function StatusBand({ band, providers, lastKnownLabel }: StatusBandProps) {
  if (!band || providers.length === 0) {
    return <StatusBandError lastKnown={lastKnownLabel} />;
  }

  // The active route is the highest-block healthy provider (the canon rule), so
  // the band's read stays internally consistent with the schematic.
  const healthy = providers.filter((p) => p.status === "healthy");
  const activeProvider =
    healthy.length > 0
      ? healthy.reduce((a, b) => (b.blockHeight > a.blockHeight ? b : a))
      : null;

  const degradedCount = providers.filter(
    (p) => p.status === "degraded" || p.status === "ejected"
  ).length;

  return (
    <div
      data-home-statusband
      className="min-w-0 overflow-hidden rounded-[4px] border border-[var(--color-rule)] bg-[var(--color-paper-1)]"
    >
      {/* ---- Header strip: live label + last-updated clock ---- */}
      <div className="flex items-center justify-between gap-3 border-b border-[var(--color-rule)] bg-[var(--color-paper-0)] px-4 py-2.5">
        <p className="flex items-center gap-2 font-[var(--font-archivo)] text-[0.625rem] font-semibold uppercase tracking-[0.1em] text-[var(--color-ink)]">
          <RadioIcon className="size-3.5 text-[var(--color-signal-green)]" aria-hidden="true" />
          Band readout
        </p>
        <p className="font-[var(--font-mono)] text-[0.6875rem] text-[var(--color-muted)]">
          {formatClock(band.lastUpdated)}
        </p>
      </div>

      {/* ---- Composite readouts: uptime / RPS / 429-rate (honest, never 100) ---- */}
      <div className="grid grid-cols-3 divide-x divide-[var(--color-rule)] border-b border-[var(--color-rule)]">
        {[
          { label: "Composite uptime, 90d", value: formatUptime(band.uptime["90d"]), note: "never 100%" },
          { label: "Band throughput", value: `${band.rpsCurrent}`, unit: "req/s", note: `${degradedCount} not healthy` },
          { label: "429-rate, 24h", value: `${(band.errorRate429 * 100).toFixed(1)}%`, note: "non-zero, by design" },
        ].map((stat) => (
          <div key={stat.label} className="px-4 py-3" data-motion="needle-settle">
            <p className="font-[var(--font-archivo)] text-[0.5625rem] font-semibold uppercase tracking-[0.08em] text-[var(--color-muted)]">
              {stat.label}
            </p>
            <p className="mt-1.5 font-[var(--font-mono)] text-[1.0625rem] leading-none text-[var(--color-ink-strong)]">
              {stat.value}
              {stat.unit && (
                <span className="ml-1 text-[0.6875rem] text-[var(--color-muted)]">
                  {stat.unit}
                </span>
              )}
            </p>
            <p className="mt-1.5 font-[var(--font-archivo)] text-[0.625rem] text-[var(--color-muted)]">
              {stat.note}
            </p>
          </div>
        ))}
      </div>

      {/* ---- Per-provider strip: pills + p99 sparklines, tight tabular ---- */}
      <div className="min-w-0 max-w-full overflow-x-auto">
        <table className="w-full min-w-[34rem] border-collapse text-left">
          <caption className="sr-only">
            Per-provider band health: status, block height, p99 latency, and
            throughput. dRPC is degraded; Goldsky Edge is ejected.
          </caption>
          <thead>
            <tr className="border-b border-[var(--color-rule)]">
              {[
                { h: "PROVIDER", align: "text-left" },
                { h: "STATUS", align: "text-left" },
                { h: "BLOCK", align: "text-right" },
                { h: "P99", align: "text-right" },
                { h: "P99 24H", align: "text-left" },
                { h: "REQ/S", align: "text-right" },
              ].map((c) => (
                <th
                  key={c.h}
                  scope="col"
                  className={cn(
                    "px-4 py-2 font-[var(--font-archivo)] text-[0.5625rem] font-semibold uppercase tracking-[0.08em] text-[var(--color-muted)]",
                    c.align
                  )}
                >
                  {c.h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {providers.map((p) => {
              const ejected = p.status === "ejected";
              const isActive = activeProvider?.id === p.id;
              return (
                <tr
                  key={p.id}
                  data-motion="status-pill-stamp"
                  className="border-b border-[var(--color-rule)]/70 last:border-0"
                >
                  <td className="whitespace-nowrap px-4 py-2 font-[var(--font-mono)] text-[0.75rem] text-[var(--color-ink)]">
                    <span className="inline-flex items-center gap-1.5">
                      {p.name}
                      {isActive && (
                        <span className="rounded-[2px] border border-[var(--color-ink)] px-1 font-[var(--font-archivo)] text-[0.5rem] font-semibold uppercase tracking-[0.06em] text-[var(--color-ink)]">
                          routed
                        </span>
                      )}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-2">
                    <SignalPill
                      state={p.status as PillState}
                      id={`home-pill-${p.id}`}
                    />
                  </td>
                  <td className="whitespace-nowrap px-4 py-2 text-right font-[var(--font-mono)] text-[0.75rem] text-[var(--color-muted)]">
                    {p.blockHeight.toLocaleString("en-US")}
                  </td>
                  <td
                    className={cn(
                      "whitespace-nowrap px-4 py-2 text-right font-[var(--font-mono)] text-[0.75rem]",
                      ejected ? "text-[var(--color-muted)]" : "text-[var(--color-ink)]"
                    )}
                  >
                    {ejected ? "n/a" : `${p.p99Ms.toLocaleString("en-US")}ms`}
                  </td>
                  <td className="px-4 py-1.5">
                    <Sparkline
                      points={p.p99Series["24h"]}
                      tone={STATUS_TONE[p.status]}
                      width={88}
                      height={22}
                      unit="ms"
                      metricLabel="p99"
                      idStem={`home-${p.id}-p99`}
                      flatBaseline={ejected}
                      ariaLabel={`${p.name} p99 latency, last 24 hours${
                        p.status === "degraded" ? ", trending worse" : ejected ? ", ejected, out of rotation" : ""
                      }.`}
                    />
                  </td>
                  <td className="whitespace-nowrap px-4 py-2 text-right font-[var(--font-mono)] text-[0.75rem] text-[var(--color-muted)]">
                    {p.rpsCurrent}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* ---- Footer: the two teasers (reroute -> playground, console -> status) ---- */}
      <div className="flex flex-col gap-2 border-t border-[var(--color-rule)] bg-[var(--color-paper-0)] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-[var(--font-mono)] text-[0.6875rem] text-[var(--color-muted)]">
          Modeled from real seeded telemetry. One provider degraded, one ejected,
          right now.
        </p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <Link
            href="/playground"
            className="link-underline-draw inline-flex items-center gap-1.5 text-[0.8125rem] font-medium"
          >
            Watch it reroute
            <ArrowRightIcon className="size-3.5" aria-hidden="true" />
          </Link>
          <Link
            href="/status"
            className="link-underline-draw inline-flex items-center gap-1.5 text-[0.8125rem] font-medium"
          >
            See the live console
            <ArrowRightIcon className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
