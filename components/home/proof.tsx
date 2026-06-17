// components/home/proof.tsx
//
// Section 04, proof / authority (light). Two strands, kept short and scannable:
//   1. concrete adoption notes (consume listTestimonials): a named engineer, a
//      role-or-company-type, and a specific checkable outcome (a bill cut from a
//      named figure, a 429 incident routed around with no downtime). No vague
//      praise; the cards stay short, any long argument links out, never stuffed.
//   2. the named-incident anchor: the Blast API shutdown (Bware Labs, late
//      October 2025, just before the Alchemy acquisition) as the demand evidence,
//      with the depth linking to the blog teardown.
//
// Presentational; the testimonial array is resolved through the adapter on the
// server and passed down.

import * as React from "react";
import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";

import type { Testimonial } from "@/lib/data/types";

export function Proof({ testimonials }: { testimonials: Testimonial[] }) {
  return (
    <div className="grid gap-[clamp(1.5rem,4vw,2.5rem)] lg:grid-cols-12 lg:items-start">
      {/* ---- The named incident: the demand evidence (asymmetric, leads) ---- */}
      <div className="lg:col-span-5">
        <h2 className="font-[var(--font-archivo)] text-[var(--text-headline)] font-semibold leading-tight text-[var(--color-ink-strong)]">
          The demand is a real incident
        </h2>
        <p className="mt-3 max-w-[44ch] text-[var(--text-body-ui)] leading-relaxed text-[var(--color-ink)]">
          In late October 2025, Bware Labs wound down Blast API weeks before its
          Alchemy acquisition. Teams that had hard-coded one endpoint spent a
          weekend re-keying and redeploying. A band makes that a config change,
          not a firefight.
        </p>

        {/* a small stamped incident marker, ruled, field-manual idiom */}
        <dl className="mt-5 overflow-hidden rounded-[4px] border border-[var(--color-rule)] bg-[var(--color-paper-1)] font-[var(--font-mono)] text-[0.75rem]">
          {[
            { k: "Incident", v: "Blast API shutdown" },
            { k: "Operator", v: "Bware Labs" },
            { k: "When", v: "late October 2025" },
            { k: "Context", v: "weeks before the Alchemy acquisition" },
          ].map((row, i, arr) => (
            <div
              key={row.k}
              className={
                i < arr.length - 1
                  ? "flex gap-3 border-b border-[var(--color-rule)] px-3 py-1.5"
                  : "flex gap-3 px-3 py-1.5"
              }
            >
              <dt className="w-20 shrink-0 font-[var(--font-archivo)] text-[0.5625rem] font-semibold uppercase tracking-[0.08em] text-[var(--color-muted)]">
                {row.k}
              </dt>
              <dd className="text-[var(--color-ink)]">{row.v}</dd>
            </div>
          ))}
        </dl>

        <Link
          href="/blog/blast-api-shutdown-post-mortem"
          className="link-underline-draw mt-4 inline-flex items-center gap-1.5 text-[0.8125rem] font-medium"
        >
          Read the post-mortem
          <ArrowRightIcon className="size-3.5" aria-hidden="true" />
        </Link>
      </div>

      {/* ---- Concrete adoption notes (checkable outcomes, short) ---- */}
      <div className="lg:col-span-7">
        <h2 className="font-[var(--font-archivo)] text-[var(--text-headline)] font-semibold leading-tight text-[var(--color-ink-strong)]">
          What it changed for them
        </h2>
        <p className="mt-3 max-w-[48ch] text-[var(--text-body-ui)] leading-relaxed text-[var(--color-muted)]">
          Specific, checkable outcomes. A bill that dropped, a backfill that
          stopped restarting, an incident nobody had to wake up for.
        </p>

        <div className="mt-5 grid gap-px overflow-hidden rounded-[4px] border border-[var(--color-rule)] bg-[var(--color-rule)] sm:grid-cols-2">
          {testimonials.map((t) => (
            <figure
              key={t.id}
              className="flex flex-col bg-[var(--color-paper-0)] px-4 py-4"
            >
              <blockquote className="text-[0.8125rem] leading-relaxed text-[var(--color-ink)]">
                {t.outcome}
              </blockquote>
              <figcaption className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-0.5 border-t border-[var(--color-rule)] pt-2.5">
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

        <p className="mt-4 text-[0.8125rem] leading-relaxed text-[var(--color-muted)]">
          More incident write-ups and teardowns live on the{" "}
          <Link href="/blog" className="link-underline-draw font-medium">
            blog
          </Link>
          , including the true cost of eth_getLogs and why we never show 100
          percent uptime.
        </p>
      </div>
    </div>
  );
}
