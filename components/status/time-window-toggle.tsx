"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import type { TimeWindow } from "@/lib/data/types";
import { WINDOWS, WINDOW_LABEL } from "./format";

// TimeWindowToggle: the segmented stamped control in the console header (24H / 7D / 90D).
//
// briefs/status.md section 7.1 + motion-plan 5.5: the one place global state is set.
// Selecting a window updates the emphasized composite figure, every provider's windowed
// uptime, and the sparkline ranges. Fully keyboard-operable as a group: roving tabindex,
// arrow keys move between segments, Enter/Space (and the click) select. Visible 2px focus
// ring (dk-text on the dark surface) at 2px offset.
//
// Accessibility note (verified): brand ochre (#C0532B) on the dark ground is 3.31:1, which
// clears AA for a UI component / large text (>=3:1) but NOT for small body text (4.5:1). So
// the active segment keeps its LABEL in dk-text (11.9:1) and uses ochre only as the border +
// underline rule (a >=3:1 UI affordance) plus a stamped "active" cue. The control therefore
// never depends on ochre for readable text contrast, and never on color alone (the active
// segment carries a persistent underline rule, not just a hue).

export function TimeWindowToggle({
  value,
  onChange,
  className,
}: {
  value: TimeWindow;
  onChange: (w: TimeWindow) => void;
  className?: string;
}) {
  const refs = React.useRef<(HTMLButtonElement | null)[]>([]);

  function move(delta: number, fromIndex: number) {
    const next = (fromIndex + delta + WINDOWS.length) % WINDOWS.length;
    onChange(WINDOWS[next]);
    refs.current[next]?.focus();
  }

  return (
    <div
      role="radiogroup"
      aria-label="Time window"
      className={cn(
        "inline-flex items-stretch rounded-[3px] border border-dk-grid bg-dk-ground p-0.5",
        className,
      )}
    >
      {WINDOWS.map((w, i) => {
        const active = w === value;
        return (
          <button
            key={w}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={active}
            // roving tabindex: only the active segment is in the tab order
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(w)}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight" || e.key === "ArrowDown") {
                e.preventDefault();
                move(1, i);
              } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
                e.preventDefault();
                move(-1, i);
              } else if (e.key === "Home") {
                e.preventDefault();
                onChange(WINDOWS[0]);
                refs.current[0]?.focus();
              } else if (e.key === "End") {
                e.preventDefault();
                onChange(WINDOWS[WINDOWS.length - 1]);
                refs.current[WINDOWS.length - 1]?.focus();
              }
            }}
            className={cn(
              "relative inline-flex min-h-[44px] min-w-[3rem] items-center justify-center px-3",
              "font-archivo text-[0.6875rem] font-semibold uppercase tracking-[0.08em] leading-none",
              "rounded-[2px] transition-colors duration-[120ms] [transition-timing-function:cubic-bezier(0.2,0,0,1)]",
              "focus-visible:outline-2 focus-visible:outline-[var(--color-dk-text)] focus-visible:outline-offset-2",
              active
                ? "bg-dk-panel text-dk-text"
                : "text-dk-muted hover:text-dk-text",
            )}
          >
            {WINDOW_LABEL[w]}
            {/* active underline rule, in ochre: a >=3:1 UI affordance, never the readable text */}
            <span
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute inset-x-1 bottom-0.5 h-[2px] rounded-full",
                active ? "bg-brick" : "bg-transparent",
              )}
            />
          </button>
        );
      })}
    </div>
  );
}
