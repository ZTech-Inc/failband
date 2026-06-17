// lib/playground/walker-motion.ts
//
// The GSAP punctuation vocabulary for the getLogs Backfill Walker schematic
// (the second signature). The reducer re-renders the range bar with the correct
// END STATE on every STEP (the capped chunk, its halved retries, the committed
// coverage, the checkpoint flag); this layer adds the mechanical FEEL on the
// transition edges so each beat reads as a real instrument resuming, never a
// replayed animation (motion-plan section 1):
//   - cap-hit       the offending chunk visibly HALVES   (buildRangeSplit)
//   - checkpointing  the checkpoint flag STAMPS in        (buildCheckpointStamp)
//   - crashed        in-flight chunks DROP                (buildCrashDrop)
//   - resume         the walker frontier re-arms          (handled by the row stamp)
//
// Pure paused-timeline builders; the caller owns the gsap.matchMedia gate so
// reduced-motion never builds them and the re-rendered bar already shows the end
// state. Transform / opacity / stroke-dashoffset only.

import { gsap } from "gsap";
import { durSec, ease } from "@/lib/motion";

function q<T extends Element = SVGGraphicsElement>(scope: ParentNode, id: string): T | null {
  return scope.querySelector<T>(`#${CSS.escape(id)}`);
}

/**
 * The range SPLIT: the capped chunk just rendered with its 1px split rule down
 * the middle. We give the attempts lane a single firm horizontal "scissor"
 * stamp (scaleY a hair from the chunk's own baseline) so the halving reads as a
 * mechanical cut, not a silent re-layout. The newest capped chunk gets the
 * emphasis; the lane as a whole does not move (transform-origin keeps it put).
 */
export function buildRangeSplit(scope: Element, cappedChunkId: number | null): gsap.core.Timeline {
  const tl = gsap.timeline({ paused: true });
  const chunk = cappedChunkId !== null ? q(scope, `chunk-${cappedChunkId}`) : null;
  if (chunk) {
    tl.fromTo(
      chunk,
      { transformOrigin: "center center", scaleY: 0.7, opacity: 0.5 },
      { scaleY: 1, opacity: 1, duration: durSec("--dur-flip-slow"), ease: ease("--ease-relay") },
      0
    );
  }
  return tl;
}

/**
 * The checkpoint STAMP: the marker flag presses onto the last committed block
 * like a stamp hitting paper (opacity up, a hair of downward travel that hard-
 * stops). Origin is the flag's own top so it reads as pressed down, not floated.
 */
export function buildCheckpointStamp(scope: Element): gsap.core.Timeline {
  const tl = gsap.timeline({ paused: true });
  const marker = q(scope, "checkpoint-marker");
  if (marker) {
    tl.fromTo(
      marker,
      { opacity: 0, transformOrigin: "left top", scaleY: 0.86, y: -3 },
      { opacity: 1, scaleY: 1, y: 0, duration: durSec("--dur-flip"), ease: ease("--ease-relay") },
      0
    );
  }
  return tl;
}

/**
 * The CRASH drop: the in-flight (now "dropped") chunks dim down a step, the way
 * an instrument loses a reading. Opacity-only on whatever attempt cells the
 * re-render marked dropped; the marker recolors via the component, not here.
 */
export function buildCrashDrop(scope: Element): gsap.core.Timeline {
  const tl = gsap.timeline({ paused: true });
  const dropped = scope.querySelectorAll<SVGGElement>('[data-outcome="dropped"]');
  if (dropped.length > 0) {
    tl.fromTo(
      dropped,
      { opacity: 0.95 },
      { opacity: 0.5, duration: durSec("--dur-flip"), ease: ease("--ease-relay") },
      0
    );
  }
  return tl;
}

/**
 * A readout NEEDLE-SETTLE on the changed walker figures (logs fetched, percent,
 * checkpoint block, CU). Subliminal overshoot per the client craft note: a few
 * px of translateY with --ease-needle, reading as a counter settling.
 */
export function buildReadoutSettle(targets: Element[]): gsap.core.Timeline {
  const tl = gsap.timeline({ paused: true });
  if (targets.length > 0) {
    tl.fromTo(
      targets,
      { yPercent: -10, opacity: 0.5 },
      { yPercent: 0, opacity: 1, duration: durSec("--dur-settle"), ease: ease("--ease-needle") },
      0
    );
  }
  return tl;
}
