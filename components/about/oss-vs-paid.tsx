// components/about/oss-vs-paid.tsx
//
// The plainspoken open-source-vs-paid explainer (briefs/about.md section 6): honest
// ruled rows that draw the line clearly, in the honesty-is-the-conversion voice. NOT
// a glowing 3-tier SaaS pricing ladder, no "most popular", no glow, no "contact us"
// hiding a number. Two honest halves:
//
//   1. What is open-source and free (MIT). The `failband` library: genuinely free,
//      genuinely MIT, no asterisk. The lead-gen core that stays free on purpose.
//   2. What is paid, and why. The hosted Gateway ($5/M) and the three productized
//      services (from props). Each carries its price in mono and a plain "why paid"
//      line: you pay for operated infrastructure (Gateway) or engineers' scoped time
//      and a tested band (services), not for the code.
//
// The full pricing lives on /pricing; this is the principled explanation of the split.
// Prices in mono, consistent with canon. Server component (the one copyable token uses
// the CopyChip client island).

import * as React from "react";
import Link from "next/link";
import { CheckIcon } from "lucide-react";
import type { PricingTier } from "@/lib/data/types";
import { CopyChip } from "./copy-chip";

const FREE_INCLUDES = [
  "Multi-provider failover with highest-block health checks",
  "Key rotation across multiple keys per provider",
  "Retry and exponential back-off with jitter into ethers.js, viem, web3.py",
  "Adaptive getLogs with resumable, checkpointed backfills",
  "Response caching for idempotent reads",
  "The Hetzner and Contabo self-hosted-node guide",
];

// The "why paid" line per tier id, stated plainly (the honest reason you pay).
const WHY_PAID: Record<string, string> = {
  hardening:
    "You pay for engineers' scoped time and a tested band fitted into your backend, not for the library.",
  audit:
    "You pay for a provisioned node and a written benchmark against your real invoices, not for the library.",
  retainer:
    "You pay for an engineer who already knows your band when a provider changes its limits at 3 a.m.",
};

function PaidRow({
  name,
  price,
  what,
  why,
  href,
}: {
  name: string;
  price: string;
  what: string;
  why: string;
  href: string;
}) {
  return (
    <div className="grid grid-cols-1 gap-x-6 gap-y-2 py-[clamp(1rem,2.5vw,1.5rem)] sm:grid-cols-[minmax(0,1fr)_auto] sm:items-baseline">
      <div className="min-w-0">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h4 className="font-[var(--font-archivo)] text-[var(--text-title)] font-semibold leading-snug text-[var(--color-ink-strong)]">
            {name}
          </h4>
          <span className="font-[var(--font-mono)] text-[0.875rem] text-[var(--color-brick)]">
            {price}
          </span>
        </div>
        <p className="mt-1.5 max-w-[60ch] font-[var(--font-archivo)] text-[var(--text-body-ui)] leading-relaxed text-[var(--color-ink)]">
          {what}
        </p>
        <p className="mt-1 max-w-[60ch] font-[var(--font-archivo)] text-[0.8125rem] leading-relaxed text-[var(--color-muted)]">
          {why}
        </p>
      </div>
      <div className="sm:pt-1">
        <Link
          href={href}
          className="link-underline-draw inline-flex font-[var(--font-archivo)] text-[0.8125rem] font-medium"
        >
          See the pricing
        </Link>
      </div>
    </div>
  );
}

export function OssVsPaid({ tiers }: { tiers: PricingTier[] }) {
  return (
    <div className="grid grid-cols-1 gap-[clamp(1.5rem,4vw,2.5rem)] lg:grid-cols-12">
      {/* ---- Free / MIT (the loud, genuinely-free half) ---- */}
      <section
        aria-labelledby="oss-free-heading"
        className="rounded-[4px] border border-[var(--color-rule)] bg-[var(--color-paper-1)] p-[clamp(1.25rem,3vw,1.75rem)] lg:col-span-5"
      >
        <p className="font-[var(--font-archivo)] text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-[var(--color-signal-green)]">
          Free, MIT, no asterisk
        </p>
        <h3
          id="oss-free-heading"
          className="mt-2 font-[var(--font-archivo)] text-[var(--text-headline)] font-semibold leading-tight text-[var(--color-ink-strong)]"
        >
          The{" "}
          <span className="font-[var(--font-mono)] text-[0.82em] font-medium text-[var(--color-brick)]">
            failband
          </span>{" "}
          library
        </h3>
        <p className="mt-3 max-w-[52ch] font-[var(--font-archivo)] text-[var(--text-body-ui)] leading-relaxed text-[var(--color-ink)]">
          MIT-licensed TypeScript and Python. The full resilient client, free on
          purpose: it is the lead-gen core, so it stays free and stays MIT. No gated
          tier, no usage cap, no asterisk.
        </p>

        {/* The one real copyable token on the page: the package name. */}
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <span className="font-[var(--font-archivo)] text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-[var(--color-muted)]">
            Package
          </span>
          <CopyChip value="failband" />
          <span className="font-[var(--font-archivo)] text-[0.75rem] text-[var(--color-muted)]">
            npm and pip
          </span>
        </div>

        <ul role="list" className="mt-4 flex flex-col gap-2">
          {FREE_INCLUDES.map((item) => (
            <li key={item} className="flex items-start gap-2.5">
              <CheckIcon
                className="mt-0.5 size-4 shrink-0 text-[var(--color-signal-green)]"
                aria-hidden="true"
              />
              <span className="font-[var(--font-archivo)] text-[0.875rem] leading-snug text-[var(--color-ink)]">
                {item}
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-[var(--color-rule)] pt-4">
          <Link
            href="/library"
            className="link-underline-draw font-[var(--font-archivo)] text-[0.8125rem] font-medium"
          >
            Adopt the library
          </Link>
          <a
            href="https://github.com/failband-labs/failband"
            className="link-underline-draw font-[var(--font-archivo)] text-[0.8125rem] font-medium"
            target="_blank"
            rel="noreferrer noopener"
          >
            View on GitHub
          </a>
          <Link
            href="/docs"
            className="link-underline-draw font-[var(--font-archivo)] text-[0.8125rem] font-medium"
          >
            Read the docs
          </Link>
        </div>
      </section>

      {/* ---- Paid, and why (the honest ruled rows) ---- */}
      <section aria-labelledby="oss-paid-heading" className="lg:col-span-7">
        <p className="font-[var(--font-archivo)] text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-[var(--color-muted)]">
          What is paid, and why
        </p>
        <h3
          id="oss-paid-heading"
          className="mt-2 font-[var(--font-archivo)] text-[var(--text-headline)] font-semibold leading-tight text-[var(--color-ink-strong)]"
        >
          Operated infrastructure, or scoped engineering time
        </h3>
        <p className="mt-3 max-w-[60ch] font-[var(--font-archivo)] text-[var(--text-body-ui)] leading-relaxed text-[var(--color-ink)]">
          The code is free. What you pay for is the band run for you (the Gateway), or
          an engineer&rsquo;s scoped time and a tested failover band (the services). Not
          access to the library.
        </p>

        {/* Honest ruled rows, divided by 1px hairlines (NOT a 3-tier ladder) */}
        <div className="mt-2 divide-y divide-[var(--color-rule)] border-t border-[var(--color-rule)]">
          {/* The Gateway, stated flatly */}
          <PaidRow
            name="Failband Gateway"
            price="$5 / 1M requests"
            what="A managed multi-provider endpoint: point a client at one URL and get the whole band, health checks, key rotation, caching, and adaptive getLogs behind it."
            why="You pay for operated infrastructure, the band run and watched for you, not for the library."
            href="/pricing"
          />
          {/* The three services, from the adapter */}
          {tiers.map((tier) => (
            <PaidRow
              key={tier.id}
              name={tier.name}
              price={tier.price}
              what={tier.deliverable}
              why={WHY_PAID[tier.id] ?? ""}
              href="/pricing"
            />
          ))}
        </div>

        <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-[var(--color-rule)] pt-4">
          <Link
            href="/pricing"
            className="link-underline-draw font-[var(--font-archivo)] text-[0.8125rem] font-medium"
          >
            See the full pricing
          </Link>
          <Link
            href="/contact"
            className="link-underline-draw font-[var(--font-archivo)] text-[0.8125rem] font-medium"
          >
            Start an engagement
          </Link>
        </div>
      </section>
    </div>
  );
}
