"use client";

import * as React from "react";

// useNeedleValue: animates a number from its previous value to a new one whenever
// `value` changes (motion-plan 5.5, needle-settle). Used by the composite uptime
// figures and per-provider cells on time-window toggle, and by the ambient liveness
// tick (5.7).
//
// Mechanism: a requestAnimationFrame loop with ease-out-cubic (--ease-needle
// approximated in JS). On prefers-reduced-motion the target value is snapped
// immediately, so the readout always shows the correct figure with no tween.
//
// The hook is SSR-safe: it initialises to `value` on the server, so server and
// first client paint agree. The animation starts after mount when `value` changes.

const NEEDLE_EASE = (t: number) => 1 - Math.pow(1 - t, 3); // ease-out cubic

export function useNeedleValue(
  value: number,
  { durationMs = 520 }: { durationMs?: number } = {},
): number {
  const [displayed, setDisplayed] = React.useState(value);
  // Track "previous committed" to start tweening from.
  const fromRef = React.useRef(value);
  const rafRef = React.useRef(0);

  React.useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      fromRef.current = value;
      const rafId = requestAnimationFrame(() => setDisplayed(value));
      return () => cancelAnimationFrame(rafId);
    }

    const from = fromRef.current;
    if (from === value) return; // nothing changed

    cancelAnimationFrame(rafRef.current);
    let start = 0;

    const tick = (now: number) => {
      if (start === 0) start = now;
      const t = Math.min(1, (now - start) / durationMs);
      const eased = NEEDLE_EASE(t);
      const current = t >= 1 ? value : from + (value - from) * eased;
      setDisplayed(current);
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        fromRef.current = value;
      }
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [value, durationMs]);

  return displayed;
}
