"use client";

// components/home/home-motion.tsx
//
// The Home motion orchestrator (motion-plan sections 1 + 2). A thin "use client"
// GSAP wrapper around the ALREADY server-rendered Home content (passed as
// children, so the hero stays SSR and the LCP headline paints on the first frame
// without waiting on this component). It owns two GSAP items:
//
//   1. PAGE-LOAD relay-settle (a single composed timeline, on mount):
//        step 1  hero headline + subhead settle UP from --settle-y (opacity is
//                left ALONE on the headline so the LCP text is never faded)
//        step 2  the two CTA clusters fade + settle in
//        step 3  the failover-band schematic strokes draw + settle
//        step 4  the live status-band pills stamp in left-to-right
//      Steps overlap by --stagger-relay so the whole thing reads as one settle
//      and completes within --dur-load-total (600ms).
//
//   2. The auto-once TEASER reroute: a trigger-only ScrollTrigger (once:true, NO
//      scrub, NO pin, per the brand's anti-scroll-jack stance) that plays ONE
//      reduced relay throw on the hero schematic's #edge-router-active plus a
//      single pill stamp when section 02 (the status band) first enters view.
//
// Both are gated on gsap.matchMedia(no-preference): reduced-motion users get the
// final, server-rendered Home instantly, with nothing animating. Scoped via
// useGSAP for automatic gsap.context() cleanup on unmount; ScrollTrigger is
// registered once at module scope.

import * as React from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

import { NO_PREFERENCE, durSec, ease, staggerSec, pxToken } from "@/lib/motion";
import { buildRelayThrow, buildPillFlip } from "@/lib/playground/failover-motion";

// Register the plugin once, at module scope (motion-plan GSAP hygiene).
gsap.registerPlugin(ScrollTrigger, useGSAP);

export function HomeMotion({ children }: { children: React.ReactNode }) {
  const rootRef = React.useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;

      const mm = gsap.matchMedia();

      mm.add(NO_PREFERENCE, () => {
        // ---- 1. The page-load relay-settle -------------------------------
        const headline = root.querySelector('[data-motion="hero-headline"]');
        const ctas = root.querySelectorAll('[data-motion="hero-cta"]');
        const schematic = root.querySelector("[data-home-schematic]");
        const statusBand = root.querySelector("[data-home-statusband]");
        const pillRows = statusBand
          ? statusBand.querySelectorAll('[data-motion="status-pill-stamp"]')
          : [];

        const step = durSec("--dur-load-step");
        const stagger = staggerSec();

        const tl = gsap.timeline({
          defaults: { ease: ease("--ease-relay") },
        });

        // Step 1: headline + subhead settle UP only (opacity untouched: LCP-safe).
        if (headline) {
          tl.from(headline, { y: pxToken("--settle-y"), duration: step }, 0);
        }
        // Step 2: the CTA + install clusters fade + settle in.
        if (ctas.length > 0) {
          tl.from(ctas, { opacity: 0, y: 10, duration: step, stagger }, stagger);
        }
        // Step 3: the schematic stamps onto the page (opacity + a hair of settle).
        if (schematic) {
          tl.from(schematic, { opacity: 0, y: 12, duration: step }, stagger * 2);
        }
        // Step 4: the per-provider status rows stamp in left-to-right.
        if (pillRows.length > 0) {
          tl.from(
            pillRows,
            { opacity: 0, y: 8, duration: durSec("--dur-flip"), stagger },
            stagger * 3
          );
        }

        // ---- 2. The auto-once teaser reroute -----------------------------
        // A trigger-only ScrollTrigger: when the status band first scrolls into
        // view, play ONE reduced relay throw on the hero schematic (the gesture
        // that sends the reader to /playground to drive the full simulator).
        const heroSchematic = schematic; // the hero figure carries the shared ids
        const teaserTarget = statusBand ?? heroSchematic;
        if (heroSchematic && teaserTarget) {
          ScrollTrigger.create({
            trigger: teaserTarget as Element,
            start: "top 80%",
            once: true,
            onEnter: () => {
              const teaser = gsap.timeline();
              teaser.add(buildRelayThrow(heroSchematic).play(0), 0);
              // A single pill stamp punctuates the reroute. The Home teaser band
              // shows Goldsky Edge ejected, so stamp that pill if it is present.
              const ejectedPill = heroSchematic.querySelector('[data-state="ejected"]');
              if (ejectedPill?.id) {
                teaser.add(buildPillFlip(heroSchematic, ejectedPill.id).play(0), 0.08);
              }
            },
          });
        }

        // Recompute trigger positions once fonts/layout settle after mount.
        ScrollTrigger.refresh();
      });

      return () => mm.revert();
    },
    { scope: rootRef }
  );

  return <div ref={rootRef}>{children}</div>;
}
