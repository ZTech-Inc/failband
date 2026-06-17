import * as React from "react";

// components/contact/glyphs.tsx
//
// The tiny inline signal/affordance glyphs the intake needs, owned locally by
// the contact surface (file ownership: components/contact/* only; the pricing
// SignalGlyph is a page-local copy, not a shared primitive, so contact carries
// its own). Stroke is currentColor so each glyph inherits its container's color,
// which keeps every state legible in grayscale (shape + label, never color
// alone, per the a11y commitment).

interface GlyphProps {
  className?: string;
  size?: number;
}

const base = (size: number) =>
  ({
    viewBox: "0 0 12 12",
    width: size,
    height: size,
    "aria-hidden": true as const,
    focusable: false as const,
    fill: "none" as const,
    stroke: "currentColor",
    strokeWidth: 1.6,
    strokeLinecap: "butt" as const,
    strokeLinejoin: "miter" as const,
  }) as const;

/** The check mark: selected affordance on radio-cards/chips, and the RECEIVED stamp. */
export function CheckGlyph({ className, size = 10 }: GlyphProps) {
  return (
    <svg {...base(size)} className={className}>
      <path d="M2 6.25 L4.75 9 L10 3" />
    </svg>
  );
}

/** A filled square: the "selected" marker for multi-select chips (vs. the radio dot). */
export function FilledSquareGlyph({ className, size = 10 }: GlyphProps) {
  return (
    <svg {...base(size)} className={className}>
      <rect x="2.25" y="2.25" width="7.5" height="7.5" rx="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** A filled dot: the "selected" marker for single-select radio-cards. */
export function FilledDotGlyph({ className, size = 10 }: GlyphProps) {
  return (
    <svg {...base(size)} className={className}>
      <circle cx="6" cy="6" r="3.25" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** A ring (hollow circle): the Info-Slate "probing / working" submitting marker. */
export function RingGlyph({ className, size = 10 }: GlyphProps) {
  return (
    <svg {...base(size)} className={className}>
      <circle cx="6" cy="6" r="3.5" />
    </svg>
  );
}

/** An open x: the EJECTED-style stamp for the network-error state. */
export function CrossGlyph({ className, size = 10 }: GlyphProps) {
  return (
    <svg {...base(size)} className={className}>
      <path d="M2.5 2.5 L9.5 9.5 M9.5 2.5 L2.5 9.5" />
    </svg>
  );
}
