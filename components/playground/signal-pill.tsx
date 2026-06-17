// components/playground/signal-pill.tsx
//
// The operational status pill: a 2px-radius stamped rectangle carrying a GLYPH
// plus a stamped CAPS LABEL plus the signal color, so it never relies on color
// alone (PRODUCT.md Accessibility; DESIGN.md section 5; imagery-plan A.4). The
// glyph set is fixed and grayscale-safe:
//   healthy  = filled dot
//   degraded = half/hollow warning triangle
//   ejected  = open square (x-style)
//   probing  = ring (hollow circle)
//
// Uses the `.pill` + `.pill-<state>` classes from globals.css (which carry the
// light/dark signal-color tokens). Display-only: no hover/press (it is an
// indicator, not a control). Works on both light page chrome and the dark
// instrument panels (the dark variants resolve via the `.dark` ancestor).

import { cn } from "@/lib/utils";

export type PillState = "healthy" | "degraded" | "ejected" | "probing";

const LABEL: Record<PillState, string> = {
  healthy: "HEALTHY",
  degraded: "DEGRADED",
  ejected: "EJECTED",
  probing: "PROBING",
};

const CLASS: Record<PillState, string> = {
  healthy: "pill-healthy",
  degraded: "pill-degraded",
  ejected: "pill-ejected",
  probing: "pill-probing",
};

/** The grayscale-safe glyph per state, drawn in currentColor (the signal hue). */
export function SignalGlyph({ state, size = 10 }: { state: PillState; size?: number }) {
  const s = size;
  switch (state) {
    case "healthy":
      // Filled dot.
      return (
        <svg viewBox="0 0 10 10" width={s} height={s} aria-hidden="true" className="pill-glyph">
          <circle cx="5" cy="5" r="3.4" fill="currentColor" />
        </svg>
      );
    case "degraded":
      // Hollow warning triangle.
      return (
        <svg viewBox="0 0 10 10" width={s} height={s} aria-hidden="true" className="pill-glyph">
          <path
            d="M5 1.2 L9 8.4 L1 8.4 Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinejoin="miter"
          />
          <rect x="4.5" y="4" width="1" height="2" fill="currentColor" />
          <rect x="4.5" y="6.6" width="1" height="1" fill="currentColor" />
        </svg>
      );
    case "ejected":
      // Open square with an x (pulled out of rotation).
      return (
        <svg viewBox="0 0 10 10" width={s} height={s} aria-hidden="true" className="pill-glyph">
          <rect x="1.4" y="1.4" width="7.2" height="7.2" fill="none" stroke="currentColor" strokeWidth="1.2" />
          <path d="M3.2 3.2 L6.8 6.8 M6.8 3.2 L3.2 6.8" stroke="currentColor" strokeWidth="1.1" />
        </svg>
      );
    case "probing":
      // Ring (hollow circle).
      return (
        <svg viewBox="0 0 10 10" width={s} height={s} aria-hidden="true" className="pill-glyph">
          <circle cx="5" cy="5" r="3.2" fill="none" stroke="currentColor" strokeWidth="1.3" />
        </svg>
      );
  }
}

export function SignalPill({
  state,
  className,
  id,
}: {
  state: PillState;
  className?: string;
  /** optional SVG-adjacent id, e.g. pill-alchemy (motion target). */
  id?: string;
}) {
  return (
    <span id={id} className={cn("pill", CLASS[state], className)} data-state={state}>
      <SignalGlyph state={state} />
      <span>{LABEL[state]}</span>
    </span>
  );
}

/**
 * The inline signal legend: HEALTHY / DEGRADED / EJECTED / PROBING with glyph +
 * label, orienting the reader before the consoles. Reused on the light page
 * header and echoed (recolored) on the dark instrument panels via `.dark`.
 */
export function SignalLegend({ className, compact = false }: { className?: string; compact?: boolean }) {
  const states: PillState[] = ["healthy", "degraded", "ejected", "probing"];
  return (
    <ul
      className={cn(
        "flex flex-wrap items-center",
        compact ? "gap-x-3 gap-y-1.5" : "gap-x-4 gap-y-2",
        className
      )}
      aria-label="Signal legend"
    >
      {states.map((state) => (
        <li key={state}>
          <SignalPill state={state} />
        </li>
      ))}
    </ul>
  );
}
