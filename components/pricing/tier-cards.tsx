"use client";

import * as React from "react";
import Link from "next/link";
import { Reveal } from "@/components/ui/reveal";
import type { PricingTier } from "@/lib/data/types";
import { SignalGlyph } from "./signal-glyph";

// components/pricing/tier-cards.tsx
//
// The three productized consulting tiers as honest scoped cards
// (briefs/pricing.md sections 5.2, 7, 8). Short and scannable: tier name, the
// price as a mono range, a one-line "who it is for", a tight in-scope checklist
// (each item a stamped check glyph), the single-line deliverable, and one CTA.
//
// Equal weight by design: no card is enlarged, badged "most popular", or visually
// promoted over the others (client-decisions section 9: honesty forbids the decoy).
// The longer rationale lives OUTSIDE the cards (a short ruled note), never stuffed
// into a card. Each card carries .block-rule-shift (the ruled boundary tightens,
// never a float); each CTA carries .btn-press as the quiet secondary companion, so
// no single card grabs the ochre. The ochre primary path is the calculator verdict
// CTA and the closing band.

interface TierCardsProps {
  tiers: PricingTier[];
}

export function TierCards({ tiers }: TierCardsProps) {
  return (
    <ul className="grid list-none gap-[clamp(1rem,2.5vw,1.5rem)] p-0 md:grid-cols-3">
      {tiers.map((tier, i) => (
        <TierCard key={tier.id} tier={tier} index={i} />
      ))}
    </ul>
  );
}

function TierCard({ tier, index }: { tier: PricingTier; index: number }) {
  const headingId = `tier-${tier.id}-name`;
  return (
    <Reveal
      as="li"
      className="block-rule-shift flex flex-col rounded-[4px] p-[clamp(1.25rem,2.5vw,1.5rem)]"
      index={index}
    >
      {/* name + price */}
      <div className="flex flex-col gap-2 border-b border-[var(--color-rule)] pb-4">
        <h3
          id={headingId}
          className="font-archivo text-[var(--text-title)] font-semibold leading-snug text-[var(--color-ink-strong)]"
        >
          {tier.name}
        </h3>
        <p className="font-mono text-[0.9375rem] text-[var(--color-ink-strong)]">
          {tier.price}
        </p>
      </div>

      {/* who it is for */}
      <p className="mt-4 font-archivo text-[0.8125rem] leading-relaxed text-[var(--color-muted)]">
        <span className="font-semibold uppercase tracking-[0.06em] text-[var(--color-ink)]">
          For:{" "}
        </span>
        {tier.forWho}
      </p>

      {/* in-scope checklist (stamped check glyphs, short phrases) */}
      <p className="mt-5 font-archivo text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-[var(--color-muted)]">
        In scope
      </p>
      <ul className="mt-2 flex flex-col gap-2">
        {tier.inScope.map((item) => (
          <li key={item} className="flex items-start gap-2.5">
            <span
              className="mt-0.5 shrink-0 text-[var(--color-signal-green)]"
              aria-hidden="true"
            >
              <SignalGlyph kind="check" />
            </span>
            <span className="font-archivo text-[0.8125rem] leading-snug text-[var(--color-ink)]">
              {item}
            </span>
          </li>
        ))}
      </ul>

      {/* deliverable (the differentiator, present on every card) */}
      <div className="mt-5 border-t border-[var(--color-rule)] pt-4">
        <p className="font-archivo text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-[var(--color-muted)]">
          You get
        </p>
        <p className="mt-1.5 font-archivo text-[0.8125rem] leading-relaxed text-[var(--color-ink)]">
          {tier.deliverable}
        </p>
      </div>

      {/* CTA: quiet secondary companion (equal weight; ochre is on the primary path) */}
      <div className="mt-6 flex grow flex-col justify-end">
        <Link
          href={tier.ctaHref}
          className="btn-press btn-press-secondary w-full"
          data-variant="secondary"
          aria-describedby={headingId}
        >
          {tier.cta}
        </Link>
      </div>
    </Reveal>
  );
}
