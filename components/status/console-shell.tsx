import * as React from "react";
import { cn } from "@/lib/utils";
import { SignalLegend } from "@/components/operator/status-pill";

// ConsoleShell: the dark board chrome shared by the loading / empty / error states, so each
// of those still reads as the status console (briefs/status.md section 6: the console chrome,
// header and legend, stays even when the body cannot be shown). The populated state
// (status-console.tsx) renders its own live header with the working time-window toggle.

export function ConsoleShell({
  lastUpdatedLabel = "live",
  headerRight,
  children,
  showLegend = true,
}: {
  lastUpdatedLabel?: string;
  headerRight?: React.ReactNode;
  children: React.ReactNode;
  showLegend?: boolean;
}) {
  return (
    <div className="mx-auto w-full max-w-[90rem] px-[clamp(1rem,5vw,4rem)] py-[clamp(1.5rem,4vw,2.5rem)]">
      <div className="overflow-hidden rounded-[6px] border border-dk-grid bg-dk-panel">
        {/* Header strip */}
        <header className="flex flex-col gap-4 border-b border-dk-grid px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-2.5">
              <span className="font-archivo text-[0.625rem] font-semibold uppercase tracking-[0.18em] leading-none text-dk-text">
                Status
              </span>
              <span aria-hidden className="h-3 w-px bg-dk-grid" />
              <span className="font-mono text-[0.6875rem] leading-none text-dk-muted">
                {lastUpdatedLabel}
              </span>
            </div>
            <p className="font-archivo text-[1.125rem] font-semibold leading-none text-dk-text">
              Failband band, live
            </p>
          </div>
          {headerRight}
        </header>

        {children}

        {showLegend && (
          <div className="flex flex-col gap-3 border-t border-dk-grid px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
            <SignalLegend />
            <p className="max-w-[44ch] font-mono text-[0.625rem] leading-relaxed text-dk-muted">
              The status console watches every provider in the band for health,
              latency, and 429-rate.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

// A muted skeleton bar where a mono value will land. Static (no shimmer) so it honors
// reduced motion and never implies activity that is not happening.
export function SkelBar({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-block h-[0.7rem] rounded-[2px] bg-dk-grid/70",
        className,
      )}
    />
  );
}
