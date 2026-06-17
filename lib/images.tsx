"use client";

// lib/images.tsx
//
// Failband's imagery is NOT a raster slot manifest. By deliberate Client
// decision (BRIEF.md Visual vision + Anti-references; .portfolio-factory/
// client-decisions.md sections 9 and 10), this brand is schematic SVG diagrams
// plus monospace data treatments, with NO photography and NO 3D. Image
// generation is also unavailable this run, which is fine: the brand never
// wanted rasters. Every figure the site shows (the failover-band topology, the
// status sparklines, the getLogs range bar, the docs and blog inline diagrams,
// the four About founder monogram tiles, the data artifacts) is a hand-built
// inline SVG/CSS schematic a craft runner draws.
//
// So WHAT-GOES-WHERE lives in `.portfolio-factory/imagery-plan.md` (the
// schematic system: the shared visual grammar plus the per-slot catalog),
// NOT in this manifest. Craft runners look at the plan for every figure; they
// do not look here for a src to drop into next/image.
//
// This manifest is therefore intentionally EMPTY of rasters. It is kept valid
// and type-checking for two reasons:
//   1. The `getImage` / `ThemedImage` resolver below stays the single place a
//      component would resolve a themed raster, so nothing hardcodes an image
//      URL. If a genuine raster is ever added (for example real founder
//      portraits replacing the About monogram tiles, which can slot in here
//      without a redesign), it goes in `images` and resolves per theme.
//   2. A raster added here MUST be a valid resolvable URL on an allowed host.
//      next.config.ts allows images.unsplash.com and images.pexels.com, so a
//      stock fallback (if one is ever truly unavoidable) must be of the form
//      https://images.unsplash.com/photo-<id>?auto=format&fit=crop&w=<w>&q=80.
//      None exist today, by design.
//
// public/generated/ stays empty (just .gitkeep): nothing is generated.

import Image from "next/image";

// Single-source image entry (a raster that reads the same on any surface).
export type StaticEntry = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

// Per-theme image entry (a raster that needs a light and a dark form because
// it sits on a surface that goes dark). Resolved per theme by getImage.
export type ThemedEntry = {
  light: string;
  dark: string;
  alt: string;
  width: number;
  height: number;
};

export type ImageEntry = StaticEntry | ThemedEntry;

// The raster manifest. Intentionally empty: Failband's imagery is inline
// schematic SVG built by craft runners per `.portfolio-factory/imagery-plan.md`,
// not raster slots. Do not add decorative entries here; add a raster only if a
// genuine resolvable image (for example a real founder portrait, on an allowed
// host per next.config.ts) is ever required, in which case it resolves per
// theme through getImage / ThemedImage below.
//
// Shape reference for a future entry:
//   "about.portrait.priya": { src: "https://images.unsplash.com/photo-...?auto=format&fit=crop&w=800&q=80", alt: "...", width: 800, height: 800 }
//   "status.brand":         { light: "https://images.unsplash.com/photo-...", dark: "https://images.unsplash.com/photo-...", alt: "...", width: 120, height: 32 }
export const images: Record<string, ImageEntry> = {};

export type ImageSlot = string;

/**
 * getImage(slot, theme) resolves a slot to a concrete StaticEntry for the
 * given theme. A slot with a light/dark ThemedEntry returns the matching src;
 * a single-source StaticEntry returns as-is. An unknown slot (the normal case
 * here, since the manifest is empty by design) returns an empty-src entry so a
 * caller can no-op rather than crash. Inline schematics do not use this
 * resolver: they are SVG drawn per the imagery plan, not raster slots.
 */
export function getImage(slot: ImageSlot, theme: "light" | "dark"): StaticEntry {
  const entry = images[slot];
  if (!entry) {
    return { src: "", alt: slot, width: 0, height: 0 };
  }
  if ("light" in entry) {
    return {
      src: theme === "dark" ? entry.dark : entry.light,
      alt: entry.alt,
      width: entry.width,
      height: entry.height,
    };
  }
  return entry;
}

/**
 * ThemedImage renders a slot-based next/image that resolves the current theme.
 * Usage: <ThemedImage slot="about.portrait.priya" theme="light" sizes="..." />
 * Returns null when the slot has no resolvable src (the normal case here: the
 * manifest is empty because Failband's figures are inline schematic SVG, see
 * the file header and `.portfolio-factory/imagery-plan.md`).
 */
export function ThemedImage({
  slot,
  theme,
  sizes,
  priority,
  className,
}: {
  slot: ImageSlot;
  theme: "light" | "dark";
  sizes?: string;
  priority?: boolean;
  className?: string;
}) {
  const resolved = getImage(slot, theme);
  if (!resolved.src) return null;
  return (
    <Image
      src={resolved.src}
      alt={resolved.alt}
      width={resolved.width}
      height={resolved.height}
      sizes={sizes}
      priority={priority}
      className={className}
    />
  );
}
