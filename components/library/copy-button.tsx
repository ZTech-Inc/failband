"use client";

// components/library/copy-button.tsx
//
// The copy-to-clipboard control: the named copy-confirm micro-state from
// `.portfolio-factory/motion-plan.md` section 5.1. Uses the `.copy-press` class
// (hover ground step + 1px active inset, authored in globals.css) for press, and
// a Framer Motion opacity crossfade for the label/glyph swap.
//
// On click: navigator.clipboard.writeText(rawSource); the label crossfades to
// COPIED + a check glyph in signal-green over --dur-flip-fast, holds ~1.5s, then
// reverts. The confirmed state is announced with aria-live="polite". Copies raw
// source text (never highlight markup). On clipboard failure, a brief diagnostic
// ("Copy failed, select manually") instead of a silent no-op. The label width is
// reserved so COPIED does not reflow the row. Reduced motion: instant swap.

import * as React from "react";
import { AnimatePresence, m } from "framer-motion";
import { CheckIcon, CopyIcon, AlertTriangleIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type CopyState = "idle" | "copied" | "error";

export function CopyButton({
  value,
  label = "Copy",
  className,
  ariaLabel,
}: {
  /** The raw source text written to the clipboard. */
  value: string;
  /** The idle label (e.g. "Copy", "Copy install"). */
  label?: string;
  className?: string;
  /** Accessible name; defaults to "Copy <label>" style. */
  ariaLabel?: string;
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
      ? { text: "Copied", Icon: CheckIcon, color: "var(--color-signal-green)" }
      : state === "error"
        ? { text: "Copy failed", Icon: AlertTriangleIcon, color: "var(--color-signal-red)" }
        : { text: label, Icon: CopyIcon, color: "var(--color-brick)" };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={cn("copy-press", className)}
      aria-label={ariaLabel ?? `${label} to clipboard`}
      data-state={state}
      style={{ color: current.color }}
    >
      {/* Reserve a stable width so the COPIED swap never reflows the row.
          min-width sized to the widest label ("Copy failed"). */}
      <span
        className="relative inline-flex items-center gap-1 justify-center"
        style={{ minWidth: "5.5rem" }}
      >
        <AnimatePresence mode="wait" initial={false}>
          <m.span
            key={state}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12, ease: [0.2, 0, 0, 1] }}
            className="inline-flex items-center gap-1 whitespace-nowrap"
          >
            <current.Icon className="size-3.5" aria-hidden="true" />
            {current.text}
          </m.span>
        </AnimatePresence>
      </span>
      {/* Status announced to assistive tech without moving focus. */}
      <span className="sr-only" aria-live="polite">
        {state === "copied"
          ? "Copied to clipboard"
          : state === "error"
            ? "Copy failed. Select the text and copy manually."
            : ""}
      </span>
    </button>
  );
}
