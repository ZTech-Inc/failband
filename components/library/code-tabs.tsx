"use client";

// components/library/code-tabs.tsx
//
// The npm/pip install tabs and the per-SDK adapter tabs share this one control
// (motion-plan 4 `.chip-select` + 5.3 tab crossfade). The active tab carries a
// single 1px ochre rule (never color alone, per DESIGN.md), the panel content
// crossfades over --dur-flip, and the group is fully keyboard-operable: the
// tablist is one tab stop (roving tabindex), arrow keys move selection, Home/End
// jump to the ends, and focus shows the 2px ochre ring at 2px offset.
//
// Each tab's panel is rendered eagerly but only the active one is shown, so a
// screen reader / keyboard user lands in a populated tabpanel immediately.

import * as React from "react";
import { AnimatePresence, m } from "framer-motion";
import { cn } from "@/lib/utils";

export interface CodeTab {
  id: string;
  /** The stamped tab label, e.g. "npm", "pip", "ethers.js". */
  label: string;
  panel: React.ReactNode;
}

export function CodeTabs({
  tabs,
  idBase,
  ariaLabel,
  className,
  tablistClassName,
}: {
  tabs: CodeTab[];
  /** Unique base for the generated tab/panel ids. */
  idBase: string;
  ariaLabel: string;
  className?: string;
  tablistClassName?: string;
}) {
  const [active, setActive] = React.useState(0);
  const refs = React.useRef<(HTMLButtonElement | null)[]>([]);

  function focusTab(i: number) {
    const next = (i + tabs.length) % tabs.length;
    setActive(next);
    refs.current[next]?.focus();
  }

  function onKeyDown(e: React.KeyboardEvent) {
    switch (e.key) {
      case "ArrowRight":
      case "ArrowDown":
        e.preventDefault();
        focusTab(active + 1);
        break;
      case "ArrowLeft":
      case "ArrowUp":
        e.preventDefault();
        focusTab(active - 1);
        break;
      case "Home":
        e.preventDefault();
        focusTab(0);
        break;
      case "End":
        e.preventDefault();
        focusTab(tabs.length - 1);
        break;
    }
  }

  return (
    <div className={cn("min-w-0", className)}>
      <div
        role="tablist"
        aria-label={ariaLabel}
        onKeyDown={onKeyDown}
        className={cn("flex flex-wrap items-center gap-1.5", tablistClassName)}
      >
        {tabs.map((tab, i) => {
          const selected = i === active;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                refs.current[i] = el;
              }}
              role="tab"
              id={`${idBase}-tab-${tab.id}`}
              aria-selected={selected}
              aria-controls={`${idBase}-panel-${tab.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(i)}
              className="chip-select"
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="mt-3">
        <AnimatePresence mode="wait" initial={false}>
          <m.div
            key={tabs[active].id}
            role="tabpanel"
            id={`${idBase}-panel-${tabs[active].id}`}
            aria-labelledby={`${idBase}-tab-${tabs[active].id}`}
            tabIndex={0}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
            className="min-w-0 rounded-[4px] focus-visible:outline-2 focus-visible:outline-[var(--color-brick)] focus-visible:outline-offset-2"
          >
            {tabs[active].panel}
          </m.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
