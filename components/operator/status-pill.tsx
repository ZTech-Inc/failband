"use client";

import * as React from "react";
import { m } from "framer-motion";
import { cn } from "@/lib/utils";
import type { ProviderStatus } from "@/lib/data/types";

// StatusPill: the shared operational status indicator.
//
// SHARED OPERATOR PRIMITIVE. Owned by the Status surface, reused by the Gateway
// dark dashboard preview and any surface that shows provider/band health. Keep it
// clean, prop-driven, and theme-agnostic.
//
// Design canon (DESIGN.md Status Pills + .portfolio-factory/imagery-plan.md A.4):
//   - A 2px-radius stamped rectangle, NOT a lozenge: reads as an equipment-panel label.
//   - Paper-1 (light) / dark-panel (dark) ground, 1px signal-colored border, signal-colored
//     label in the 11px tracked Archivo label style. Inherits the .pill / .pill-<state>
//     classes from globals.css, so the light/dark signal variants resolve automatically
//     and the No-Glow rule holds (a pill never glows; it is a stamped rectangle).
//   - NEVER color alone: every state carries a distinct glyph PLUS a stamped text label,
//     so it is unambiguous in grayscale and for deuteranopia / protanopia. The glyph set is
//     fixed: healthy = filled dot, degraded = hollow warning triangle, ejected = x-in-square,
//     probing = ring (hollow circle).
//
// The pill is display-only: it has no hover/press behavior (.pill documents this). A state
// flip is a micro-state owned by the surface's motion layer, not a hover.

export interface StatusPillProps {
  /** The operational state. Drives glyph, label, and signal color. */
  status: ProviderStatus;
  /**
   * Override the stamped label text. Defaults to the canonical uppercase word
   * for the state (HEALTHY / DEGRADED / EJECTED / PROBING).
   */
  label?: string;
  /** Hide the text label, leaving glyph only. Off by default (color-alone is banned). */
  hideLabel?: boolean;
  /** Visual size. `sm` is the dense-table size; `md` the legend/header size. */
  size?: "sm" | "md";
  className?: string;
}

const STATUS_LABEL: Record<ProviderStatus, string> = {
  healthy: "HEALTHY",
  degraded: "DEGRADED",
  ejected: "EJECTED",
  probing: "PROBING",
};

const STATUS_CLASS: Record<ProviderStatus, string> = {
  healthy: "pill-healthy",
  degraded: "pill-degraded",
  ejected: "pill-ejected",
  probing: "pill-probing",
};

/**
 * StatusGlyph: the redundant non-color cue. A 10x10 SVG drawn in `currentColor`
 * (which the .pill-<state> class sets to the signal color). Each state has a
 * distinct shape so it survives grayscale and color-blindness.
 */
export function StatusGlyph({
  status,
  className,
}: {
  status: ProviderStatus;
  className?: string;
}) {
  const common = {
    viewBox: "0 0 12 12",
    className: cn("pill-glyph", className),
    "aria-hidden": true as const,
    focusable: false as const,
  };
  switch (status) {
    case "healthy":
      // Filled dot.
      return (
        <svg {...common}>
          <circle cx="6" cy="6" r="4" fill="currentColor" />
        </svg>
      );
    case "degraded":
      // Hollow warning triangle.
      return (
        <svg {...common}>
          <path
            d="M6 1.5 L11 10.2 L1 10.2 Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="miter"
          />
          <rect x="5.4" y="4.6" width="1.2" height="2.6" fill="currentColor" />
          <rect x="5.4" y="8" width="1.2" height="1.2" fill="currentColor" />
        </svg>
      );
    case "ejected":
      // X inside an open square (circuit breaker, pulled out of rotation).
      return (
        <svg {...common}>
          <rect
            x="1.4"
            y="1.4"
            width="9.2"
            height="9.2"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.3"
          />
          <path
            d="M3.7 3.7 L8.3 8.3 M8.3 3.7 L3.7 8.3"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinecap="butt"
          />
        </svg>
      );
    case "probing":
      // Ring (hollow circle): health-checking back in.
      return (
        <svg {...common}>
          <circle
            cx="6"
            cy="6"
            r="3.7"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        </svg>
      );
  }
}

export function StatusPill({
  status,
  label,
  hideLabel = false,
  size = "sm",
  className,
}: StatusPillProps) {
  const text = label ?? STATUS_LABEL[status];
  // Subliminal stamp on first paint: opacity 0 to 1 + a tiny y-settle (2px).
  // Instrument-like, not decorative; 120ms ease-relay so it reads as a label
  // being stamped onto the panel, never a floating animation. Reduced-motion:
  // Framer's MotionConfig reducedMotion="user" collapses this to instant.
  return (
    <m.span
      className={cn(
        "pill",
        STATUS_CLASS[status],
        size === "md" ? "text-[0.6875rem]" : "text-[0.625rem]",
        className,
      )}
      role="status"
      aria-label={text.charAt(0) + text.slice(1).toLowerCase()}
      initial={{ opacity: 0, y: 2 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.12,
        ease: [0.2, 0, 0, 1], // --ease-relay: firm stamp
      }}
    >
      <StatusGlyph status={status} />
      {!hideLabel && <span aria-hidden="true">{text}</span>}
    </m.span>
  );
}

/**
 * SignalLegend: the glyph + label key, so a board can document its own grammar the
 * way a real ops console keys its colors. Shared across Status, Gateway preview,
 * and Playground.
 */
export function SignalLegend({
  className,
  states = ["healthy", "degraded", "ejected", "probing"],
}: {
  className?: string;
  states?: ProviderStatus[];
}) {
  return (
    <div
      className={cn("flex flex-wrap items-center gap-x-4 gap-y-2", className)}
      aria-label="Signal legend"
    >
      <span className="font-archivo text-[0.625rem] font-semibold uppercase tracking-[0.1em] text-dk-muted">
        Legend
      </span>
      {states.map((s) => (
        <StatusPill key={s} status={s} size="sm" />
      ))}
    </div>
  );
}
