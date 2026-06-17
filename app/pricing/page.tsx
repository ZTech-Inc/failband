import type { Metadata } from "next";
import Link from "next/link";
import { NavBar } from "@/components/ui/nav-bar";
import { Footer } from "@/components/ui/footer";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { getAdapter } from "@/lib/data";
import { TierCards } from "@/components/pricing/tier-cards";
import { GatewayStatement } from "@/components/pricing/gateway-statement";
import { ComparisonTable } from "@/components/pricing/comparison-table";
import { SpendCalculator } from "@/components/pricing/spend-calculator";
import { Reveal } from "@/components/ui/reveal";

export const metadata: Metadata = {
  title: "Pricing - Failband Services and Gateway",
  description:
    "Three scoped consulting tiers (Hardening $1,500 to $3,500; Self-Hosted Node and Cost Audit $2,500 to $5,000; Reliability on Call $500 to $1,500/mo), the Gateway at a flat $5 per million requests, an honest provider cost-comparison table, and a spend calculator with the real crossover.",
};

export default async function PricingPage() {
  const adapter = getAdapter();
  const [tiers, costRows] = await Promise.all([
    adapter.listPricingTiers(),
    adapter.listProviderCosts(),
  ]);

  return (
    <>
      <NavBar activeLabel="Pricing" />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        {/* ---------------- Intro band (breathing) ---------------- */}
        <Container track="wide">
          <Section ruled={false} eyebrow="Pricing">
            <div className="max-w-[46rem]">
              <h1 className="font-archivo text-[var(--text-display)] font-bold leading-[1.04] tracking-[-0.01em] text-[var(--color-ink-strong)]">
                The price is on this page. So is the math.
              </h1>
              <p className="mt-5 font-archivo text-[var(--text-body-ui)] leading-relaxed text-[var(--color-ink)]">
                Three scoped services, the Gateway at a flat rate, and an honest
                comparison so you can see when self-hosting or a flat endpoint beats
                your current bill. No decoy tier, no &ldquo;contact us&rdquo; wall, no
                countdown.
              </p>
              <p className="mt-6 inline-block border-t border-[var(--color-rule)] pt-3 font-archivo text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-[var(--color-muted)]">
                Provider figures current as of June 2025; dRPC flat-rate confirmed June 2, 2025. Providers change
                pricing, so check the source before you commit.
              </p>
            </div>
          </Section>
        </Container>

        {/* ---------------- Three tier cards (breathing) ---------------- */}
        <Container track="wide">
          <Section eyebrow="01 / Scoped services">
            <div className="max-w-[46rem]">
              <h2 className="font-archivo text-[var(--text-headline)] font-semibold leading-tight text-[var(--color-ink-strong)]">
                Three productized engagements
              </h2>
              <p className="mt-3 font-archivo text-[var(--text-body-ui)] leading-relaxed text-[var(--color-muted)]">
                Each one is fixed in scope with a price you can read here. Pick the one
                that matches where your stack hurts.
              </p>
            </div>
            <div className="mt-[clamp(1.5rem,4vw,2.5rem)]">
              <TierCards tiers={tiers} />
            </div>
            {/* longer rationale lives OUTSIDE the cards, as a short ruled note */}
            <p className="mt-6 max-w-[52rem] border-l border-[var(--color-rule)] pl-4 font-archivo text-[0.8125rem] leading-relaxed text-[var(--color-muted)]">
              The ranges are scope ranges, not anchored-high decoys. A one-provider
              dApp firefighting 429s sits at the low end of Hardening; an indexing
              fleet that may have crossed the self-host line sits in the Audit. If you
              are not sure which fits, start a conversation and we will scope it
              honestly before any number is fixed.
            </p>
          </Section>
        </Container>

        {/* ---------------- Gateway statement (breathing, distinct) ---------------- */}
        <Container track="wide">
          <Section eyebrow="02 / Hosted">
            <Reveal>
              <GatewayStatement />
            </Reveal>
          </Section>
        </Container>

        {/* ---------------- Provider cost-comparison table (packed) ---------------- */}
        <Container track="wide">
          <Section eyebrow="03 / Compare the market">
            <div className="max-w-[46rem]">
              <h2 className="font-archivo text-[var(--text-headline)] font-semibold leading-tight text-[var(--color-ink-strong)]">
                What the market actually charges
              </h2>
              <p className="mt-3 font-archivo text-[var(--text-body-ui)] leading-relaxed text-[var(--color-muted)]">
                The published flat and metered rates, the one-time and monthly infra
                costs, side by side. Use it to sanity-check the invoice on your desk.
              </p>
            </div>
            <Reveal className="mt-[clamp(1.5rem,4vw,2.5rem)]">
              <ComparisonTable rows={costRows} />
            </Reveal>
          </Section>
        </Container>

        {/* ---------------- Spend calculator (packed instrument) ---------------- */}
        <Container track="wide">
          <Section eyebrow="04 / Run your numbers">
            <div className="max-w-[46rem]">
              <h2 className="font-archivo text-[var(--text-headline)] font-semibold leading-tight text-[var(--color-ink-strong)]">
                Estimate your spend, and the crossover
              </h2>
              <p className="mt-3 font-archivo text-[var(--text-body-ui)] leading-relaxed text-[var(--color-muted)]">
                Enter your approximate monthly requests and your{" "}
                <code className="font-mono text-[0.8125rem]">getLogs</code> share. The
                tool estimates pay-as-you-go against a flat $5/M endpoint against a
                self-hosted node, shows the honest range, and tells you which one wins
                for your workload, even when the answer is &ldquo;stay where you
                are.&rdquo;
              </p>
            </div>
            <Reveal className="mt-[clamp(1.5rem,4vw,2.5rem)]">
              <SpendCalculator />
            </Reveal>
          </Section>
        </Container>

        {/* ---------------- Closing CTA band (breathing) ---------------- */}
        <Container track="wide">
          <Section eyebrow="05 / Start">
            <Reveal>
            <div className="flex flex-col gap-6 rounded-[4px] border border-[var(--color-rule)] bg-[var(--color-paper-1)] p-[clamp(1.5rem,4vw,2.5rem)] lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-[40rem]">
                <h2 className="font-archivo text-[var(--text-title)] font-semibold leading-snug text-[var(--color-ink-strong)]">
                  No decoy tier, no &ldquo;contact us&rdquo; wall, no countdown.
                </h2>
                <p className="mt-2 font-archivo text-[var(--text-body-ui)] leading-relaxed text-[var(--color-muted)]">
                  When you are ready, we benchmark your real numbers first, then scope
                  the engagement. You arrive qualified; we reply within two business
                  days.
                </p>
              </div>
              <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
                <Link
                  href="/contact"
                  className="btn-press btn-press-primary"
                  data-variant="primary"
                >
                  Start an engagement
                </Link>
                <Link
                  href="/status"
                  className="btn-press btn-press-secondary"
                  data-variant="secondary"
                >
                  See the live status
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
