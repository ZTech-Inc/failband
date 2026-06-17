"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { STEPS } from "./intake-config";
import { CheckGlyph } from "./glyphs";

// components/contact/stepper.tsx
//
// The persistent four-step progress indicator (briefs/contact.md 5.2). It is a
// status display first: it tells the reader where they are and how much is left,
// and completed steps are clickable to jump back (you cannot skip ahead past an
// unvalidated step, so upcoming markers are not buttons). It reads in grayscale,
// never by color alone: each marker carries a NUMBER + a glyph (check when done)
// + a LABEL + its position, and the current step adds a stamped "CURRENT" cue in
// addition to the ochre. A 1px rule connects the markers like a checklist spine.
//
// Responsive (briefs/contact.md 9, open-question 4): the full four-marker row
// shows at >= 30rem; below that the marker labels hide and only the numbered
// nodes + the spine remain, with the always-present "Step N of 4" line carrying
// the position in words. The spine never clips and the position is never lost.
//
// Reduced motion: marker state changes are instant (the global backstop). No
// animated check; the glyph simply renders.

export type StepStatus = "complete" | "current" | "upcoming";

export function Stepper({
  current,
  furthestReached,
  onJump,
  className,
}: {
  /** 0-based index of the active step. */
  current: number;
  /** 0-based index of the furthest step the reader has validly reached. */
  furthestReached: number;
  /** Jump to a completed step (only called for complete steps). */
  onJump: (index: number) => void;
  className?: string;
}) {
  function statusOf(i: number): StepStatus {
    if (i === current) return "current";
    // Any step the reader has validly reached is "complete" and clickable (jump
    // back, or forward to an already-answered step). Only genuinely-unreached
    // steps are "upcoming" and locked: you cannot skip ahead past an unvalidated
    // step. This matches the controller's jumpTo guard (index <= furthestReached).
    if (i <= furthestReached) return "complete";
    return "upcoming";
  }

  return (
    <nav aria-label="Engagement intake progress" className={cn("w-full", className)}>
      {/* Always-present position in words: the screen-reader + narrow-width cue. */}
      <p className="mb-3 font-archivo text-[0.6875rem] font-semibold uppercase tracking-[0.1em] leading-none text-[var(--color-muted)]">
        Step <span className="text-[var(--color-ink-strong)]">{current + 1}</span> of {STEPS.length}
        <span className="ml-2 normal-case tracking-normal font-normal text-[var(--color-muted)]">
          {STEPS[current].title}
        </span>
      </p>

      <ol className="flex items-stretch" role="list">
        {STEPS.map((step, i) => {
          const status = statusOf(i);
          const isComplete = status === "complete";
          const isCurrent = status === "current";
          const clickable = isComplete;

          return (
            <li key={step.marker} className="flex min-w-0 flex-1 items-center">
              <MarkerButton
                step={step}
                status={status}
                clickable={clickable}
                onJump={() => onJump(i)}
                isCurrent={isCurrent}
                isComplete={isComplete}
              />
              {/* Spine: a 1px rule connecting to the next marker (not after the last). */}
              {i < STEPS.length - 1 && (
                <span
                  aria-hidden="true"
                  className={cn(
                    "mx-1 h-px min-w-[0.75rem] flex-1 sm:mx-2",
                    isComplete ? "bg-[var(--color-brick)]" : "bg-[var(--color-rule)]",
                  )}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function MarkerButton({
  step,
  status,
  clickable,
  onJump,
  isCurrent,
  isComplete,
}: {
  step: (typeof STEPS)[number];
  status: StepStatus;
  clickable: boolean;
  onJump: () => void;
  isCurrent: boolean;
  isComplete: boolean;
}) {
  // The node: a stamped square carrying the step number or a check. Color is a
  // redundant cue on top of glyph + position + label.
  const node = (
    <span
      className={cn(
        "inline-flex size-7 shrink-0 items-center justify-center rounded-[2px] border",
        "font-archivo text-[0.75rem] font-semibold leading-none",
        isCurrent &&
          "border-[var(--color-brick)] bg-[var(--color-brick)] text-[var(--color-paper-0)]",
        isComplete &&
          "border-[var(--color-brick)] bg-[var(--color-paper-0)] text-[var(--color-brick)]",
        status === "upcoming" &&
          "border-[var(--color-rule)] bg-[var(--color-paper-0)] text-[var(--color-muted)]",
      )}
      aria-hidden="true"
    >
      {isComplete ? <CheckGlyph size={12} /> : step.n}
    </span>
  );

  const label = (
    <span className="ml-2 hidden min-w-0 flex-col leading-tight min-[30rem]:flex">
      <span
        className={cn(
          "truncate font-archivo text-[0.625rem] font-semibold uppercase tracking-[0.08em]",
          isCurrent ? "text-[var(--color-ink-strong)]" : "text-[var(--color-muted)]",
        )}
      >
        {step.marker}
      </span>
      {isCurrent && (
        <span className="font-archivo text-[0.5625rem] font-semibold uppercase tracking-[0.1em] text-[var(--color-brick)]">
          Current
        </span>
      )}
    </span>
  );

  // The accessible name carries the full status so a screen reader announces
  // "Step 1, Tier, completed" / "current" / "not yet reached" without relying on
  // the visual ochre.
  const a11yName = `Step ${step.n}, ${step.marker}, ${
    isCurrent ? "current step" : isComplete ? "completed, go back to edit" : "not yet reached"
  }`;

  if (clickable) {
    return (
      <button
        type="button"
        onClick={onJump}
        aria-label={a11yName}
        className={cn(
          "group flex min-w-0 items-center rounded-[2px] text-left",
          "focus-visible:outline-2 focus-visible:outline-[var(--color-brick)] focus-visible:outline-offset-2",
          "cursor-pointer",
        )}
      >
        {node}
        {label}
      </button>
    );
  }

  return (
    <span
      className="flex min-w-0 items-center"
      aria-current={isCurrent ? "step" : undefined}
      aria-label={a11yName}
    >
      {node}
      {label}
    </span>
  );
}
