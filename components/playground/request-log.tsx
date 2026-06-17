"use client";

// components/playground/request-log.tsx
//
// The live request log: a dark, monospace, console-style scrollback, one row per
// routed call or diagnostic event. Honest per-method CU (eth_getLogs 78 CU,
// eth_chainId 5 CU). It is the data-motion="log-scroll" region (Phase 4.5
// attaches the auto-scroll tween; here it is a real keyboard-scrollable region
// that already pins to the bottom on new rows). Outcomes carry a glyph + word,
// never color alone. The buffer is a rolling window (the machine caps it); the
// trimmed-row count is shown so it reads as a real console, not a leak.

import * as React from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { cn } from "@/lib/utils";
import { NO_PREFERENCE, durSec, ease } from "@/lib/motion";
import type { LogRow } from "@/lib/playground/failover-machine";

function OutcomeMark({ tone }: { tone?: "ok" | "warn" | "fail" }) {
  // A glyph so the outcome is not color-alone.
  if (tone === "fail") return <span aria-hidden="true">{"✕"}</span>; // x
  if (tone === "warn") return <span aria-hidden="true">{"△"}</span>; // triangle
  return <span aria-hidden="true">{"✓"}</span>; // check
}

function EventMark({ tone }: { tone?: "fail" | "info" | "ok" }) {
  if (tone === "fail") return <span aria-hidden="true">{"✕"}</span>;
  if (tone === "ok") return <span aria-hidden="true">{"✓"}</span>;
  return <span aria-hidden="true">{"○"}</span>; // ring (info)
}

const TONE_CLASS: Record<string, string> = {
  ok: "text-[var(--color-signal-green-dk)]",
  warn: "text-[var(--color-signal-amber-dk)]",
  fail: "text-[var(--color-signal-red-dk)]",
  info: "text-[var(--color-signal-info-dk)]",
};

export function RequestLog({
  rows,
  trimmedRows,
  running,
}: {
  rows: LogRow[];
  trimmedRows: number;
  running: boolean;
}) {
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const listRef = React.useRef<HTMLUListElement>(null);
  const [pinned, setPinned] = React.useState(true);
  // Suppress the pin-detection while WE are programmatically scrolling, so the
  // smooth auto-scroll tween does not read its own motion as a manual scroll-up.
  const autoScrollingRef = React.useRef(false);
  const lastRowIdRef = React.useRef<number | null>(null);

  // Console scroll + newest-row stamp. When pinned, the viewport eases to the
  // bottom (a console scrolling, not a hard jump) and the newest row stamps in
  // (opacity + a few px translateY, transform-only). gsap.matchMedia gates it:
  // reduced-motion users get an instant scrollTop pin and no row stamp, so the
  // log is identical in content and never animates. useGSAP cleans up on unmount
  // and reruns when the row set changes.
  useGSAP(
    () => {
      const el = scrollRef.current;
      if (!el || !pinned) return;
      const newestId = rows.length > 0 ? rows[rows.length - 1].id : null;
      const isNewRow = newestId !== null && newestId !== lastRowIdRef.current;
      lastRowIdRef.current = newestId;

      const mm = gsap.matchMedia();
      mm.add(
        {
          motion: NO_PREFERENCE,
          reduce: "(prefers-reduced-motion: reduce)",
        },
        (ctx) => {
          const { motion } = ctx.conditions as { motion: boolean; reduce: boolean };
          if (motion) {
            autoScrollingRef.current = true;
            // GSAP tweens scrollTop as a plain numeric DOM property (no plugin),
            // so this is one smooth value tween, not layout thrash.
            gsap.to(el, {
              duration: durSec("--dur-flip"),
              ease: ease("--ease-relay"),
              scrollTop: el.scrollHeight,
              onComplete: () => {
                autoScrollingRef.current = false;
              },
            });
            // Stamp the newest row in as it lands (the "scrolls in like a console" cue).
            if (isNewRow && listRef.current?.lastElementChild) {
              gsap.fromTo(
                listRef.current.lastElementChild,
                { opacity: 0.3, y: 4 },
                { opacity: 1, y: 0, duration: durSec("--dur-flip-fast"), ease: ease("--ease-relay") }
              );
            }
          } else {
            // Reduced motion: instant pin, no stamp.
            el.scrollTop = el.scrollHeight;
          }
        }
      );
      return () => mm.revert();
    },
    { scope: scrollRef, dependencies: [rows.length, pinned] }
  );

  function onScroll() {
    const el = scrollRef.current;
    if (!el || autoScrollingRef.current) return;
    const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 24;
    setPinned(atBottom);
  }

  return (
    <div className="flex flex-col" data-motion="log-scroll">
      <div className="flex items-center justify-between border-b border-[var(--color-dk-grid)] px-3 py-2">
        <span className="font-[var(--font-archivo)] text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-[var(--color-dk-muted)]">
          Request log
        </span>
        <span className="font-mono text-[0.6875rem] text-[var(--color-dk-muted)]" aria-live="off">
          {trimmedRows > 0 ? `${trimmedRows.toLocaleString("en-US")} earlier rows trimmed` : `${rows.length} rows`}
        </span>
      </div>

      <div
        ref={scrollRef}
        onScroll={onScroll}
        tabIndex={0}
        role="log"
        aria-label="Live request log"
        aria-live="polite"
        className={cn(
          "h-[clamp(220px,32vh,320px)] overflow-y-auto",
          "bg-[var(--color-dk-ground)]",
          "font-mono text-[0.78rem] leading-[1.55]",
          "focus-visible:outline-2 focus-visible:outline-[var(--color-dk-text)] focus-visible:outline-offset-[-2px]"
        )}
      >
        {rows.length === 0 ? (
          <p className="px-3 py-6 text-[var(--color-dk-muted)]">
            {running
              ? "Waiting for the first routed call."
              : "Press Run, then arm a fault on a provider to watch the router eject and reroute."}
          </p>
        ) : (
          <ul ref={listRef} className="divide-y divide-[var(--color-dk-grid)]/60">
            {rows.map((row) => {
              if (row.kind === "event") {
                return (
                  <li key={row.id} className="flex gap-2 px-3 py-1.5">
                    <span className={cn("shrink-0 pt-px", TONE_CLASS[row.eventTone ?? "info"])}>
                      <EventMark tone={row.eventTone} />
                    </span>
                    <span className={cn("text-[var(--color-dk-text)]")}>{row.text}</span>
                  </li>
                );
              }
              // call row: a responsive grid. provider + method truncate and
              // share the flexible space; outcome and CU stay fixed on the right
              // so nothing overflows at 375px (the dense-row narrow-width check).
              return (
                <li
                  key={row.id}
                  className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-baseline gap-x-2 px-3 py-1 sm:grid-cols-[minmax(0,7rem)_minmax(0,1fr)_auto_auto] sm:gap-x-3"
                >
                  <span className="min-w-0 truncate text-[var(--color-dk-text)]">{row.provider}</span>
                  <span className="hidden min-w-0 truncate text-[var(--color-dk-muted)] sm:inline">{row.method}</span>
                  <span className={cn("flex items-center gap-1 justify-self-end whitespace-nowrap", TONE_CLASS[row.outcomeTone ?? "ok"])}>
                    <OutcomeMark tone={row.outcomeTone} />
                    <span>{row.outcome}</span>
                  </span>
                  <span className="justify-self-end whitespace-nowrap text-[var(--color-dk-muted)]">
                    {row.cu !== undefined ? `${row.cu} CU` : ""}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
