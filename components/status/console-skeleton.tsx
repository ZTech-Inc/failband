import * as React from "react";
import { ConsoleShell, SkelBar } from "./console-shell";

// ConsoleSkeleton: the loading state (briefs/status.md section 6.1). On first paint before
// the adapter resolves, the board structure renders with muted skeleton bars where mono
// values will land, pills show a neutral stamped "· · ·" placeholder, and sparklines show a
// flat baseline. No layout shift when data arrives; static (no shimmer) so reduced motion is
// honored and nothing implies activity that is not happening.

function PlaceholderPill() {
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-[2px] border border-dk-grid bg-dk-panel px-2 py-1 font-mono text-[0.6875rem] leading-none text-dk-muted"
      aria-hidden="true"
    >
      <span className="inline-block h-[10px] w-[10px] rounded-full border border-dk-grid" />
      · · ·
    </span>
  );
}

function FlatSpark({ width = 64 }: { width?: number }) {
  return (
    <svg
      viewBox={`0 0 ${width} 22`}
      width={width}
      height={22}
      aria-hidden="true"
      className="text-dk-grid"
    >
      <line
        x1="1.5"
        y1="11"
        x2={width - 1.5}
        y2="11"
        stroke="currentColor"
        strokeWidth="1"
        strokeDasharray="3 3"
      />
    </svg>
  );
}

export function ConsoleSkeleton() {
  return (
    <ConsoleShell lastUpdatedLabel="bringing the board up">
      {/* Composite row skeleton */}
      <section
        aria-hidden="true"
        className="grid grid-cols-1 gap-x-6 gap-y-5 border-b border-dk-grid px-4 py-5 lg:grid-cols-[minmax(0,1fr)_auto]"
      >
        <div className="flex flex-col gap-3">
          <SkelBar className="w-32" />
          <div className="flex flex-wrap gap-2">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex flex-col gap-1.5 rounded-[2px] bg-dk-panel px-3 py-2 ring-1 ring-inset ring-dk-grid">
                <SkelBar className="h-[0.55rem] w-7" />
                <SkelBar className="h-[1.1rem] w-20" />
              </div>
            ))}
          </div>
          <SkelBar className="h-[2rem] w-[220px]" />
        </div>
        <div className="flex items-start gap-6 lg:border-l lg:border-dk-grid lg:pl-6">
          {[0, 1].map((i) => (
            <div key={i} className="flex flex-col gap-1.5">
              <SkelBar className="h-[0.55rem] w-14" />
              <SkelBar className="h-[1.1rem] w-12" />
            </div>
          ))}
        </div>
      </section>

      {/* Table skeleton */}
      <section aria-label="Loading provider table" className="border-b border-dk-grid">
        <div className="flex items-center justify-between px-4 pt-5 pb-2">
          <SkelBar className="h-[0.7rem] w-28" />
          <SkelBar className="h-[0.6rem] w-16" />
        </div>
        <div role="status" aria-live="polite" className="sr-only">
          Loading the band&apos;s health snapshot.
        </div>
        <ul role="list">
          {Array.from({ length: 6 }).map((_, i) => (
            <li
              key={i}
              className="flex items-center justify-between gap-4 border-t border-dk-grid px-4 py-3"
            >
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <SkelBar className="w-24 sm:w-32" />
                <SkelBar className="h-[0.55rem] w-20" />
              </div>
              <PlaceholderPill />
              <div className="hidden items-center gap-2 md:flex">
                <SkelBar className="w-10" />
                <FlatSpark width={56} />
              </div>
              <div className="hidden items-center gap-2 md:flex">
                <SkelBar className="w-12" />
                <FlatSpark width={56} />
              </div>
              <SkelBar className="hidden w-10 md:inline-block" />
            </li>
          ))}
        </ul>
      </section>

      {/* Timeline skeleton */}
      <section aria-hidden="true">
        <div className="flex items-center justify-between px-4 pt-5 pb-2">
          <SkelBar className="h-[0.7rem] w-28" />
          <SkelBar className="h-[0.6rem] w-14" />
        </div>
        <ul role="list">
          {Array.from({ length: 2 }).map((_, i) => (
            <li
              key={i}
              className="grid grid-cols-1 gap-x-5 gap-y-2 border-t border-dk-grid px-4 py-3.5 sm:grid-cols-[8.5rem_auto]"
            >
              <div className="flex flex-col gap-1.5">
                <SkelBar className="h-[1.3rem] w-24 rounded-[2px]" />
                <SkelBar className="h-[0.55rem] w-28" />
              </div>
              <div className="flex flex-col gap-1.5">
                <SkelBar className="w-20" />
                <SkelBar className="w-full max-w-[36rem]" />
                <SkelBar className="w-3/4 max-w-[28rem]" />
              </div>
            </li>
          ))}
        </ul>
      </section>
    </ConsoleShell>
  );
}
