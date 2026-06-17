import type { Metadata } from "next";
import Link from "next/link";
import { getAdapter } from "@/lib/data";
import { NavBar } from "@/components/ui/nav-bar";
import { Footer } from "@/components/ui/footer";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { Button } from "@/components/ui/button";
import { EndpointUrl } from "@/components/gateway/endpoint-url";
import { ValueProps } from "@/components/gateway/value-props";
import { GatewayDashboardPreview } from "@/components/gateway/dashboard-preview";
import { GatewaySignUpPanel } from "@/components/gateway/signup-panel";
import { Reveal } from "@/components/ui/reveal";
import { ENDPOINT_URL } from "@/components/gateway/format";

export const metadata: Metadata = {
  title: "Failband Gateway - The managed band behind one URL",
  description:
    "Point your client at one Failband URL and get the whole failover band: failover, health checks, key rotation, caching, and adaptive getLogs, managed for you. Flat $5 per million requests, with a representative dashboard preview and the live status console open to check before you sign up.",
};

export default async function GatewayPage() {
  // The dashboard-preview snapshot, served through the adapter (CLAUDE.md), so the
  // preview's loading/empty/error states have a real seam. The mock always resolves
  // an internally-consistent snapshot (spend = volume * $5/1M; the band shows the
  // failover working). If producing it throws, app/gateway/error.tsx renders the
  // dark PreviewError fallback so the page degrades honestly.
  const metrics = await getAdapter().getGatewayMetrics();

  return (
    <>
      <NavBar activeLabel="Gateway" />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        <Container track="wide">
          {/* ============================================================
              Section: intro / pitch band (breathing)
              ============================================================ */}
          <Section ruled={false} eyebrow="Gateway / Hosted">
            <div className="grid grid-cols-1 gap-[clamp(1.5rem,4vw,3rem)] lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-start">
              <div className="flex flex-col gap-[var(--space-1)]">
                <h1 className="max-w-[18ch] font-archivo text-[var(--text-display)] font-bold leading-[1.04] tracking-[-0.01em] text-[var(--color-ink-strong)]">
                  The whole band, behind one URL. We run it.
                </h1>
                <p className="max-w-[58ch] font-archivo text-[var(--text-body-ui)] leading-relaxed text-[var(--color-ink)]">
                  Failband Gateway is the managed multi-provider endpoint: failover,
                  health checks, key rotation, caching, and adaptive{" "}
                  <code className="font-mono text-[0.9em] text-[var(--color-ink-strong)]">
                    getLogs
                  </code>{" "}
                  behind a single URL, so you stop operating the band yourself.
                </p>

                <div className="mt-[var(--space-1)] flex flex-wrap items-center gap-3">
                  <Button render={<a href="#create-endpoint" />} variant="primary" size="lg">
                    Create an endpoint
                  </Button>
                  <Button render={<Link href="/status" />} variant="secondary" size="lg">
                    See the live status
                  </Button>
                </div>
              </div>

              {/* The concrete artifact: the endpoint URL, shown not told */}
              <div className="flex flex-col gap-3 rounded-[4px] border border-[var(--color-rule)] bg-[var(--color-paper-1)] p-[clamp(1.25rem,3vw,1.75rem)]">
                <p className="font-archivo text-[0.625rem] font-semibold uppercase tracking-[0.1em] leading-none text-[var(--color-muted)]">
                  Your endpoint
                </p>
                <EndpointUrl url={ENDPOINT_URL} />
                <p className="max-w-[46ch] font-archivo text-[0.8125rem] leading-snug text-[var(--color-muted)]">
                  One URL replaces the band you would otherwise wire and operate
                  yourself. Point ethers.js, viem, or web3.py at it and the failover,
                  rotation, and chunking are already inside.
                </p>
              </div>
            </div>
          </Section>

          {/* ============================================================
              Section 01: what it removes from your plate
              ============================================================ */}
          <Section eyebrow="01 / What it removes from your plate">
            <Reveal>
              <div className="mb-[var(--space-2)] max-w-[60ch]">
                <h2 className="font-archivo text-[var(--text-headline)] font-semibold leading-tight text-[var(--color-ink-strong)]">
                  The operational burden the Gateway lifts.
                </h2>
                <p className="mt-3 font-archivo text-[var(--text-body-ui)] leading-relaxed text-[var(--color-ink)]">
                  Everything the OSS library does, run for you. These are the four
                  things you stop owning the moment you point your client at one URL.
                </p>
              </div>
            </Reveal>
            {/* ValueProps has its own staggered whileInView internally */}
            <ValueProps />
          </Section>

          {/* ============================================================
              Section 02: the embedded dark dashboard preview (the signature)
              ============================================================ */}
          <Section eyebrow="02 / The dashboard you get">
            <Reveal>
              <div className="mb-[var(--space-2)] max-w-[60ch]">
                <h2 className="font-archivo text-[var(--text-headline)] font-semibold leading-tight text-[var(--color-ink-strong)]">
                  A real instrument, not a screenshot.
                </h2>
                <p className="mt-3 font-archivo text-[var(--text-body-ui)] leading-relaxed text-[var(--color-ink)]">
                  This is the dashboard an endpoint comes with, shown as a
                  representative snapshot in the same operator language as the live
                  status console. It is a fixed snapshot, not a live feed: the band
                  that ticks for real is one click away on the status console.
                </p>
              </div>
            </Reveal>

            {/* The preview rises as one block then does its own value-settle internally */}
            <Reveal delay={0.06}>
              <GatewayDashboardPreview metrics={metrics} />
            </Reveal>
          </Section>

          {/* ============================================================
              Section 03: pricing statement (flat, with the honest contrast)
              ============================================================ */}
          <Section eyebrow="03 / Pricing">
            <Reveal>
              <PricingStatement />
            </Reveal>
          </Section>

          {/* ============================================================
              Section 04: the sign-up path (the conversion centerpiece)
              ============================================================ */}
          <Section eyebrow="04 / Create an endpoint">
            <div
              id="create-endpoint"
              className="scroll-mt-24"
            >
              <Reveal>
                <div className="mb-[var(--space-2)] max-w-[60ch]">
                  <h2 className="font-archivo text-[var(--text-headline)] font-semibold leading-tight text-[var(--color-ink-strong)]">
                    Point one URL at the band.
                  </h2>
                  <p className="mt-3 font-archivo text-[var(--text-body-ui)] leading-relaxed text-[var(--color-ink)]">
                    Give us the address to send your endpoint and first key to. No
                    credit card to start, and the status console is open for anyone to
                    check the band before they commit.
                  </p>
                </div>

                <GatewaySignUpPanel />
              </Reveal>
            </div>
          </Section>

          {/* ============================================================
              Section: closing band (breathing)
              ============================================================ */}
          <Section as="div" eyebrow="Failband Gateway">
            <Reveal>
              <div className="flex flex-col gap-[var(--space-1)]">
                <p className="max-w-[56ch] font-archivo text-[var(--text-title)] font-semibold leading-snug text-[var(--color-ink-strong)]">
                  The band, managed, at a flat{" "}
                  <span className="font-mono text-[0.95em]">$5</span> per{" "}
                  <span className="font-mono text-[0.95em]">1M requests</span>, with the
                  status console open for anyone to check before they sign up.
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <Button render={<a href="#create-endpoint" />} variant="primary" size="lg">
                    Create an endpoint
                  </Button>
                  <Button render={<Link href="/status" />} variant="secondary" size="lg">
                    See the live status
                  </Button>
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

// ---------------------------------------------------------------------------
// Pricing statement: the flat $5/M with the honest flat-vs-metered contrast.
// One wide ruled block, NOT a SaaS pricing-ladder tier (briefs/gateway.md 5.4, 8).
// The flat-vs-metered framing is kept identical to /pricing's gateway statement.
// ---------------------------------------------------------------------------
function PricingStatement() {
  return (
    <div className="rounded-[4px] border border-[var(--color-rule)] bg-[var(--color-paper-1)] p-[clamp(1.5rem,4vw,2.5rem)]">
      <div className="grid grid-cols-1 gap-[clamp(1.5rem,4vw,2.5rem)] lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-start">
        {/* The number, flat */}
        <div className="flex flex-col gap-3">
          <p className="font-archivo text-[0.625rem] font-semibold uppercase tracking-[0.1em] leading-none text-[var(--color-muted)]">
            One flat rate
          </p>
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="font-mono text-[clamp(2rem,1.4rem+2.2vw,3rem)] leading-none tracking-[-0.01em] text-[var(--color-ink-strong)]">
              $5
            </span>
            <span className="font-mono text-[1.125rem] leading-none text-[var(--color-ink)]">
              / 1M requests
            </span>
            <span className="font-archivo text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-[var(--color-muted)]">
              flat
            </span>
          </div>
          <p className="max-w-[42ch] font-archivo text-[var(--text-body-ui)] leading-relaxed text-[var(--color-ink)]">
            That is the whole band: failover, health checks, key rotation, caching,
            and adaptive{" "}
            <code className="font-mono text-[0.9em]">getLogs</code>, behind one URL.
          </p>
        </div>

        {/* The honest contrast vs pay-as-you-go CU billing */}
        <div className="flex flex-col gap-4 lg:border-l lg:border-[var(--color-rule)] lg:pl-[clamp(1.5rem,4vw,2.5rem)]">
          <p className="font-archivo text-[0.625rem] font-semibold uppercase tracking-[0.1em] leading-none text-[var(--color-muted)]">
            Why flat beats metered CU
          </p>
          <p className="max-w-[60ch] font-archivo text-[var(--text-body-ui)] leading-relaxed text-[var(--color-ink)]">
            Flat means{" "}
            <code className="font-mono text-[0.9em]">eth_getLogs</code> costs the same
            as a cheap read. On metered compute-unit billing,{" "}
            <code className="font-mono text-[0.9em]">eth_getLogs</code> bills{" "}
            <span className="font-mono">75</span>-plus CU against{" "}
            <span className="font-mono">5</span> for{" "}
            <code className="font-mono text-[0.9em]">eth_chainId</code>, so a{" "}
            <code className="font-mono text-[0.9em]">getLogs</code>-heavy workload is
            where a flat rate stops the bill from spiking.
          </p>

          {/* A tiny stamped contrast row, mono, honest */}
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 border-t border-[var(--color-rule)] pt-3 font-mono text-[0.8125rem]">
            <dt className="text-[var(--color-muted)]">eth_getLogs</dt>
            <dd className="text-[var(--color-ink-strong)]">
              ~75 CU metered, or flat on the Gateway
            </dd>
            <dt className="text-[var(--color-muted)]">eth_chainId</dt>
            <dd className="text-[var(--color-ink-strong)]">
              ~5 CU metered, or flat on the Gateway
            </dd>
          </dl>

          <div>
            <Link
              href="/pricing"
              className="link-underline-draw font-archivo text-[0.8125rem] font-semibold"
            >
              See the full comparison and run the numbers
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
