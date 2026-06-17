"use client";

// components/motion-provider.tsx
//
// The single shared Framer Motion provider for the whole app (motion-plan
// Phase 4.5, shared infra). It wraps the tree in one LazyMotion so every
// everyday-motion surface can use the lightweight `m.*` components (m.div,
// m.span, AnimatePresence, whileInView, layout) WITHOUT each page re-importing
// the full `motion.*` bundle. This is the bundle-size guard the motion plan
// asks for: load the animation feature set once, here, and share it.
//
// Why `domAnimation` and not `domMax`: the everyday layer this app needs is
// hover/press, whileInView reveals, micro-state crossfades, AnimatePresence
// panel swaps, the FLIP/layout reflow on the blog filter and pricing calculator,
// and the number/needle settles. `domAnimation` covers all of that (animations,
// variants, exit, gestures, and layout) at a smaller cost than `domMax` (which
// only adds drag + advanced layout projection we do not use). The signature and
// scroll-driven work is GSAP, not Framer, so it does not need these features.
//
// `strict` makes Framer throw if any descendant uses the heavy `motion.*`
// component instead of `m.*`, so the bundle guarantee cannot silently regress
// when later runners add motion.
//
// Reduced motion: Framer's own reducer (driven by `useReducedMotion` /
// prefers-reduced-motion) flows through every `m.*` descendant automatically, so
// the everyday-motion runners get reduced-motion handling for free under this
// provider. The GSAP signatures gate themselves with gsap.matchMedia separately.

import * as React from "react";
import { LazyMotion, domAnimation, MotionConfig } from "framer-motion";

export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      {/* reducedMotion="user" defers to the OS setting so every m.* descendant
          honors prefers-reduced-motion without per-component wiring. */}
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}
