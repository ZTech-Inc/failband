// components/home/failure-artifacts.tsx
//
// Section 01, "the failure made concrete". Two typeset data artifacts rendered
// in the system's own mono/stamped treatment (imagery-plan `data-artifact`
// group): a 429 rate-limit log excerpt and an itemized overage invoice. These
// are the emotional anchor of the problem, NOT a slogan: real provider names
// from the canon set, the verbatim `429`, the real CU contrast (eth_getLogs
// 75+ CU vs 5 for eth_chainId; dRPC's flat 20 CU as the foil), honest figures.
//
// Both are presentational (server-renderable). The log uses the SignalPill
// (glyph + stamped label, never color alone). Tight, tabular, like a real spec
// sheet; reflows from side-by-side to stacked at narrow without collision.

import * as React from "react";
import { SignalPill } from "@/components/playground/signal-pill";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------
// The 429 storm log excerpt
// ---------------------------------------------------------------------------

interface LogRow {
  time: string; // mono clock
  provider: string; // canon provider, mono
  method: string; // rpc method, mono
  outcome: "ok" | "degraded" | "ejected" | "rerouted";
  detail: string; // status code / timing, mono
}

// A short, honest scroll of rate-limited calls. dRPC slows to 429s and is held
// degraded; Goldsky Edge trips the breaker after 3 consecutive 429s and is
// ejected; the band reroutes to the next healthy provider by block height.
const LOG_ROWS: LogRow[] = [
  { time: "02:06:18", provider: "drpc", method: "eth_getLogs", outcome: "ok", detail: "200  812ms" },
  { time: "02:06:22", provider: "drpc", method: "eth_getLogs", outcome: "degraded", detail: "429  rate-limited" },
  { time: "02:06:24", provider: "goldsky-edge", method: "eth_getLogs", outcome: "degraded", detail: "429  rate-limited" },
  { time: "02:06:25", provider: "goldsky-edge", method: "eth_call", outcome: "degraded", detail: "429  rate-limited" },
  { time: "02:06:27", provider: "goldsky-edge", method: "eth_getLogs", outcome: "ejected", detail: "429  breaker open" },
  { time: "02:06:27", provider: "alchemy", method: "eth_getLogs", outcome: "rerouted", detail: "200  44ms" },
  { time: "02:06:31", provider: "alchemy", method: "eth_blockNumber", outcome: "ok", detail: "200  41ms" },
];

const OUTCOME_PILL: Record<LogRow["outcome"], React.ReactNode> = {
  ok: <SignalPill state="healthy" />,
  degraded: <SignalPill state="degraded" />,
  ejected: <SignalPill state="ejected" />,
  rerouted: <SignalPill state="healthy" />,
};

function ArtifactFrame({
  eyebrow,
  caption,
  children,
  className,
}: {
  eyebrow: string;
  caption: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <figure
      className={cn(
        "flex min-w-0 flex-col overflow-hidden rounded-[4px] border border-[var(--color-rule)] bg-[var(--color-paper-1)]",
        className
      )}
    >
      {/* Stamped header strip */}
      <figcaption className="flex items-baseline justify-between gap-3 border-b border-[var(--color-rule)] bg-[var(--color-paper-0)] px-3 py-2.5">
        <span className="font-[var(--font-archivo)] text-[0.625rem] font-semibold uppercase tracking-[0.1em] text-[var(--color-ink)]">
          {eyebrow}
        </span>
        <span className="truncate font-[var(--font-mono)] text-[0.6875rem] text-[var(--color-muted)]">
          {caption}
        </span>
      </figcaption>
      {children}
    </figure>
  );
}

export function RateLimitLog({ className }: { className?: string }) {
  return (
    <ArtifactFrame
      eyebrow="429 storm"
      caption="indexer.log, 2026-06-14"
      className={className}
    >
      {/* Horizontally scrollable so the mono never wraps into chaos at 375px */}
      <div className="min-w-0 max-w-full overflow-x-auto">
        <table className="w-full min-w-[30rem] border-collapse text-left">
          <thead>
            <tr className="border-b border-[var(--color-rule)]">
              {["TIME", "PROVIDER", "METHOD", "OUTCOME", "DETAIL"].map((h) => (
                <th
                  key={h}
                  scope="col"
                  className="px-3 py-2 font-[var(--font-archivo)] text-[0.5625rem] font-semibold uppercase tracking-[0.08em] text-[var(--color-muted)]"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="font-[var(--font-mono)] text-[0.75rem] text-[var(--color-ink)]">
            {LOG_ROWS.map((row, i) => (
              <tr
                key={i}
                className="border-b border-[var(--color-rule)]/70 last:border-0"
              >
                <td className="whitespace-nowrap px-3 py-1.5 text-[var(--color-muted)]">
                  {row.time}
                </td>
                <td className="whitespace-nowrap px-3 py-1.5">{row.provider}</td>
                <td className="whitespace-nowrap px-3 py-1.5">{row.method}</td>
                <td className="whitespace-nowrap px-3 py-1.5">
                  {OUTCOME_PILL[row.outcome]}
                </td>
                <td className="whitespace-nowrap px-3 py-1.5 text-[var(--color-muted)]">
                  {row.detail}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* The in-voice diagnostic line: what happened and what the band did */}
      <p className="border-t border-[var(--color-rule)] bg-[var(--color-paper-0)] px-3 py-2.5 font-[var(--font-mono)] text-[0.6875rem] leading-relaxed text-[var(--color-ink)]">
        Provider ejected after 3 consecutive 429s. Rerouted to the next healthy
        provider in 180 ms. Probing the ejected provider back in.
      </p>
    </ArtifactFrame>
  );
}

// ---------------------------------------------------------------------------
// The itemized overage invoice
// ---------------------------------------------------------------------------

interface InvoiceLine {
  method: string; // rpc method, mono
  calls: string; // call count, mono
  cuEach: string; // CU/call, mono
  amount: string; // dollar amount, mono right-aligned
  blew?: boolean; // the line that blew the budget
}

// An itemized provider bill where one endpoint's eth_getLogs line blew the CU
// budget. Honest line items; the real CU contrast rides the figure.
const INVOICE_LINES: InvoiceLine[] = [
  { method: "eth_chainId", calls: "1,240,991", cuEach: "5", amount: "$6.20" },
  { method: "eth_blockNumber", calls: "984,400", cuEach: "5", amount: "$4.92" },
  { method: "eth_call", calls: "612,330", cuEach: "20", amount: "$12.25" },
  { method: "eth_getBalance", calls: "408,210", cuEach: "20", amount: "$8.16" },
  { method: "eth_getLogs", calls: "311,540", cuEach: "78", amount: "$243.00", blew: true },
];

export function OverageInvoice({ className }: { className?: string }) {
  return (
    <ArtifactFrame
      eyebrow="Overage invoice"
      caption="provider bill, May 2026"
      className={className}
    >
      <div className="min-w-0 max-w-full overflow-x-auto">
        <table className="w-full min-w-[28rem] border-collapse text-left">
          <thead>
            <tr className="border-b border-[var(--color-rule)]">
              {[
                { h: "METHOD", align: "text-left" },
                { h: "CALLS", align: "text-right" },
                { h: "CU/CALL", align: "text-right" },
                { h: "AMOUNT", align: "text-right" },
              ].map((c) => (
                <th
                  key={c.h}
                  scope="col"
                  className={cn(
                    "px-3 py-2 font-[var(--font-archivo)] text-[0.5625rem] font-semibold uppercase tracking-[0.08em] text-[var(--color-muted)]",
                    c.align
                  )}
                >
                  {c.h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="font-[var(--font-mono)] text-[0.75rem] text-[var(--color-ink)]">
            {INVOICE_LINES.map((line) => (
              <tr
                key={line.method}
                className="border-b border-[var(--color-rule)]/70"
              >
                <td className="whitespace-nowrap px-3 py-1.5">
                  <span className="inline-flex items-center gap-2">
                    {line.method}
                    {line.blew && (
                      // A stamped flag, NOT a signal color: this is a bill, not a status.
                      <span className="rounded-[2px] border border-[var(--color-ink)] px-1 py-px font-[var(--font-archivo)] text-[0.5rem] font-semibold uppercase tracking-[0.08em] text-[var(--color-ink)]">
                        over budget
                      </span>
                    )}
                  </span>
                </td>
                <td className="whitespace-nowrap px-3 py-1.5 text-right text-[var(--color-muted)]">
                  {line.calls}
                </td>
                <td
                  className={cn(
                    "whitespace-nowrap px-3 py-1.5 text-right",
                    line.blew ? "text-[var(--color-ink-strong)]" : "text-[var(--color-muted)]"
                  )}
                >
                  {line.cuEach}
                </td>
                <td
                  className={cn(
                    "whitespace-nowrap px-3 py-1.5 text-right",
                    line.blew ? "font-medium text-[var(--color-ink-strong)]" : ""
                  )}
                >
                  {line.amount}
                </td>
              </tr>
            ))}
            {/* Total row */}
            <tr className="border-t border-[var(--color-ink)]">
              <td
                colSpan={3}
                className="px-3 py-2 text-right font-[var(--font-archivo)] text-[0.625rem] font-semibold uppercase tracking-[0.08em] text-[var(--color-muted)]"
              >
                Total
              </td>
              <td className="whitespace-nowrap px-3 py-2 text-right font-medium text-[var(--color-ink-strong)]">
                $274.53
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* The CU story in one mono line: one method, 84% of the bill */}
      <p className="border-t border-[var(--color-rule)] bg-[var(--color-paper-0)] px-3 py-2.5 font-[var(--font-mono)] text-[0.6875rem] leading-relaxed text-[var(--color-ink)]">
        One method, 89% of the bill. eth_getLogs ran 78 CU/call against 5 for
        eth_chainId. dRPC bills a flat 20 CU/req; a band routes the expensive
        reads to the cheapest healthy provider.
      </p>
    </ArtifactFrame>
  );
}
