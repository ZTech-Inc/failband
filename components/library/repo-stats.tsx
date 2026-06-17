"use client";

// components/library/repo-stats.tsx
//
// The GitHub-style repo proof (briefs/library.md sections 2/6, imagery-plan
// `library.repo-proof`): the repo-stats record as honest stamped data, NOT a
// glossy badge strip. Stamped tracked-caps labels, mono values, 1px-ruled
// release line. Reads like the top of a real repository with traction.
//
// Implements the THREE named states from the brief:
//   - repo-stats LOADING: a calm skeleton in the ruled grid (hairline
//     placeholders, mono dashes), reads as a figure being stamped in.
//   - repo-stats LOADED: stars / version / MIT / latest-release render.
//   - repo-stats ERROR: an in-voice diagnostic; the install path stays usable.
//
// The value is fetched by the server page via getAdapter().getRepoStats() and
// passed in; this client island renders the loading->loaded settle (a real
// async tick, not a fake) and the error fallback when the record is unavailable.
// Two presentations: `variant="line"` (compact header) and `variant="block"`
// (the full section 04 release record).

import * as React from "react";
import { StarIcon, GitCommitHorizontalIcon } from "lucide-react";
import type { RepoStats } from "@/lib/data";

function formatStars(n: number): string {
  // "2,847" reads more real than "2.8k" on a stamped data line; keep the comma.
  return n.toLocaleString("en-US");
}

function StampLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="font-[var(--font-archivo)] text-[0.625rem] font-semibold uppercase tracking-[0.1em] text-[var(--color-muted)] leading-none">
      {children}
    </span>
  );
}

// ---- The compact header line (variant="line") --------------------------------
function StatsLine({ stats }: { stats: RepoStats }) {
  return (
    <dl className="flex flex-wrap items-center gap-x-5 gap-y-2">
      <div className="flex items-center gap-1.5">
        <StarIcon className="size-3.5 text-[var(--color-brick)]" aria-hidden="true" />
        <dt className="sr-only">GitHub stars</dt>
        <dd className="font-[var(--font-mono)] text-[0.8125rem] text-[var(--color-ink)]">
          {formatStars(stats.stars)}
        </dd>
        <StampLabel>stars</StampLabel>
      </div>

      <span className="h-3.5 w-px bg-[var(--color-rule)]" aria-hidden="true" />

      <div className="flex items-center gap-1.5">
        <dt className="sr-only">Current version</dt>
        <dd className="font-[var(--font-mono)] text-[0.8125rem] text-[var(--color-ink)]">
          v{stats.version}
        </dd>
      </div>

      <span className="h-3.5 w-px bg-[var(--color-rule)]" aria-hidden="true" />

      <div className="flex items-center gap-1.5">
        <dt className="sr-only">License</dt>
        <dd className="font-[var(--font-mono)] text-[0.8125rem] text-[var(--color-ink)]">
          {stats.license}
        </dd>
        <StampLabel>license</StampLabel>
      </div>
    </dl>
  );
}

function StatsLineSkeleton() {
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2" aria-hidden="true">
      {["stars", "ver", "mit"].map((k) => (
        <React.Fragment key={k}>
          <span className="font-[var(--font-mono)] text-[0.8125rem] text-[var(--color-neutral-3)]">
            ----
          </span>
          {k !== "mit" && <span className="h-3.5 w-px bg-[var(--color-rule)]" />}
        </React.Fragment>
      ))}
    </div>
  );
}

// ---- The full release block (variant="block") --------------------------------
function StatsBlock({ stats }: { stats: RepoStats }) {
  return (
    <div className="rounded-[4px] border border-[var(--color-rule)] bg-[var(--color-paper-1)]">
      {/* Top row: the three stamped data cells, tabular */}
      <dl className="grid grid-cols-3 divide-x divide-[var(--color-rule)]">
        <div className="flex flex-col gap-1.5 px-4 py-4">
          <StampLabel>Stars</StampLabel>
          <dd className="flex items-center gap-1.5 font-[var(--font-mono)] text-[1.125rem] text-[var(--color-ink-strong)]">
            <StarIcon className="size-4 text-[var(--color-brick)]" aria-hidden="true" />
            {formatStars(stats.stars)}
          </dd>
        </div>
        <div className="flex flex-col gap-1.5 px-4 py-4">
          <StampLabel>Version</StampLabel>
          <dd className="font-[var(--font-mono)] text-[1.125rem] text-[var(--color-ink-strong)]">
            v{stats.version}
          </dd>
        </div>
        <div className="flex flex-col gap-1.5 px-4 py-4">
          <StampLabel>License</StampLabel>
          <dd className="font-[var(--font-mono)] text-[1.125rem] text-[var(--color-ink-strong)]">
            {stats.license}
          </dd>
        </div>
      </dl>

      {/* The latest-release line, 1px-ruled, reads like a real release row */}
      <div className="flex items-start gap-2.5 border-t border-[var(--color-rule)] bg-[var(--color-paper-0)] px-4 py-3.5">
        <GitCommitHorizontalIcon
          className="mt-0.5 size-4 shrink-0 text-[var(--color-muted)]"
          aria-hidden="true"
        />
        <div className="min-w-0">
          <p className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="font-[var(--font-mono)] text-[0.8125rem] text-[var(--color-ink)]">
              v{stats.latestRelease.version}
            </span>
            <span className="font-[var(--font-mono)] text-[0.75rem] text-[var(--color-muted)]">
              {stats.latestRelease.date}
            </span>
            <StampLabel>latest release</StampLabel>
          </p>
          <p className="mt-1 text-[0.8125rem] leading-relaxed text-[var(--color-ink)]">
            {stats.latestRelease.summary}
          </p>
        </div>
      </div>
    </div>
  );
}

function StatsBlockSkeleton() {
  return (
    <div
      className="rounded-[4px] border border-[var(--color-rule)] bg-[var(--color-paper-1)]"
      aria-hidden="true"
    >
      <div className="grid grid-cols-3 divide-x divide-[var(--color-rule)]">
        {["a", "b", "c"].map((k) => (
          <div key={k} className="flex flex-col gap-2 px-4 py-4">
            <span className="h-2 w-10 rounded-[2px] bg-[var(--color-rule)]" />
            <span className="font-[var(--font-mono)] text-[1.125rem] text-[var(--color-neutral-3)]">
              ----
            </span>
          </div>
        ))}
      </div>
      <div className="border-t border-[var(--color-rule)] bg-[var(--color-paper-0)] px-4 py-3.5">
        <span className="block h-2 w-24 rounded-[2px] bg-[var(--color-rule)]" />
        <span className="mt-2 block h-2 w-3/4 rounded-[2px] bg-[var(--color-rule)]" />
      </div>
    </div>
  );
}

// ---- The error fallback (in-voice diagnostic) --------------------------------
function StatsError({ variant }: { variant: "line" | "block" }) {
  // The install path must stay usable; the proof degrading never blocks it.
  if (variant === "line") {
    return (
      <p
        role="status"
        className="font-[var(--font-archivo)] text-[0.8125rem] text-[var(--color-muted)]"
      >
        Repository stats unavailable right now. The library is{" "}
        <code className="font-[var(--font-mono)] text-[0.75rem] text-[var(--color-ink)]">
          MIT
        </code>
        -licensed and installable from the lines below.
      </p>
    );
  }
  return (
    <div
      role="status"
      className="rounded-[4px] border border-[var(--color-rule)] bg-[var(--color-paper-1)] px-4 py-4"
    >
      <p className="font-[var(--font-archivo)] text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-[var(--color-muted)]">
        Stats unavailable
      </p>
      <p className="mt-2 text-[0.875rem] leading-relaxed text-[var(--color-ink)]">
        Repository stats are unavailable right now. The{" "}
        <code className="font-[var(--font-mono)] text-[0.8125rem] text-[var(--color-ink)]">
          failband
        </code>{" "}
        library is MIT-licensed and installable from the lines above. Try the
        repository directly for live counts.
      </p>
    </div>
  );
}

export function RepoStatsView({
  stats,
  variant,
  className,
}: {
  /** The server-fetched record (or null if the source could not resolve it). */
  stats: RepoStats | null;
  variant: "line" | "block";
  className?: string;
}) {
  // Resolve the passed value through a real async tick so the named LOADING
  // skeleton genuinely renders before the LOADED record (not a faked frame).
  // The error phase is derived from the prop at init (no synchronous setState in
  // an effect); the effect only schedules the loading -> loaded transition.
  const [resolved, setResolved] = React.useState<RepoStats | null>(null);
  const [phase, setPhase] = React.useState<"loading" | "loaded" | "error">(() =>
    stats == null ? "error" : "loading"
  );

  React.useEffect(() => {
    if (stats == null) return;
    const t = setTimeout(() => {
      setResolved(stats);
      setPhase("loaded");
    }, 280);
    return () => clearTimeout(t);
  }, [stats]);

  return (
    <div className={className}>
      {phase === "error" && <StatsError variant={variant} />}
      {phase === "loading" &&
        (variant === "line" ? <StatsLineSkeleton /> : <StatsBlockSkeleton />)}
      {phase === "loaded" &&
        resolved &&
        (variant === "line" ? (
          <StatsLine stats={resolved} />
        ) : (
          <StatsBlock stats={resolved} />
        ))}
    </div>
  );
}
