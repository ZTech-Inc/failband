"use client";

import * as React from "react";

// useCountUp: a one-shot count-up to a target value, for the composite-uptime delight
// (motion-plan 6.1). It always lands exactly on `target` (never an implied 100), and under
// prefers-reduced-motion it shows the real value with no animation.
//
// Deterministic for SSR: the displayed value is `target` on the server and on the very first
// client paint, then a requestAnimationFrame loop counts up after mount. Render stays pure
// (no impure calls, no synchronous setState in the effect body): the animation is driven
// entirely inside rAF callbacks, which are an external scheduling system.

const NEEDLE_EASE = (t: number) => 1 - Math.pow(1 - t, 3); // ease-out cubic, instrument settle

export function useCountUp(
  target: number,
  {
    durationMs = 900,
    from,
    enabled = true,
  }: { durationMs?: number; from?: number; enabled?: boolean } = {},
): number {
  // `progress` is null until the animation starts; while null we render `target` directly so
  // server and first paint agree. Once the rAF loop begins, progress drives the value.
  const [animatedValue, setAnimatedValue] = React.useState<number | null>(null);
  const startValue = from ?? Math.max(0, target - 0.4);

  React.useEffect(() => {
    if (!enabled) return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return; // leave animatedValue null -> render target instantly

    let raf = 0;
    let start = 0;
    const tick = (now: number) => {
      if (start === 0) start = now;
      const t = Math.min(1, (now - start) / durationMs);
      const eased = NEEDLE_EASE(t);
      setAnimatedValue(t >= 1 ? target : startValue + (target - startValue) * eased);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // Run once per target on mount / when enabled flips on.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, enabled]);

  return animatedValue ?? target;
}
