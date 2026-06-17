import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRightIcon } from "lucide-react";
import { getAdapter } from "@/lib/data";
import { NavBar } from "@/components/ui/nav-bar";
import { Footer } from "@/components/ui/footer";
import { Container } from "@/components/ui/container";
import { SignalLegend } from "@/components/playground/signal-pill";
import { DemoSection } from "@/components/playground/demo-section";
import { LazyMount } from "@/components/playground/lazy-mount";
import { FailoverSimulator } from "@/components/playground/failover-simulator";
import { BackfillWalker } from "@/components/playground/backfill-walker";

export const metadata: Metadata = {
  title: "Playground - Drive the failover band yourself - Failband",
  description:
    "Two deterministic, in-browser demos. Assemble a failover band, inject a 429 storm or a stalled provider, and watch the router eject and reroute. Run an adaptive getLogs backfill that hits the 10,000-result cap, halves, checkpoints, and resumes from a crash.",
};

export default async function PlaygroundPage() {
  // Real seed data through the adapter (consume-only). The Failover Simulator
  // assembles its band from these providers.
  const providers = await getAdapter().listProviders();

  return (
    <>
      <NavBar />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        <Container track="wide">
          {/* ---- Page header (light) ---- */}
          <header className="py-[clamp(2.5rem,6vw,4.5rem)]">
            <p className="font-[var(--font-archivo)] text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-[var(--color-muted)]">
              Playground / Live demos
            </p>
            <h1 className="mt-[var(--space-1)] max-w-[20ch] font-[var(--font-archivo)] text-[var(--text-display)] font-bold leading-[1.04] tracking-[-0.01em] text-[var(--color-ink-strong)]">
              Drive the failover band and the backfill walker yourself.
            </h1>
            <p className="mt-[var(--space-1)] max-w-[64ch] font-[var(--font-archivo)] text-[var(--text-body-ui)] leading-relaxed text-[var(--color-ink)]">
              Two instruments an SRE can drive by hand. Assemble a band of named providers, inject a real fault, and watch the router eject the failure and reroute by the canonical rule. Pick a block range and run an adaptive <code className="font-mono text-[var(--color-ink-strong)]">eth_getLogs</code> backfill that hits the cap, halves, checkpoints, and survives a crash.
            </p>

            {/* The honesty note: a proper short text block, not buried in a card */}
            <div className="mt-[var(--space-2)] max-w-[68ch] border-l border-[var(--color-brick)] pl-[var(--space-1)]">
              <p className="font-serif text-[var(--text-body)] leading-relaxed text-[var(--color-ink)]">
                These are deterministic models over realistic data, running entirely in your browser. Nothing here is a looping animation and nothing is faked: the router ranks by highest block height, then lowest latency, then lowest cost; the walker halves on a real{" "}
                <code className="font-mono text-[0.9em] text-[var(--color-ink-strong)]">more than 10000 results</code> cap. The same logic ships in the{" "}
                <Link href="/library" className="link-underline-draw font-semibold">
                  <code className="font-mono text-[0.9em]">failband</code> library
                </Link>
                .
              </p>
            </div>

            {/* Inline signal legend, orienting the reader before the consoles */}
            <div className="mt-[var(--space-2)] flex flex-col gap-2 border-t border-[var(--color-rule)] pt-[var(--space-1)]">
              <span className="font-[var(--font-archivo)] text-[0.625rem] font-semibold uppercase tracking-[0.1em] text-[var(--color-muted)]">
                Signal legend
              </span>
              <SignalLegend />
            </div>
          </header>

          {/* ---- Demo 01: Failover Simulator ---- */}
          <DemoSection
            number="01"
            title="Failover Simulator"
            intro={
              <>
                Assemble the band, then arm a fault on a provider: a 429 storm, a provider falling behind on block height, or a latency spike. Watch the circuit breaker eject it, the active route move to the next-ranked healthy provider, and the ejected node get probed back in.
              </>
            }
          >
            <LazyMount minHeight={560} label="Failover console loading">
              <FailoverSimulator seedProviders={providers} />
            </LazyMount>
          </DemoSection>

          {/* ---- Demo 02: getLogs Backfill Walker ---- */}
          <DemoSection
            number="02"
            title="getLogs Backfill Walker"
            intro={
              <>
                Pick a block range in the mainnet window and run the backfill. When a chunk models more than 10,000 logs, the walker surfaces the real error, halves the range, and retries down to a size that returns, checkpointing as it goes. Simulate a crash, then resume from the checkpoint instead of from genesis.
              </>
            }
          >
            <LazyMount minHeight={520} label="Backfill console loading">
              <BackfillWalker />
            </LazyMount>
          </DemoSection>

          {/* ---- Closing path-onward (differentiated ruled links, not a card grid) ---- */}
          <section className="border-t border-[var(--color-rule)] py-[clamp(2.5rem,5vw,4rem)]" aria-labelledby="onward-title">
            <h2 id="onward-title" className="font-[var(--font-archivo)] text-[var(--text-title)] font-semibold text-[var(--color-ink-strong)]">
              Where to next
            </h2>
            <ul role="list" className="mt-[var(--space-1)] max-w-[72ch] divide-y divide-[var(--color-rule)] border-y border-[var(--color-rule)]">
              <OnwardLink href="/docs/getlogs" title="Adaptive getLogs guide" note="The chunking, the 10,000-result cap, and resumable checkpointed backfills, in full." />
              <OnwardLink href="/library" title="Install the library" note="The same failover and backfill logic, wired into ethers.js, viem, or web3.py in three lines." />
              <OnwardLink href="/status" title="Watch the real band" note="The public status console: per-provider health, composite uptime, and the live incident timeline." />
            </ul>
          </section>
        </Container>
      </main>
      <Footer />
    </>
  );
}

function OnwardLink({ href, title, note }: { href: string; title: string; note: string }) {
  return (
    <li>
      <Link
        href={href}
        className="group flex items-center justify-between gap-4 py-[var(--space-1)] transition-colors duration-[200ms] hover:bg-[var(--color-paper-1)] focus-visible:outline-2 focus-visible:outline-[var(--color-brick)] focus-visible:outline-offset-2"
      >
        <span className="flex flex-col gap-1">
          <span className="font-[var(--font-archivo)] text-[var(--text-title)] font-semibold text-[var(--color-ink-strong)] group-hover:text-[var(--color-brick)]">
            {title}
          </span>
          <span className="max-w-[60ch] font-[var(--font-archivo)] text-[var(--text-body-ui)] leading-relaxed text-[var(--color-muted)]">{note}</span>
        </span>
        <ArrowUpRightIcon className="size-5 shrink-0 text-[var(--color-muted)] transition-colors group-hover:text-[var(--color-brick)]" aria-hidden="true" />
      </Link>
    </li>
  );
}
