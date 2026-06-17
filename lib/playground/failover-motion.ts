// lib/playground/failover-motion.ts
//
// The shared GSAP relay-switch vocabulary for the failover-band schematic. Both
// surfaces that drive the same SVG id set use these builders so the Playground
// simulator (full, hand-driven) and the Home teaser (one auto-once reroute) feel
// like the SAME instrument (motion-plan section 1: "the Home schematic uses the
// same ids ... so the Home teaser timeline and the Playground timeline share one
// target vocabulary").
//
// These are PURE timeline builders: given a scope element and the named targets,
// they return a paused gsap.timeline punctuating ONE mechanical event. The caller
// owns when to play them (on a state-machine transition edge) and owns the
// gsap.matchMedia gate, so reduced-motion never builds them at all and the
// re-rendered SVG already shows the same end state.
//
// Everything animates transform / opacity / stroke-dashoffset ONLY (motion-plan
// performance budget). No layout, no filter, no glow.

import { gsap } from "gsap";
import { durSec, ease } from "@/lib/motion";

/** Resolve a single element by id WITHIN a scope (so ids never collide across
 *  two schematics on one page, e.g. the Home hero + a future inline figure). */
function q<T extends Element = SVGGraphicsElement>(scope: ParentNode, id: string): T | null {
  return scope.querySelector<T>(`#${CSS.escape(id)}`);
}

/**
 * Beat 2 of the signature: the relay THROW. The freshly-rendered active edge
 * (`#edge-router-active`, already pointing at the new healthy provider after the
 * React re-render) draws in like a relay contact closing: stroke-dashoffset from
 * fully-hidden to drawn with the hard-stop relay curve, while the router core
 * registers a single firm settle (a hair of scale, no bounce). This is the
 * "measured snap" the client sign-off asks to keep legible.
 */
export function buildRelayThrow(scope: Element): gsap.core.Timeline {
  const tl = gsap.timeline({ paused: true });
  const edge = q<SVGPathElement>(scope, "edge-router-active");
  const router = q(scope, "router-core");

  if (edge) {
    const len = edge.getTotalLength ? edge.getTotalLength() : 0;
    if (len > 0) {
      // Draw the new route from the node end toward the router (relay closing).
      tl.fromTo(
        edge,
        { strokeDasharray: len, strokeDashoffset: len, opacity: 0.4 },
        {
          strokeDashoffset: 0,
          opacity: 1,
          duration: durSec("--dur-flip-slow"),
          ease: ease("--ease-relay"),
          // Clear the inline dash props after so nothing lingers on the resting path.
          onComplete: () => gsap.set(edge, { clearProps: "strokeDasharray,strokeDashoffset" }),
        },
        0
      );
    } else {
      tl.fromTo(edge, { opacity: 0.4 }, { opacity: 1, duration: durSec("--dur-flip"), ease: ease("--ease-relay") }, 0);
    }
  }

  if (router) {
    // The firm settle: scale a hair up then hard-stop back. Transform-origin is
    // the router's own center so it does not drift. One move, no overshoot.
    tl.fromTo(
      router,
      { transformOrigin: "center center", scale: 0.985 },
      { scale: 1, duration: durSec("--dur-flip"), ease: ease("--ease-relay") },
      0
    );
  }

  return tl;
}

/**
 * Beat 1 / beat 3 of the signature: a pill STATE FLIP emphasis. When a node's
 * pill changes state (healthy to ejected, ejected to probing, probing back to
 * healthy) the re-render already swapped the glyph + label + color; this gives
 * that swap a single firm stamp so it reads as a discrete mechanical event, not
 * a silent attribute change. Opacity-only "stamp" (down a touch, hard back up),
 * never a color tween (color carries meaning and is already correct).
 */
export function buildPillFlip(scope: Element, pillId: string): gsap.core.Timeline {
  const tl = gsap.timeline({ paused: true });
  const pill = q(scope, pillId);
  if (pill) {
    tl.fromTo(
      pill,
      { opacity: 0.35, transformOrigin: "left center", scale: 0.96 },
      { opacity: 1, scale: 1, duration: durSec("--dur-flip-fast"), ease: ease("--ease-relay") },
      0
    );
  }
  return tl;
}

/**
 * The probe-back-in cue (the third legible beat): the dashed health-check return
 * path (`#healthcheck-loop`) wipes in toward the recovering provider. Drawn, not
 * faded, so it reads as a circuit being re-established. The dash pattern is part
 * of the resting style, so we only animate stroke-dashoffset + opacity here.
 */
export function buildHealthcheckProbe(scope: Element): gsap.core.Timeline {
  const tl = gsap.timeline({ paused: true });
  const loop = q<SVGPathElement>(scope, "healthcheck-loop");
  if (loop) {
    const len = loop.getTotalLength ? loop.getTotalLength() : 0;
    if (len > 0) {
      // Preserve the semantic dash array; offset the *visible* draw via a second
      // pass is overkill, so we wipe opacity + a short dashoffset travel.
      tl.fromTo(
        loop,
        { opacity: 0, strokeDashoffset: len * 0.5 },
        {
          opacity: 1,
          strokeDashoffset: 0,
          duration: durSec("--dur-flip-slow"),
          ease: ease("--ease-relay"),
          onComplete: () => gsap.set(loop, { clearProps: "strokeDashoffset" }),
        },
        0
      );
    } else {
      tl.fromTo(loop, { opacity: 0 }, { opacity: 1, duration: durSec("--dur-flip"), ease: ease("--ease-relay") }, 0);
    }
  }
  return tl;
}

/**
 * A readout NEEDLE-SETTLE: the operator-surface value that just changed gets a
 * single tiny instrument settle. Per the client craft note, the overshoot is
 * held genuinely subliminal on operator surfaces; --ease-needle already caps it
 * to a hair, and we keep the travel to a few px of translateY so it reads as a
 * gauge settling, never a bounce.
 */
export function buildNeedleSettle(targets: Element | Element[]): gsap.core.Timeline {
  const tl = gsap.timeline({ paused: true });
  const arr = Array.isArray(targets) ? targets : [targets];
  if (arr.length > 0) {
    tl.fromTo(
      arr,
      { yPercent: -8, opacity: 0.55 },
      { yPercent: 0, opacity: 1, duration: durSec("--dur-settle"), ease: ease("--ease-needle") },
      0
    );
  }
  return tl;
}
