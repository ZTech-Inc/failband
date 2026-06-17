"use client";

// components/about/copy-chip.tsx
//
// A small inline copy-to-clipboard code chip for the one real token shown on the
// About page (the `failband` package name in the OSS-vs-paid explainer). Follows
// the established copy-confirm micro-state (motion-plan.md section 5.1) and the
// .copy-press class: hover ground step + 1px active inset, a Framer opacity
// crossfade swapping the label to COPIED + check glyph in signal-green, holding
// ~1.5s then reverting, announced via aria-live. Reduced motion: instant swap.
//
// About-local twin of components/library/copy-button.tsx (sibling-owned); kept
// here to keep the About surface self-contained. Flagged for Phase 5 `extract`.

import * as React from "react";
import { AnimatePresence, m } from "framer-motion";
import { CheckIcon, CopyIcon, AlertTriangleIcon } from "lucide-react";

type CopyState = "idle" | "copied" | "error";

export function CopyChip({
  value,
  className,
}: {
  /** The raw source text written to the clipboard (e.g. "failband"). */
  value: string;
  className?: string;
}) {
  const [state, setState] = React.useState<CopyState>("idle");
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  async function handleCopy() {
    if (timer.current) clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(value);
      setState("copied");
    } catch {
      setState("error");
    }
    timer.current = setTimeout(() => setState("idle"), 1500);
  }

  const current =
    state === "copied"
      ? { Icon: CheckIcon, color: "var(--color-signal-green)" }
      : state === "error"
        ? { Icon: AlertTriangleIcon, color: "var(--color-signal-red)" }
        : { Icon: CopyIcon, color: "var(--color-muted)" };

  return (
    <span
      className={
        "inline-flex items-center gap-1 rounded-[2px] border border-[var(--color-rule)] bg-[var(--color-paper-1)] pl-2.5 align-middle " +
        (className ?? "")
      }
    >
      <code className="font-[var(--font-mono)] text-[0.8125rem] text-[var(--color-ink)]">
        {value}
      </code>
      <button
        type="button"
        onClick={handleCopy}
        className="copy-press !px-2"
        aria-label={`Copy ${value} to clipboard`}
        data-state={state}
        style={{ color: current.color }}
      >
        <span className="relative inline-flex size-3.5 items-center justify-center">
          <AnimatePresence mode="wait" initial={false}>
            <m.span
              key={state}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.12, ease: [0.2, 0, 0, 1] }}
              className="inline-flex"
            >
              <current.Icon className="size-3.5" aria-hidden="true" />
            </m.span>
          </AnimatePresence>
        </span>
        <span className="sr-only" aria-live="polite">
          {state === "copied"
            ? `Copied ${value} to clipboard`
            : state === "error"
              ? "Copy failed. Select the text and copy manually."
              : ""}
        </span>
      </button>
    </span>
  );
}
