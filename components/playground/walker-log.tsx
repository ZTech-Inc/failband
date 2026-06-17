"use client";

// components/playground/walker-log.tsx
//
// The compact walker log for demo 02: echoes each eth_getLogs attempt, the
// modeled "more than 10000 results" cap, the halving decision, the checkpoint
// write, the crash, and the resume. Dark console, monospace, glyph + word per
// row (never color alone). Keyboard-scrollable, pins to the bottom on new rows.

import * as React from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { cn } from "@/lib/utils";
import { NO_PREFERENCE, durSec, ease } from "@/lib/motion";
import type { WalkerLogRow } from "@/lib/playground/backfill-machine";

const TONE_CLASS: Record<string, string> = {
  ok: "text-[var(--color-signal-green-dk)]",
  warn: "text-[var(--color-signal-amber-dk)]",
  fail: "text-[var(--color-signal-red-dk)]",
  info: "text-[var(--color-signal-info-dk)]",
};

function Mark({ kind }: { kind: WalkerLogRow["kind"] }) {
  // A glyph so the row is not color-alone.
  if (kind === "cap" || kind === "crash") return <span aria-hidden="true">{"✕"}</span>;
  if (kind === "checkpoint" || kind === "done") return <span aria-hidden="true">{"✓"}</span>;
  if (kind === "empty") return <span aria-hidden="true">{"○"}</span>;
  if (kind === "resume") return <span aria-hidden="true">{"↻"}</span>;
  if (kind === "attempt") return <span aria-hidden="true">{"→"}</span>;
  return <span aria-hidden="true">{"○"}</span>;
}

export function WalkerLog({ rows }: { rows: WalkerLogRow[] }) {
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const listRef = React.useRef<HTMLUListElement>(null);
  const [pinned, setPinned] = React.useState(true);
  const autoScrollingRef = React.useRef(false);
  const lastRowIdRef = React.useRef<number | null>(null);

  // Same console scroll + newest-row stamp as the failover request log: when
  // pinned, the viewport eases to the bottom and the newest row stamps in
  // (transform-only). gsap.matchMedia gates it; reduced-motion users get an
  // instant pin and no stamp. useGSAP handles cleanup on unmount.
  useGSAP(
    () => {
      const el = scrollRef.current;
      if (!el || !pinned) return;
      const newestId = rows.length > 0 ? rows[rows.length - 1].id : null;
      const isNewRow = newestId !== null && newestId !== lastRowIdRef.current;
      lastRowIdRef.current = newestId;

      const mm = gsap.matchMedia();
      mm.add(
        { motion: NO_PREFERENCE, reduce: "(prefers-reduced-motion: reduce)" },
        (ctx) => {
          const { motion } = ctx.conditions as { motion: boolean; reduce: boolean };
          if (motion) {
            autoScrollingRef.current = true;
            gsap.to(el, {
              duration: durSec("--dur-flip"),
              ease: ease("--ease-relay"),
              scrollTop: el.scrollHeight,
              onComplete: () => {
                autoScrollingRef.current = false;
              },
            });
            if (isNewRow && listRef.current?.lastElementChild) {
              gsap.fromTo(
                listRef.current.lastElementChild,
                { opacity: 0.3, y: 4 },
                { opacity: 1, y: 0, duration: durSec("--dur-flip-fast"), ease: ease("--ease-relay") }
              );
            }
          } else {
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
          Walker log
        </span>
        <span className="font-mono text-[0.6875rem] text-[var(--color-dk-muted)]">{rows.length} rows</span>
      </div>
      <div
        ref={scrollRef}
        onScroll={onScroll}
        tabIndex={0}
        role="log"
        aria-label="getLogs walker log"
        aria-live="polite"
        className={cn(
          "h-[clamp(200px,28vh,300px)] overflow-y-auto",
          "bg-[var(--color-dk-ground)]",
          "font-mono text-[0.78rem] leading-[1.55]",
          "focus-visible:outline-2 focus-visible:outline-[var(--color-dk-text)] focus-visible:outline-offset-[-2px]"
        )}
      >
        {rows.length === 0 ? (
          <p className="px-3 py-6 text-[var(--color-dk-muted)]">
            Pick a block range and run the walker to watch adaptive chunking hit the 10,000-log cap and back off.
          </p>
        ) : (
          <ul ref={listRef} className="divide-y divide-[var(--color-dk-grid)]/60">
            {rows.map((row) => (
              <li key={row.id} className="flex gap-2 px-3 py-1.5">
                <span className={cn("shrink-0 pt-px", TONE_CLASS[row.tone])}>
                  <Mark kind={row.kind} />
                </span>
                <span className="text-[var(--color-dk-text)]">{row.text}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
