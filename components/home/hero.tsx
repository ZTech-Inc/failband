// components/home/hero.tsx
//
// The hero: the thesis, opened on the failure made concrete (a stamped 429
// indicator), not a bare slogan. The in-voice headline is the LCP element, so
// it is first in the DOM, server-rendered, and full-opacity from the first
// frame (motion-plan section 2: the page-load settle only nudges it up by
// --settle-y, it is never held behind a fade). Paired with the reused signature
// failover-band schematic as a light teaser and a real, copyable install strip.
//
// PAGE-LOAD ORCHESTRATION MARKUP (Phase 4.5 attaches the GSAP relay-settle here):
//   data-home-load        the orchestration scope (useGSAP binds to this ref)
//   data-motion="hero-headline"   step 1: eyebrow + display headline + subhead settle up
//   data-motion="hero-cta"        step 2: the two CTAs fade + settle in
//   data-home-schematic           step 3: the schematic strokes draw + settle
//                                 (the FailoverBand itself carries
//                                  data-motion="failover-reveal" / "relay-switch")
//   (step 4, the status-band pill stamp, lives in components/home/status-band.tsx)
// All steps are transform/opacity only and reduced-motion hard-cuts to the final
// state; this build lays the markup and the resting (final) visual.

import * as React from "react";
import Link from "next/link";
import { ArrowRightIcon, BookOpenIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  FailoverBand,
  type BandNode,
} from "@/components/schematics/failover-band";
import { InstallStrip } from "@/components/home/install-strip";
import { SignalPill } from "@/components/playground/signal-pill";

export interface HeroProps {
  /** The compact teaser band: a subset of the canon providers, one non-healthy. */
  nodes: BandNode[];
  activeNodeId: string | null;
  probingNodeId?: string | null;
  npmInstall: string;
  pipInstall: string;
  /** The current count of providers serving healthy, for the stamped sub-line. */
  healthyCount: number;
  totalCount: number;
}

export function Hero({
  nodes,
  activeNodeId,
  probingNodeId,
  npmInstall,
  pipInstall,
  healthyCount,
  totalCount,
}: HeroProps) {
  return (
    <section
      data-home-load
      aria-labelledby="hero-heading"
      className="pt-[clamp(2.25rem,5vw,4rem)] pb-[clamp(2.5rem,6vw,4.5rem)]"
    >
      <div className="grid gap-[clamp(1.75rem,5vw,3.5rem)] lg:grid-cols-12 lg:items-center">
        {/* ---- Left: the thesis (LCP text first in the DOM) ---- */}
        <div className="lg:col-span-6 xl:col-span-7">
          <div data-motion="hero-headline">
            {/* Opens on the concrete failure: a stamped 429 indicator, not a slogan */}
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1.5 font-[var(--font-archivo)] text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-[var(--color-muted)]">
              <SignalPill state="ejected" />
              <span>HTTP 429, 02:06 UTC, one endpoint down</span>
            </p>

            {/* The in-voice headline: the failure-and-fix statement. The LCP element. */}
            <h1
              id="hero-heading"
              className="mt-4 font-[var(--font-archivo)] text-[var(--text-display)] font-bold leading-[1.04] tracking-[-0.01em] text-[var(--color-ink-strong)]"
            >
              Every RPC provider will rate-limit you eventually.{" "}
              <span className="text-[var(--color-brick)]">Route around it.</span>
            </h1>

            <p className="mt-5 max-w-[54ch] text-[var(--text-body-ui)] leading-relaxed text-[var(--color-ink)]">
              One endpoint is a single point of failure. Failband spreads your
              reads across a band of providers and fails over before your users
              notice. It ranks the healthy ones by block height, then latency,
              then cost, and ejects the one throwing 429s.
            </p>
          </div>

          {/* ---- CTAs: the single loudest color moment is the ochre primary ---- */}
          <div
            data-motion="hero-cta"
            className="mt-7 flex flex-wrap items-center gap-3"
          >
            <Button render={<Link href="/contact" />} variant="primary" size="lg">
              Start an engagement
              <ArrowRightIcon className="size-4" aria-hidden="true" />
            </Button>
            <Button render={<Link href="/docs" />} variant="secondary" size="lg">
              <BookOpenIcon className="size-4" aria-hidden="true" />
              Read the docs
            </Button>
          </div>

          {/* ---- The real install line, copyable ---- */}
          <div data-motion="hero-cta" className="mt-6">
            <p className="mb-2 font-[var(--font-archivo)] text-[0.625rem] font-semibold uppercase tracking-[0.1em] text-[var(--color-muted)]">
              Or wrap your providers yourself, MIT-licensed
            </p>
            <InstallStrip npmInstall={npmInstall} pipInstall={pipInstall} />
          </div>
        </div>

        {/* ---- Right: the signature schematic, teased (the reused shared SVG) ---- */}
        <div className="lg:col-span-6 xl:col-span-5">
          <figure
            data-home-schematic
            className="overflow-hidden rounded-[4px] border border-[var(--color-rule)] bg-[var(--color-paper-1)]"
          >
            <figcaption className="flex items-center justify-between gap-3 border-b border-[var(--color-rule)] bg-[var(--color-paper-0)] px-4 py-2.5">
              <span className="font-[var(--font-archivo)] text-[0.625rem] font-semibold uppercase tracking-[0.1em] text-[var(--color-ink)]">
                The failover band
              </span>
              <span className="font-[var(--font-mono)] text-[0.6875rem] text-[var(--color-muted)]">
                {healthyCount}/{totalCount} serving
              </span>
            </figcaption>

            <div className="px-3 py-4 sm:px-4">
              {/* The reused signature schematic. Light variant on Home; it carries
                  the A.6 named ids and data-motion wrappers so Phase 4.5 plays the
                  single auto-once reroute when section 02 enters view. */}
              <FailoverBand
                nodes={nodes}
                activeNodeId={activeNodeId}
                probingNodeId={probingNodeId}
                variant="light"
                ariaLabel="The failover band: provider nodes wired to a central router. Self-hosted is serving the active route; Goldsky Edge is ejected and probing back in."
              />
            </div>

            <p className="border-t border-[var(--color-rule)] bg-[var(--color-paper-0)] px-4 py-2.5 font-[var(--font-mono)] text-[0.6875rem] leading-relaxed text-[var(--color-muted)]">
              One node ejected, the band rerouted to the next healthy provider by
              block height. Drive it in the{" "}
              <Link href="/playground" className="link-underline-draw font-medium">
                Playground
              </Link>
              .
            </p>
          </figure>
        </div>
      </div>
    </section>
  );
}
