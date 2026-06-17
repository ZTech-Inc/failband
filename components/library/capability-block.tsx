// components/library/capability-block.tsx
//
// One of the four capability blocks (briefs/library.md section 4): a distinct,
// asymmetric explanatory block pairing a SHORT scannable mechanism with one
// hand-built schematic, NOT one of four identical icon-heading-blurb cards (a
// DESIGN ban and a Library directive). Asymmetry is real: blocks alternate which
// side the figure sits, vary the figure/text column ratio, and the index number
// is a large stamped marker, so the quartet reads as a differentiated set.
//
// Applies `.block-rule-shift` (motion-plan 4) for the restrained ruled/ground
// hover step (no float, no shadow). The block is not itself a link (no whole-
// block navigation); any onward link inside carries its own affordance.

import * as React from "react";
import { cn } from "@/lib/utils";

export function CapabilityBlock({
  index,
  headline,
  mechanism,
  figure,
  /** Place the figure on the left at wide widths (alternates the rhythm). */
  reverse = false,
  /** Give the figure more column weight (capability 1 + 3 are figure-led). */
  figureLed = false,
  /** Optional short footnote line (mono fact / error string), kept scannable. */
  footnote,
}: {
  index: number;
  headline: string;
  mechanism: string;
  figure: React.ReactNode;
  reverse?: boolean;
  figureLed?: boolean;
  footnote?: React.ReactNode;
}) {
  const num = String(index).padStart(2, "0");
  return (
    <article
      className={cn(
        "block-rule-shift group/cap",
        "rounded-[4px] p-[clamp(1.25rem,3vw,2rem)]",
        "grid gap-[clamp(1.25rem,3vw,2.5rem)]",
        // Asymmetric two-track grid at wide; stacks at narrow. The text/figure
        // ratio flips with figureLed so blocks do not all share one proportion.
        "lg:grid-cols-12 lg:items-center"
      )}
    >
      {/* Text column */}
      <div
        className={cn(
          "flex flex-col",
          figureLed ? "lg:col-span-5" : "lg:col-span-6",
          reverse ? "lg:order-2" : "lg:order-1"
        )}
      >
        <div className="flex items-baseline gap-3">
          <span
            className="font-[var(--font-archivo)] text-[1.75rem] font-bold leading-none text-[var(--color-neutral-3)]"
            aria-hidden="true"
          >
            {num}
          </span>
          <h3 className="font-[var(--font-archivo)] text-[var(--text-title)] font-semibold leading-snug text-[var(--color-ink-strong)]">
            {headline}
          </h3>
        </div>
        <p className="mt-3 text-[var(--text-body-ui)] leading-relaxed text-[var(--color-muted)]">
          {mechanism}
        </p>
        {footnote && (
          <p className="mt-3 border-t border-[var(--color-rule)] pt-3 font-[var(--font-mono)] text-[0.75rem] leading-relaxed text-[var(--color-ink)]">
            {footnote}
          </p>
        )}
      </div>

      {/* Figure column: the hand-built schematic, on the warm-paper grid */}
      <div
        className={cn(
          "min-w-0",
          figureLed ? "lg:col-span-7" : "lg:col-span-6",
          reverse ? "lg:order-1" : "lg:order-2"
        )}
      >
        <div
          className={cn(
            "rounded-[4px] border border-[var(--color-rule)] bg-[var(--color-paper-0)]",
            "px-[clamp(0.75rem,2vw,1.25rem)] py-[clamp(0.75rem,2vw,1.25rem)]"
          )}
        >
          {figure}
        </div>
      </div>
    </article>
  );
}
