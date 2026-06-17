import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRightIcon,
  BookOpenIcon,
  PlayIcon,
  PackageIcon,
} from "lucide-react";

import { getAdapter } from "@/lib/data";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { Button } from "@/components/ui/button";
import { NavBar } from "@/components/ui/nav-bar";
import { Footer } from "@/components/ui/footer";

import {
  FailoverSchematic,
  KeyRotationSchematic,
  GetLogsSchematic,
  CacheSchematic,
  BandGlyph,
  GitHubMark,
} from "@/components/library/schematics";
import { CapabilityBlock } from "@/components/library/capability-block";
import { InstallSection } from "@/components/library/install-section";
import { SdkSection } from "@/components/library/sdk-section";
import { RepoStatsView } from "@/components/library/repo-stats";
import { Reveal } from "@/components/ui/reveal";

export const metadata: Metadata = {
  title: "failband, the open-source RPC resilience library",
  description:
    "MIT-licensed TypeScript and Python that wraps any set of RPC providers behind one resilient client: multi-provider failover with health checks, key rotation, adaptive getLogs chunking with resumable backfills, and response caching.",
};

const GITHUB_URL = "https://github.com/failband-labs/failband";

// Map each capability id to its hand-built schematic + the asymmetry config, so
// the four blocks read as a differentiated set, never an identical card grid.
const FIGURES: Record<
  string,
  { figure: React.ReactNode; reverse: boolean; figureLed: boolean; footnote?: React.ReactNode }
> = {
  failover: {
    figure: <FailoverSchematic />,
    reverse: false,
    figureLed: true,
  },
  "key-rotation": {
    figure: <KeyRotationSchematic />,
    reverse: true,
    figureLed: false,
  },
  "adaptive-getlogs": {
    figure: <GetLogsSchematic />,
    reverse: false,
    figureLed: true,
    footnote: (
      <>
        Halves on <span className="text-[var(--color-signal-red)]">more than 10000 results</span>; resumes from the checkpoint, not genesis.
      </>
    ),
  },
  caching: {
    figure: <CacheSchematic />,
    reverse: true,
    figureLed: false,
    footnote: (
      <>
        eth_getLogs <span className="text-[var(--color-ink-strong)]">75+ CU/call</span> vs eth_chainId 5.
      </>
    ),
  },
};

export default async function LibraryPage() {
  const adapter = getAdapter();
  const [repoStats, capabilities, testimonials, snippets] = await Promise.all([
    adapter.getRepoStats(),
    adapter.listCapabilities(),
    adapter.listTestimonials(),
    adapter.listCodeSnippets(),
  ]);

  const npmInstall =
    snippets.find((s) => s.id === "install-npm")?.code ?? "npm i failband";
  const pipInstall =
    snippets.find((s) => s.id === "install-pip")?.code ?? "pip install failband";

  return (
    <>
      <NavBar activeLabel="Library" />

      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        <Container>
          {/* ============================================================
              HEADER: what failband is (the thesis for the OSS core)
              ============================================================ */}
          <Section ruled={false} className="pt-[clamp(2.5rem,6vw,4.5rem)] pb-[clamp(2rem,5vw,3.5rem)]">
            <div className="grid gap-[clamp(1.5rem,4vw,3rem)] lg:grid-cols-12 lg:items-start">
              <div className="lg:col-span-7">
                <p className="flex items-center gap-2 font-[var(--font-archivo)] text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-[var(--color-muted)]">
                  <BandGlyph className="text-[var(--color-ink)]" />
                  Open-source core, MIT-licensed
                </p>

                <h1 className="mt-4 font-[var(--font-archivo)] text-[var(--text-display)] font-bold leading-[1.04] tracking-[-0.01em] text-[var(--color-ink-strong)]">
                  <span className="font-[var(--font-mono)] font-medium text-[0.82em] text-[var(--color-brick)]">
                    failband
                  </span>{" "}
                  wraps every RPC provider behind one resilient client.
                </h1>

                <p className="mt-5 max-w-[62ch] text-[var(--text-body-ui)] leading-relaxed text-[var(--color-ink)]">
                  MIT-licensed TypeScript and Python that assumes every provider
                  fails. Point it at a set of RPC endpoints and get multi-provider
                  failover with highest-block health checks, key rotation,
                  adaptive{" "}
                  <code className="font-[var(--font-mono)] text-[0.85em] text-[var(--color-ink)]">
                    getLogs
                  </code>{" "}
                  chunking with resumable backfills, and response caching, behind
                  one call you already make.
                </p>

                {/* Onward CTAs: the loudest color moment is the single ochre primary */}
                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <Button render={<Link href="/playground" />} variant="primary" size="lg">
                    <PlayIcon className="size-4" aria-hidden="true" />
                    Open the Playground
                  </Button>
                  <Button render={<Link href="/docs" />} variant="secondary" size="lg">
                    <BookOpenIcon className="size-4" aria-hidden="true" />
                    Read the docs
                  </Button>
                  <Link
                    href={GITHUB_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="link-underline-draw inline-flex items-center gap-1.5 px-1 py-2 text-[0.8125rem] font-medium"
                  >
                    <GitHubMark className="text-[var(--color-ink)]" />
                    View on GitHub
                  </Link>
                </div>
              </div>

              {/* Compact repo-stats line (reads like the top of a real repo) */}
              <div className="lg:col-span-5">
                <div className="rounded-[4px] border border-[var(--color-rule)] bg-[var(--color-paper-1)] px-5 py-5">
                  <p className="mb-3 flex items-center gap-1.5 font-[var(--font-archivo)] text-[0.625rem] font-semibold uppercase tracking-[0.1em] text-[var(--color-muted)]">
                    <PackageIcon className="size-3.5" aria-hidden="true" />
                    failband-labs / failband
                  </p>
                  <RepoStatsView stats={repoStats} variant="line" />
                  <p className="mt-4 border-t border-[var(--color-rule)] pt-3 font-[var(--font-mono)] text-[0.75rem] leading-relaxed text-[var(--color-muted)]">
                    $ npm i failband
                  </p>
                </div>
              </div>
            </div>
          </Section>

          {/* ============================================================
              01 INSTALL IN THREE LINES (primary action, up high)
              ============================================================ */}
          <Section eyebrow="01 / Install">
            <Reveal>
              <InstallSection npmInstall={npmInstall} pipInstall={pipInstall} />
            </Reveal>
          </Section>

          {/* ============================================================
              02 THE FOUR CAPABILITIES (asymmetric blocks, each a schematic)
              ============================================================ */}
          <Section eyebrow="02 / Capabilities">
            <Reveal>
              <div className="max-w-[60ch]">
                <h2 className="font-[var(--font-archivo)] text-[var(--text-headline)] font-semibold leading-tight text-[var(--color-ink-strong)]">
                  Four mechanisms, not four features
                </h2>
                <p className="mt-3 text-[var(--text-body-ui)] leading-relaxed text-[var(--color-muted)]">
                  Each one is a concrete thing the library does when a provider
                  misbehaves. The figures are drawn the way an engineer draws a
                  wiring diagram.
                </p>
              </div>
            </Reveal>

            <div className="mt-[clamp(1.5rem,4vw,2.5rem)] flex flex-col gap-[clamp(1rem,2.5vw,1.75rem)]">
              {capabilities.map((cap, i) => {
                const cfg = FIGURES[cap.id] ?? {
                  figure: null,
                  reverse: false,
                  figureLed: false,
                };
                return (
                  <Reveal key={cap.id} index={i}>
                    <CapabilityBlock
                      index={i + 1}
                      headline={cap.headline}
                      mechanism={cap.mechanism}
                      figure={cfg.figure}
                      reverse={cfg.reverse}
                      figureLed={cfg.figureLed}
                      footnote={cfg.footnote}
                    />
                  </Reveal>
                );
              })}
            </div>
          </Section>

          {/* ============================================================
              03 SUPPORTED SDKs (per-SDK drop-in adapter teaser, tabs)
              ============================================================ */}
          <Section eyebrow="03 / SDKs">
            <Reveal>
              <div className="grid min-w-0 gap-[clamp(1.5rem,4vw,2.5rem)] lg:grid-cols-12">
                <div className="min-w-0 lg:col-span-4">
                  <h2 className="font-[var(--font-archivo)] text-[var(--text-headline)] font-semibold leading-tight text-[var(--color-ink-strong)]">
                    Drops into your SDK
                  </h2>
                  <p className="mt-3 max-w-[34ch] text-[var(--text-body-ui)] leading-relaxed text-[var(--color-muted)]">
                    ethers.js, viem, and web3.py. The band sits behind the client
                    you already use, so your call sites do not change.
                  </p>
                </div>
                <div className="min-w-0 lg:col-span-8">
                  <SdkSection />
                </div>
              </div>
            </Reveal>
          </Section>

          {/* ============================================================
              04 GITHUB-STYLE PROOF (reads like a real repo with traction)
              ============================================================ */}
          <Section eyebrow="04 / Proof">
            <Reveal>
            <div className="grid gap-[clamp(1.5rem,4vw,2.5rem)] lg:grid-cols-12 lg:items-start">
              <div className="lg:col-span-5">
                <h2 className="font-[var(--font-archivo)] text-[var(--text-headline)] font-semibold leading-tight text-[var(--color-ink-strong)]">
                  It is a real repository
                </h2>
                <p className="mt-3 max-w-[40ch] text-[var(--text-body-ui)] leading-relaxed text-[var(--color-ink)]">
                  Stars, a current version, an MIT license, and a release line
                  you can check. The library shipped because we got tired of
                  hand-rolling the same failover twice.
                </p>
                <Link
                  href={GITHUB_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="link-underline-draw mt-4 inline-flex items-center gap-1.5 text-[0.8125rem] font-medium"
                >
                  <GitHubMark className="text-[var(--color-ink)]" />
                  Read the source on GitHub
                </Link>
              </div>

              <div className="flex flex-col gap-5 lg:col-span-7">
                <RepoStatsView stats={repoStats} variant="block" />

                {/* Concrete adoption notes (checkable outcomes, short, scannable) */}
                <div className="grid gap-px overflow-hidden rounded-[4px] border border-[var(--color-rule)] bg-[var(--color-rule)] sm:grid-cols-2">
                  {testimonials.map((t) => (
                    <figure
                      key={t.id}
                      className="flex flex-col bg-[var(--color-paper-0)] px-4 py-4"
                    >
                      <blockquote className="text-[0.8125rem] leading-relaxed text-[var(--color-ink)]">
                        {t.outcome}
                      </blockquote>
                      <figcaption className="mt-3 flex items-baseline gap-2 border-t border-[var(--color-rule)] pt-2.5">
                        <span className="font-[var(--font-mono)] text-[0.75rem] text-[var(--color-ink)]">
                          {t.engineerName}
                        </span>
                        <span className="text-[0.6875rem] leading-snug text-[var(--color-muted)]">
                          {t.roleCompanyType}
                        </span>
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </div>
            </div>
            </Reveal>
          </Section>

          {/* ============================================================
              CLOSING BAND: the two clear entry points restated
              ============================================================ */}
          <Section className="pb-[clamp(3rem,7vw,5.5rem)]">
            <Reveal>
              <div className="rounded-[4px] border border-[var(--color-rule)] bg-[var(--color-paper-1)] px-[clamp(1.5rem,4vw,3rem)] py-[clamp(1.75rem,4vw,2.75rem)]">
                <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                  <div className="max-w-[44ch]">
                    <h2 className="font-[var(--font-archivo)] text-[var(--text-headline)] font-semibold leading-tight text-[var(--color-ink-strong)]">
                      Watch it reroute, then go deeper
                    </h2>
                    <p className="mt-3 text-[var(--text-body-ui)] leading-relaxed text-[var(--color-muted)]">
                      The Playground runs the failover and the backfill walker live
                      and deterministic. The docs take you from install to a
                      self-hosted node.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <Button render={<Link href="/playground" />} variant="primary" size="lg">
                      Open the Playground
                      <ArrowRightIcon className="size-4" aria-hidden="true" />
                    </Button>
                    <Button render={<Link href="/docs" />} variant="secondary" size="lg">
                      Read the docs
                    </Button>
                  </div>
                </div>
                <p className="mt-6 border-t border-[var(--color-rule)] pt-4 text-[0.8125rem] text-[var(--color-muted)]">
                  Would rather pay once to have it fitted into your backend?{" "}
                  <Link href="/contact" className="link-underline-draw font-medium">
                    Start an engagement
                  </Link>
                  .
                </p>
              </div>
            </Reveal>
          </Section>
        </Container>
      </main>

      <Footer />
    </>
  );
}
