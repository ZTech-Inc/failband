"use client";

// components/about/crew-board.tsx
//
// The four founders as a stamped 2x2 CREW BOARD (briefs/about.md section 5): an
// aviation/telecom operations crew roster, NOT a "meet the team" headshot carousel.
// A 2x2 ruled grid on wide, stacking cleanly to one column at 375px. Each block:
//   - the hand-built monogram TILE (components/about/schematics.tsx; NO photo, NO face)
//   - the founder's name (Archivo title)
//   - their discipline (the canon role label, the loud line)
//   - their ownership area (the canon split)
//   - a one-line on-call-past credential (stamped)
//   - a short specific bio (2 to 4 sentences, scannable, NOT a long paragraph dump)
//   - an optional onward link to their area (ruled underline + ochre ring on focus)
//
// Block hover/focus uses .block-rule-shift (the ruled boundary tightens, NOT a float
// or flip); the onward link uses .link-underline-draw. The monogram tile itself does
// not animate beyond the block's ground/rule state.
//
// Motion (Phase 4.5): each founder block rises on scroll (whileInView, staggered).

import * as React from "react";
import Link from "next/link";
import { Reveal } from "@/components/ui/reveal";
import { ArrowRightIcon } from "lucide-react";
import type { Founder, FounderId } from "@/lib/data/types";
import { MonogramTile } from "./schematics";

// The canon discipline label (the loud role line) per founder. The seed `role`
// field is the generic "Co-founder"; the discipline is the specific ownership
// headline the brief (section 5 / section 8) asks to lead each block with.
const DISCIPLINE: Record<FounderId, string> = {
  priya: "Routing & health-check core",
  tomas: "Systems & node infrastructure",
  wesley: "Developer experience",
  marit: "Cost & quota audits",
};

// The one-line on-call-past credential, stamped above the bio.
const ON_CALL_PAST: Record<FounderId, string> = {
  priya: "Carried the marketplace pager",
  tomas: "Ex-telco network engineer",
  wesley: "On the original on-call rotation",
  marit: "The one who reads the invoices",
};

/** Derive a two-initial monogram from the founder's name (first + last initial). */
function monogramFor(name: string): string {
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
}

function FounderBlock({ founder, index }: { founder: Founder; index: number }) {
  const id = founder.id;
  const discipline = DISCIPLINE[id];
  const onCall = ON_CALL_PAST[id];
  const monogram = monogramFor(founder.name);
  const headingId = `founder-${id}-name`;

  return (
    <Reveal index={index} className="flex h-full">
      <article
        aria-labelledby={headingId}
        className="block-rule-shift flex h-full w-full flex-col gap-[clamp(1rem,2.5vw,1.25rem)] rounded-[4px] p-[clamp(1.25rem,3vw,1.75rem)] md:flex-row md:gap-5"
      >
        {/* Monogram tile: fixed, near-square, the warm human moment in the nameplate idiom */}
        <div className="w-[88px] shrink-0 md:w-[104px]">
          <MonogramTile founderId={id} monogram={monogram} name={founder.name} />
        </div>

        {/* The stamped name block */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Discipline: the loud stamped role line */}
          <p className="font-[var(--font-archivo)] text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-[var(--color-brick)]">
            {discipline}
          </p>

          {/* Name: Archivo title */}
          <h3
            id={headingId}
            className="mt-1 font-[var(--font-archivo)] text-[var(--text-title)] font-semibold leading-snug text-[var(--color-ink-strong)]"
          >
            {founder.name}
          </h3>

          {/* Location + on-call-past credential, as a stamped meta line */}
          <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.75rem] text-[var(--color-muted)]">
            <span className="font-[var(--font-mono)] text-[0.6875rem] text-[var(--color-ink)]">
              {founder.location}
            </span>
            <span aria-hidden="true" className="text-[var(--color-rule)]">
              /
            </span>
            <span>{onCall}</span>
          </p>

          {/* Ownership area: the canon split, a quiet ruled line */}
          <p className="mt-3 border-t border-[var(--color-rule)] pt-3 font-[var(--font-archivo)] text-[0.8125rem] leading-snug text-[var(--color-ink)]">
            <span className="text-[var(--color-muted)]">Owns </span>
            {founder.ownership}
          </p>

          {/* Bio: short, scannable, tied to ownership + on-call past */}
          <p className="mt-2.5 font-[var(--font-archivo)] text-[var(--text-body-ui)] leading-relaxed text-[var(--color-ink)]">
            {founder.bio}
          </p>

          {/* Optional onward link to their area (ruled underline + ochre ring on focus) */}
          {founder.onwardHref && founder.onwardLabel && (
            <p className="mt-auto pt-4">
              <Link
                href={founder.onwardHref}
                className="link-underline-draw inline-flex items-center gap-1.5 font-[var(--font-archivo)] text-[0.8125rem] font-medium"
              >
                {founder.onwardLabel}
                <ArrowRightIcon className="size-3.5" aria-hidden="true" />
              </Link>
            </p>
          )}
        </div>
      </article>
    </Reveal>
  );
}

export function CrewBoard({ founders }: { founders: Founder[] }) {
  return (
    <ul
      role="list"
      className="grid grid-cols-1 gap-[clamp(0.75rem,2vw,1rem)] lg:grid-cols-2"
    >
      {founders.map((founder, i) => (
        <li key={founder.id} className="flex">
          <FounderBlock founder={founder} index={i} />
        </li>
      ))}
    </ul>
  );
}
