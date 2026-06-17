import type { Metadata } from "next";
import Link from "next/link";

import { getAdapter } from "@/lib/data";
import type { Founder, PricingTier } from "@/lib/data/types";
import { NavBar } from "@/components/ui/nav-bar";
import { Footer } from "@/components/ui/footer";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";

import { OriginTimeline, BandGlyph } from "@/components/about/schematics";
import { CrewBoard } from "@/components/about/crew-board";
import {
  CrewBoardEmpty,
  CrewBoardError,
} from "@/components/about/crew-board-states";
import { OssVsPaid } from "@/components/about/oss-vs-paid";
import { Reveal } from "@/components/ui/reveal";

export const metadata: Metadata = {
  title: "About - Failband Labs",
  description:
    "Failband Labs: a four-person infrastructure studio registered in Tallinn, founders distributed across Lisbon, Bristol, and Toronto. The on-call origin story, the four founders, the operating principle, and an honest open-source-vs-paid line.",
};

export default async function AboutPage() {
  const adapter = getAdapter();

  // The founder roster and the OSS-vs-paid tiers come through the adapter. A
  // mostly-narrative surface still has real content states: if the data throws, the
  // static narrative stays usable and the roster shows an in-voice diagnostic.
  let founders: Founder[] = [];
  let tiers: PricingTier[] = [];
  let dataError = false;
  try {
    [founders, tiers] = await Promise.all([
      adapter.listFounders(),
      adapter.listPricingTiers(),
    ]);
  } catch {
    dataError = true;
  }

  return (
    <>
      <NavBar activeLabel="About" />

      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        {/* ============================================================
            STUDIO HEADER (the who). Structural and breathing; not a
            hero-metric template, not a slogan with a gradient.
            ============================================================ */}
        <Container track="wide">
          <Section ruled={false} className="pt-[clamp(2.5rem,6vw,4.5rem)] pb-[clamp(2rem,5vw,3rem)]">
            <Reveal>
            <div className="grid gap-[clamp(1.5rem,4vw,3rem)] lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-8">
                <p className="flex items-center gap-2 font-[var(--font-archivo)] text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-[var(--color-muted)]">
                  <BandGlyph className="text-[var(--color-ink)]" />
                  The Studio / Failband Labs
                </p>
                <h1 className="mt-4 max-w-[18ch] font-[var(--font-archivo)] text-[var(--text-display)] font-bold leading-[1.04] tracking-[-0.01em] text-[var(--color-ink-strong)]">
                  A four-person studio that assumes every provider fails.
                </h1>
                <p className="mt-5 max-w-[64ch] font-[var(--font-archivo)] text-[var(--text-body-ui)] leading-relaxed text-[var(--color-ink)]">
                  Failband Labs is an infrastructure studio registered in Tallinn,
                  building and operating reliability tooling for EVM and Solana
                  backends. Four engineers, distributed across Lisbon, Bristol, and
                  Toronto. The name is the engineering one: a{" "}
                  <span className="font-[var(--font-mono)] text-[0.9em] text-[var(--color-ink-strong)]">
                    failover band
                  </span>{" "}
                  is the set of redundant providers a request can fall back across,
                  named for the thing it does, not a chain and not a coin.
                </p>
              </div>

              {/* A small stamped studio fact-block (dossier-style, ruled, not a metric card) */}
              <div className="lg:col-span-4">
                <dl className="grid grid-cols-1 gap-x-6 gap-y-4 border-t border-[var(--color-rule)] pt-4 sm:grid-cols-2 lg:grid-cols-1 lg:gap-y-3">
                  <div>
                    <dt className="font-[var(--font-archivo)] text-[0.625rem] font-semibold uppercase tracking-[0.1em] text-[var(--color-muted)]">
                      Registered
                    </dt>
                    <dd className="mt-0.5 font-[var(--font-mono)] text-[0.8125rem] text-[var(--color-ink)]">
                      Tallinn, Estonia
                    </dd>
                  </div>
                  <div>
                    <dt className="font-[var(--font-archivo)] text-[0.625rem] font-semibold uppercase tracking-[0.1em] text-[var(--color-muted)]">
                      Founders
                    </dt>
                    <dd className="mt-0.5 font-[var(--font-mono)] text-[0.8125rem] text-[var(--color-ink)]">
                      Lisbon / Bristol / Toronto
                    </dd>
                  </div>
                  <div>
                    <dt className="font-[var(--font-archivo)] text-[0.625rem] font-semibold uppercase tracking-[0.1em] text-[var(--color-muted)]">
                      Builds
                    </dt>
                    <dd className="mt-0.5 font-[var(--font-mono)] text-[0.8125rem] text-[var(--color-ink)]">
                      EVM + Solana resilience
                    </dd>
                  </div>
                  <div>
                    <dt className="font-[var(--font-archivo)] text-[0.625rem] font-semibold uppercase tracking-[0.1em] text-[var(--color-muted)]">
                      License
                    </dt>
                    <dd className="mt-0.5 font-[var(--font-mono)] text-[0.8125rem] text-[var(--color-ink)]">
                      Library is MIT
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
            </Reveal>
          </Section>
        </Container>

        {/* ============================================================
            01 / THE ON-CALL ORIGIN STORY (the why). A genuine long-form
            reading block in Source Serif 4 on a measured column, written
            like a calm blameless post-mortem. NOT stuffed into cards.
            ============================================================ */}
        <Container track="wide">
          <Section eyebrow="01 / Why this exists">
            <Reveal>
            <div className="grid gap-[clamp(1.75rem,5vw,3.5rem)] lg:grid-cols-12">
              {/* The reading column (serif, ~68ch measure) */}
              <div className="lg:col-span-7">
                <h2 className="max-w-[24ch] font-[var(--font-archivo)] text-[var(--text-headline)] font-semibold leading-tight text-[var(--color-ink-strong)]">
                  It started as the same 3 a.m. page, twice.
                </h2>

                <div className="prose-serif mt-5 max-w-[68ch] space-y-4 font-serif text-[var(--text-body)] leading-[1.65] text-[var(--color-ink)]">
                  <p>
                    Three of the four of us were the on-call backend engineers at a
                    mid-size NFT marketplace and, later, a DeFi analytics shop. Both
                    jobs came with the same recurring page in the middle of the night.
                    A single RPC provider would start rate-limiting with{" "}
                    <code className="font-[var(--font-mono)] text-[0.85em] text-[var(--color-signal-red)]">
                      429
                    </code>
                    , the indexer would fall behind, the trading endpoints would go
                    dark, and the overage invoice would land a week later.
                  </p>
                  <p>
                    So we hand-rolled the fix. The same multi-provider failover, the
                    same{" "}
                    <code className="font-[var(--font-mono)] text-[0.85em] text-[var(--color-ink-strong)]">
                      eth_getLogs
                    </code>{" "}
                    chunker, and the same key-rotation middleware, written twice, at two
                    companies, by people who had each carried the pager and did not want
                    to carry it again. It was never a product. It was the thing you
                    build at 3 a.m. so the next 3 a.m. is quieter.
                  </p>
                  <p>
                    Then{" "}
                    <span className="font-[var(--font-mono)] text-[0.85em] text-[var(--color-ink-strong)]">
                      Blast
                    </span>{" "}
                    shut its API down. Bware Labs wound the endpoint down in late
                    October 2025, weeks before the Alchemy acquisition, and a
                    community-wide scramble of teams who had hard-coded a single
                    endpoint found out the hard way what a single point of failure
                    costs. We had watched that exact failure mode from the inside more
                    than once. So the four of us open-sourced the library we kept
                    rebuilding, and productized the consulting we kept getting asked
                    for.
                  </p>
                  <p>
                    That is the whole origin. No vision deck, no market thesis dressed
                    up as a mission. A recurring incident, engineered away, then written
                    down so the next on-call engineer does not have to re-derive the
                    same failover at 3 a.m. again.
                  </p>
                </div>

                <p className="mt-6">
                  <Link
                    href="/blog/blast-api-shutdown-postmortem"
                    className="link-underline-draw inline-flex font-[var(--font-archivo)] text-[0.8125rem] font-medium"
                  >
                    Read the Blast shutdown post-mortem
                  </Link>
                </p>
              </div>

              {/* The dated artifact: a stamped marginal timeline anchoring the story */}
              <aside className="lg:col-span-5 lg:pt-2">
                <figure className="rounded-[4px] border border-[var(--color-rule)] bg-[var(--color-paper-1)] p-[clamp(1rem,3vw,1.5rem)]">
                  <OriginTimeline />
                  <figcaption className="mt-3 border-t border-[var(--color-rule)] pt-3 font-[var(--font-archivo)] text-[0.75rem] leading-relaxed text-[var(--color-muted)]">
                    The recurring page, the failover hand-rolled twice, the Blast
                    shutdown that ended the patience for single-endpoint fragility, and
                    the open-source release. A blameless timeline, not a launch
                    announcement.
                  </figcaption>
                </figure>
              </aside>
            </div>
            </Reveal>
          </Section>
        </Container>

        {/* ============================================================
            02 / THE OPERATING PRINCIPLE (the thesis). Given room as a
            stamped, ruled principle block. NOT a glowing gradient
            pull-quote (gradient text is banned).
            ============================================================ */}
        <Container track="wide">
          <Section eyebrow="02 / The operating principle">
            <Reveal>
            <div className="grid gap-[clamp(1.5rem,4vw,3rem)] lg:grid-cols-12 lg:items-start">
              <div className="lg:col-span-8">
                {/* The stamped principle block: a ruled Paper 1 panel, large Archivo,
                    a stamped attribution. No gradient, no side-stripe, no glow. */}
                <blockquote className="relative rounded-[4px] border border-[var(--color-rule)] bg-[var(--color-paper-1)] p-[clamp(1.5rem,4vw,2.5rem)]">
                  <p className="font-[var(--font-archivo)] text-[0.625rem] font-semibold uppercase tracking-[0.12em] text-[var(--color-muted)]">
                    The line the brand stands on
                  </p>
                  <p className="mt-4 max-w-[26ch] font-[var(--font-archivo)] text-[clamp(1.5rem,1rem+2.6vw,2.5rem)] font-bold leading-[1.1] tracking-[-0.01em] text-[var(--color-ink-strong)]">
                    Reliability in a decentralized system does not come from one strong
                    provider. It comes from a diversified architecture that assumes
                    every provider will fail.
                  </p>
                  <footer className="mt-5 border-t border-[var(--color-rule)] pt-4 font-[var(--font-archivo)] text-[0.75rem] uppercase tracking-[0.08em] text-[var(--color-muted)]">
                    Borrowed from operations and redundancy engineering, learned on the
                    pager
                  </footer>
                </blockquote>
              </div>

              {/* The plain exposition tying the principle to the canon routing rule */}
              <div className="lg:col-span-4 lg:pt-2">
                <p className="font-[var(--font-archivo)] text-[var(--text-body-ui)] leading-relaxed text-[var(--color-ink)]">
                  This is not a slogan. It is the discipline the whole product is built
                  on, and it is why the router behaves the way it does.
                </p>
                <p className="mt-3 font-[var(--font-archivo)] text-[0.875rem] leading-relaxed text-[var(--color-muted)]">
                  The router ranks healthy providers by{" "}
                  <span className="text-[var(--color-ink)]">highest block height</span>,
                  then{" "}
                  <span className="text-[var(--color-ink)]">lowest latency</span>, then{" "}
                  <span className="text-[var(--color-ink)]">lowest cost per request</span>
                  . It ejects a provider on{" "}
                  <code className="font-[var(--font-mono)] text-[0.85em] text-[var(--color-signal-red)]">
                    429
                  </code>
                  , timeout, or falling behind through a circuit breaker, then probes it
                  back in. Every provider is assumed to fail, so no single one can take
                  you down.
                </p>
                <p className="mt-4">
                  <Link
                    href="/playground"
                    className="link-underline-draw inline-flex font-[var(--font-archivo)] text-[0.8125rem] font-medium"
                  >
                    Watch the band reroute
                  </Link>
                </p>
              </div>
            </div>
            </Reveal>
          </Section>
        </Container>

        {/* ============================================================
            03 / THE FOUR FOUNDERS (the who-specifically). A stamped 2x2
            crew board, NOT a headshot carousel. Monogram tiles, no photos.
            ============================================================ */}
        <Container track="wide">
          <Section eyebrow="03 / The crew">
            <Reveal>
              <div className="max-w-[52rem]">
                <h2 className="font-[var(--font-archivo)] text-[var(--text-headline)] font-semibold leading-tight text-[var(--color-ink-strong)]">
                  The four who carried the pager
                </h2>
                <p className="mt-3 max-w-[60ch] font-[var(--font-archivo)] text-[var(--text-body-ui)] leading-relaxed text-[var(--color-muted)]">
                  A crew roster, not a meet-the-team carousel. Each owns a piece of the
                  band and brings a named on-call past to it. The monograms are stamped
                  nameplates in the studio idiom, not stock photography.
                </p>
              </div>
            </Reveal>

            <div className="mt-[clamp(1.5rem,4vw,2.5rem)]">
              {dataError ? (
                <CrewBoardError />
              ) : founders.length === 0 ? (
                <CrewBoardEmpty />
              ) : (
                <CrewBoard founders={founders} />
              )}
            </div>
          </Section>
        </Container>

        {/* ============================================================
            04 / OPEN-SOURCE VS PAID (the honest line). Plainspoken ruled
            rows, NOT a glowing 3-tier SaaS ladder.
            ============================================================ */}
        <Container track="wide">
          <Section eyebrow="04 / What is free, what is paid">
            <Reveal>
              <div className="max-w-[52rem]">
                <h2 className="font-[var(--font-archivo)] text-[var(--text-headline)] font-semibold leading-tight text-[var(--color-ink-strong)]">
                  The line between free and paid, drawn plainly
                </h2>
                <p className="mt-3 max-w-[62ch] font-[var(--font-archivo)] text-[var(--text-body-ui)] leading-relaxed text-[var(--color-muted)]">
                  The library is genuinely free and genuinely MIT. The paid layers are
                  clearly scoped and clearly justified. No &ldquo;contact us&rdquo; hiding
                  a number, no gated core.
                </p>
              </div>
            </Reveal>

            <Reveal className="mt-[clamp(1.5rem,4vw,2.5rem)]">
              {dataError ? (
                <CrewBoardError />
              ) : (
                <OssVsPaid tiers={tiers} />
              )}
            </Reveal>
          </Section>
        </Container>

        {/* ============================================================
            CLOSING CTA BAND. A final ruled band restating the principle
            and offering the honest next steps.
            ============================================================ */}
        <Container track="wide">
          <Section eyebrow="Next">
            <Reveal>
            <div className="flex flex-col gap-6 rounded-[4px] border border-[var(--color-rule)] bg-[var(--color-paper-1)] p-[clamp(1.5rem,4vw,2.5rem)] lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-[44ch]">
                <h2 className="font-[var(--font-archivo)] text-[var(--text-title)] font-semibold leading-snug text-[var(--color-ink-strong)]">
                  Assume every provider fails. Then build for it.
                </h2>
                <p className="mt-2 max-w-[58ch] font-[var(--font-archivo)] text-[var(--text-body-ui)] leading-relaxed text-[var(--color-muted)]">
                  Adopt the free library, read the docs, or start an engagement with the
                  engineers who have actually carried this pager.
                </p>
              </div>
              <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
                <Link
                  href="/library"
                  className="btn-press btn-press-primary"
                  data-variant="primary"
                >
                  Adopt the library
                </Link>
                <Link
                  href="/contact"
                  className="btn-press btn-press-secondary"
                  data-variant="secondary"
                >
                  Start an engagement
                </Link>
              </div>
            </div>
            </Reveal>
          </Section>
        </Container>
      </main>

      <Footer />
    </>
  );
}
