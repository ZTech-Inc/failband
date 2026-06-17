// components/about/crew-board-states.tsx
//
// The non-populated states for the founder roster + OSS-vs-paid data (briefs/about.md
// section 6). A mostly-narrative surface, but its data comes through getAdapter(), so
// it has real content states:
//   - Loading: a calm skeleton in the ruled 2x2 grid (hairline placeholders for the
//     monogram tiles and lines, mono dashes for any figure), never a spinner-on-blank;
//     reads like a printed form waiting to be filled.
//   - Empty: an honest stamped "no data" cell in the brand voice with acknowledge +
//     value + action framing (never a blank gap, never a hidden lie).
//   - Error: an in-voice diagnostic (what-happened / what-now), not a bare error; the
//     rest of the page's static narrative stays usable.
//
// These are used by the page's server wiring when listFounders() resolves empty or
// throws. The populated state is the real one with the canon data seeded.

import * as React from "react";
import Link from "next/link";
import { AlertTriangleIcon, UsersIcon } from "lucide-react";

/** A single skeleton crew block: a hairline monogram placeholder + ruled lines. */
function SkeletonBlock() {
  return (
    <li className="flex">
      <div className="flex h-full w-full flex-col gap-4 rounded-[4px] border border-[var(--color-rule)] p-[clamp(1.25rem,3vw,1.75rem)] md:flex-row md:gap-5">
        {/* monogram tile placeholder (near-square, 1px rule, mono dash) */}
        <div className="flex aspect-square w-[88px] shrink-0 items-center justify-center rounded-[4px] border border-[var(--color-rule)] bg-[var(--color-paper-1)] md:w-[104px]">
          <span className="font-[var(--font-mono)] text-[1.25rem] tracking-[0.2em] text-[var(--color-muted)]" aria-hidden="true">
            ···
          </span>
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-2.5">
          <div className="h-2.5 w-2/5 rounded-[2px] bg-[var(--color-rule)]" />
          <div className="h-4 w-3/5 rounded-[2px] bg-[var(--color-rule)]" />
          <div className="mt-2 h-px w-full bg-[var(--color-rule)]" />
          <div className="h-3 w-full rounded-[2px] bg-[var(--color-paper-1)]" />
          <div className="h-3 w-11/12 rounded-[2px] bg-[var(--color-paper-1)]" />
          <div className="h-3 w-3/4 rounded-[2px] bg-[var(--color-paper-1)]" />
        </div>
      </div>
    </li>
  );
}

export function CrewBoardSkeleton() {
  return (
    <ul
      role="list"
      aria-busy="true"
      aria-label="Loading founder profiles"
      className="grid animate-pulse grid-cols-1 gap-[clamp(0.75rem,2vw,1rem)] lg:grid-cols-2 motion-reduce:animate-none"
    >
      <SkeletonBlock />
      <SkeletonBlock />
      <SkeletonBlock />
      <SkeletonBlock />
    </ul>
  );
}

/** Empty state: honest, stamped, acknowledge + value + action (no blank gap). */
export function CrewBoardEmpty() {
  return (
    <div className="flex flex-col items-start gap-3 rounded-[4px] border border-[var(--color-rule)] bg-[var(--color-paper-1)] p-[clamp(1.5rem,4vw,2rem)]">
      <p className="flex items-center gap-2 font-[var(--font-archivo)] text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-[var(--color-muted)]">
        <UsersIcon className="size-4" aria-hidden="true" />
        No founder profiles
      </p>
      <p className="max-w-[60ch] font-[var(--font-archivo)] text-[var(--text-body-ui)] leading-relaxed text-[var(--color-ink)]">
        Founder profiles are unavailable right now. Read the operating principle above
        for what the studio stands on, or reach the team directly and we will fill you
        in.
      </p>
      <Link
        href="/contact"
        className="link-underline-draw font-[var(--font-archivo)] text-[0.8125rem] font-medium"
      >
        Reach the team
      </Link>
    </div>
  );
}

/** Error state: in-voice diagnostic (what happened / what now); narrative stays usable. */
export function CrewBoardError() {
  return (
    <div className="flex flex-col items-start gap-3 rounded-[4px] border border-[var(--color-signal-red)] bg-[var(--color-paper-1)] p-[clamp(1.5rem,4vw,2rem)]">
      <p className="flex items-center gap-2 font-[var(--font-archivo)] text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-[var(--color-signal-red)]">
        <AlertTriangleIcon className="size-4" aria-hidden="true" />
        Studio profile unavailable
      </p>
      <p className="max-w-[60ch] font-[var(--font-archivo)] text-[var(--text-body-ui)] leading-relaxed text-[var(--color-ink)]">
        We could not load the studio profile. Refresh the page, or reach the team at{" "}
        <Link
          href="/contact"
          className="link-underline-draw font-medium"
        >
          /contact
        </Link>{" "}
        while we look into it. The rest of this page still reads.
      </p>
    </div>
  );
}
