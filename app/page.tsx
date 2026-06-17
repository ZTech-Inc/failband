import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";

import { getAdapter } from "@/lib/data";
import { toNodeId } from "@/lib/playground/failover-machine";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { Button } from "@/components/ui/button";
import { NavBar } from "@/components/ui/nav-bar";
import { Footer } from "@/components/ui/footer";

import { Hero } from "@/components/home/hero";
import { HomeMotion } from "@/components/home/home-motion";
import { RateLimitLog, OverageInvoice } from "@/components/home/failure-artifacts";
import { StatusBand } from "@/components/home/status-band";
import { AdoptionPaths } from "@/components/home/adoption-paths";
import { Proof } from "@/components/home/proof";

import type { BandNode } from "@/components/schematics/failover-band";
import type { PillState } from "@/components/playground/signal-pill";

export const metadata: Metadata = {
  title: "Failband, RPC Resilience Kit",
  description:
    "Every RPC provider will rate-limit you eventually. Route around it. Failband spreads your reads across a band of providers and fails over before your users notice.",
};

// The compact hero-teaser band: a subset of the canon providers (fewer nodes
// than the Playground), with exactly one node non-healthy so the honesty reads.
// nodeIds use the shared toNodeId() so the SVG ids (#node-*, #pill-*,
// #edge-router-active) match the Playground vocabulary the motion layer targets.
const HERO_BAND_IDS = ["self-hosted-hetzner", "alchemy", "drpc", "goldsky-edge"];

export default async function HomePage() {
  const adapter = getAdapter();
  const [providers, band, repoStats, testimonials, snippets] = await Promise.all([
    adapter.listProviders(),
    adapter.getBandHealth().catch(() => null),
    adapter.getRepoStats(),
    adapter.listTestimonials(),
    adapter.listCodeSnippets(),
  ]);

  const npmInstall =
    snippets.find((s) => s.id === "install-npm")?.code ?? "npm i failband";
  const pipInstall =
    snippets.find((s) => s.id === "install-pip")?.code ?? "pip install failband";

  // Build the hero teaser nodes from the real provider snapshot.
  const heroProviders = HERO_BAND_IDS.map((id) =>
    providers.find((p) => p.id === id)
  ).filter((p): p is NonNullable<typeof p> => Boolean(p));

  const heroNodes: BandNode[] = heroProviders.map((p) => ({
    nodeId: toNodeId(p.id),
    name: p.name,
    status: p.status as PillState,
    blockHeight: p.blockHeight,
    p50Ms: p.p50Ms,
  }));

  // The active route: highest-block healthy provider (the canon rule).
  const heroHealthy = heroProviders.filter((p) => p.status === "healthy");
  const heroActive =
    heroHealthy.length > 0
      ? toNodeId(
          heroHealthy.reduce((a, b) => (b.blockHeight > a.blockHeight ? b : a)).id
        )
      : null;
  const heroProbing =
    heroProviders.find((p) => p.status === "ejected" || p.status === "probing")
      ?.id ?? null;

  const healthyCount = providers.filter((p) => p.status === "healthy").length;

  const lastKnownLabel = band
    ? new Date(band.lastUpdated).toISOString().slice(11, 19) + " UTC"
    : undefined;

  return (
    <>
      {/* / is not in the top-nav set, so no active label */}
      <NavBar />

      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        <Container>
          {/* HomeMotion is a thin client GSAP wrapper around the already
              server-rendered content: it runs the page-load relay-settle and the
              auto-once teaser reroute. The hero stays SSR so the LCP headline
              paints immediately; this wrapper only enhances. */}
          <HomeMotion>
          {/* ============================================================
              HERO: the thesis, opened on the concrete failure (section 2 of
              the motion-plan page-load orchestration lives inside Hero)
              ============================================================ */}
          <Hero
            nodes={heroNodes}
            activeNodeId={heroActive}
            probingNodeId={heroProbing ? toNodeId(heroProbing) : null}
            npmInstall={npmInstall}
            pipInstall={pipInstall}
            healthyCount={healthyCount}
            totalCount={providers.length}
          />

          {/* ============================================================
              01 THE FAILURE MADE CONCRETE (two data artifacts, not a slogan)
              ============================================================ */}
          <Section eyebrow="01 / The failure, made concrete">
            <div className="max-w-[60ch]">
              <h2 className="font-[var(--font-archivo)] text-[var(--text-headline)] font-semibold leading-tight text-[var(--color-ink-strong)]">
                It is not theoretical. It is a log and an invoice.
              </h2>
              <p className="mt-3 text-[var(--text-body-ui)] leading-relaxed text-[var(--color-muted)]">
                You built something trustless on top of one company&apos;s API
                key, and one night the 429s arrive and the bill follows. Here is
                what both look like.
              </p>
            </div>

            <div className="mt-[clamp(1.5rem,4vw,2.5rem)] grid min-w-0 items-start gap-[clamp(1rem,3vw,1.75rem)] lg:grid-cols-2">
              <RateLimitLog className="min-w-0" />
              <OverageInvoice className="min-w-0" />
            </div>
          </Section>

          {/* ============================================================
              02 THE FIX: the failover band + the live status band
              ============================================================ */}
          <Section eyebrow="02 / The fix: a failover band">
            <div className="grid min-w-0 gap-[clamp(1.5rem,4vw,3rem)] lg:grid-cols-12 lg:items-start">
              <div className="min-w-0 lg:col-span-4">
                <h2 className="font-[var(--font-archivo)] text-[var(--text-headline)] font-semibold leading-tight text-[var(--color-ink-strong)]">
                  Reliability is an architecture, not a provider
                </h2>
                <p className="mt-3 max-w-[40ch] text-[var(--text-body-ui)] leading-relaxed text-[var(--color-ink)]">
                  It does not come from one strong provider. It comes from a band
                  that assumes every provider fails. Rank the healthy ones by
                  block height, then latency, then cost; eject the one throwing
                  429s; probe it back in.
                </p>
                <p className="mt-4 max-w-[40ch] text-[0.8125rem] leading-relaxed text-[var(--color-muted)]">
                  The board below is an honest readout, never 100 percent, never
                  all-green. It is not the simulator; it is the band telling you
                  what it did.
                </p>
              </div>

              <div className="min-w-0 lg:col-span-8">
                <StatusBand
                  band={band}
                  providers={providers}
                  lastKnownLabel={lastKnownLabel}
                />
              </div>
            </div>
          </Section>

          {/* ============================================================
              03 THREE ADOPTION PATHS (differentiated, NOT identical cards)
              ============================================================ */}
          <Section eyebrow="03 / Three ways to adopt it">
            <div className="max-w-[60ch]">
              <h2 className="font-[var(--font-archivo)] text-[var(--text-headline)] font-semibold leading-tight text-[var(--color-ink-strong)]">
                Pick the layer that fits where you are
              </h2>
              <p className="mt-3 text-[var(--text-body-ui)] leading-relaxed text-[var(--color-muted)]">
                Install the library and wire it yourself, point a client at the
                hosted gateway, or have us fit a tested band into your backend.
              </p>
            </div>

            <div className="mt-[clamp(1.5rem,4vw,2.5rem)]">
              <AdoptionPaths
                repoStats={repoStats}
                npmInstall={npmInstall}
                pipInstall={pipInstall}
              />
            </div>
          </Section>

          {/* ============================================================
              04 PROOF: concrete adoption notes + the named demand incident
              ============================================================ */}
          <Section eyebrow="04 / Proof">
            <Proof testimonials={testimonials} />
          </Section>

          {/* ============================================================
              CLOSING CTA BAND: restate the thesis, offer the three routes
              ============================================================ */}
          <Section className="pb-[clamp(3rem,7vw,5.5rem)]">
            <div className="rounded-[4px] border border-[var(--color-rule)] bg-[var(--color-paper-1)] px-[clamp(1.5rem,4vw,3rem)] py-[clamp(1.75rem,4vw,2.75rem)]">
              <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                <div className="max-w-[46ch]">
                  <h2 className="font-[var(--font-archivo)] text-[var(--text-headline)] font-semibold leading-tight text-[var(--color-ink-strong)]">
                    Stop depending on one endpoint
                  </h2>
                  <p className="mt-3 text-[var(--text-body-ui)] leading-relaxed text-[var(--color-muted)]">
                    Spread your reads across a band and fail over before your
                    users notice. Start free with the library, or have us harden
                    your backend.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <Button render={<Link href="/contact" />} variant="primary" size="lg">
                    Start an engagement
                    <ArrowRightIcon className="size-4" aria-hidden="true" />
                  </Button>
                  <Button render={<Link href="/library" />} variant="secondary" size="lg">
                    Install the library
                  </Button>
                </div>
              </div>

              {/* the same three routes, restated as a ruled row */}
              <div className="mt-6 grid gap-px overflow-hidden rounded-[4px] border border-[var(--color-rule)] bg-[var(--color-rule)] sm:grid-cols-3">
                {[
                  { label: "Open-source library", href: "/library", note: "MIT, TS and Python" },
                  { label: "Hosted Gateway", href: "/gateway", note: "$5 per million requests" },
                  { label: "Hardening service", href: "/pricing", note: "$1,500 to $3,500" },
                ].map((route) => (
                  <Link
                    key={route.href}
                    href={route.href}
                    className="group flex items-center justify-between gap-2 bg-[var(--color-paper-0)] px-4 py-3 transition-colors duration-[120ms] hover:bg-[var(--color-paper-1)] focus-visible:outline-2 focus-visible:outline-[var(--color-brick)] focus-visible:-outline-offset-2"
                  >
                    <span>
                      <span className="block font-[var(--font-archivo)] text-[0.8125rem] font-medium text-[var(--color-ink)]">
                        {route.label}
                      </span>
                      <span className="block font-[var(--font-mono)] text-[0.6875rem] text-[var(--color-muted)]">
                        {route.note}
                      </span>
                    </span>
                    <ArrowRightIcon
                      className="size-4 shrink-0 text-[var(--color-muted)] transition-transform duration-[120ms] group-hover:translate-x-0.5 group-hover:text-[var(--color-brick)]"
                      aria-hidden="true"
                    />
                  </Link>
                ))}
              </div>
            </div>
          </Section>
          </HomeMotion>
        </Container>
      </main>

      <Footer />
    </>
  );
}
