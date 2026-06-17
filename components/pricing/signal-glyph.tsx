import * as React from "react";

// components/pricing/signal-glyph.tsx
//
// The fixed signal-glyph set from the design system (imagery-plan A.4):
//   healthy  = filled dot      degraded = half/hollow warning triangle
//   ejected  = open square / x  probing  = ring (hollow circle)
//   check    = the CHEAPEST verdict mark (semantic signal-green)
//
// Every status on this page carries a glyph PLUS a stamped text label so it
// never relies on color alone (WCAG: the set is distinguishable in grayscale by
// shape). These are tiny inline SVGs sized to the .pill-glyph box (10x10).
//
// Pricing owns this local copy: the page only needs the calculator's CHEAPEST
// stamp (check) and the empty/partial info state (ring). It does not consume the
// not-yet-built shared operator primitives. Stroke is currentColor so each glyph
// inherits its pill's signal color.

export type GlyphKind = "healthy" | "degraded" | "ejected" | "probing" | "check";

interface SignalGlyphProps {
  kind: GlyphKind;
  className?: string;
}

export function SignalGlyph({ kind, className }: SignalGlyphProps) {
  const common = {
    viewBox: "0 0 12 12",
    className: className ?? "pill-glyph",
    "aria-hidden": true as const,
    fill: "none" as const,
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "butt" as const,
    strokeLinejoin: "miter" as const,
  };

  switch (kind) {
    case "healthy":
      // filled dot
      return (
        <svg {...common}>
          <circle cx="6" cy="6" r="3.25" fill="currentColor" stroke="none" />
        </svg>
      );
    case "degraded":
      // hollow warning triangle
      return (
        <svg {...common}>
          <path d="M6 1.75 L10.5 9.75 L1.5 9.75 Z" />
        </svg>
      );
    case "ejected":
      // open x
      return (
        <svg {...common}>
          <path d="M2.5 2.5 L9.5 9.5 M9.5 2.5 L2.5 9.5" />
        </svg>
      );
    case "probing":
      // ring (hollow circle)
      return (
        <svg {...common}>
          <circle cx="6" cy="6" r="3.5" />
        </svg>
      );
    case "check":
      // the CHEAPEST verdict mark
      return (
        <svg {...common}>
          <path d="M2 6.25 L4.75 9 L10 3" />
        </svg>
      );
  }
}
