// components/home/adoption-paths.tsx
//
// Section 03, the three adoption paths, as DIFFERENTIATED asymmetric blocks
// (an explicit DESIGN ban on the identical icon-heading-blurb card grid). Each
// block has its own mini-schematic, its own shape and weight, its own proof,
// and its own onward routes:
//   A  open-source library  -> /library + GitHub + /docs   (install lines + repo proof)
//   B  hosted Gateway       -> /gateway + /status          ($5 per million requests)
//   C  hardening service    -> /pricing + /contact         ($1,500 to $3,500, tiers nameable)
//
// The block wrapper carries `.block-rule-shift` (the restrained ruled-border /
// ground step from globals.css, NOT a float). Interactivity is carried by the
// visible links inside each block (never the hover alone), so the blocks stay
// keyboard-reachable and coarse-pointer-safe.

import * as React from "react";
import Link from "next/link";
import { ArrowRightIcon, StarIcon } from "lucide-react";

import type { RepoStats } from "@/lib/data/types";
import { GitHubMark } from "@/components/library/schematics";
import { CopyButton } from "@/components/library/copy-button";
import {
  OssSchematic,
  GatewaySchematic,
  HardeningSchematic,
} from "@/components/home/adopt-schematics";

// A stamped per-block letter tag (A / B / C), the field-manual index marker.
function PathTag({ letter, kicker }: { letter: string; kicker: string }) {
  return (
    <p className="flex items-center gap-2 font-[var(--font-archivo)] text-[0.625rem] font-semibold uppercase tracking-[0.1em] text-[var(--color-muted)]">
      <span className="inline-flex size-5 items-center justify-center rounded-[2px] border border-[var(--color-ink)] text-[var(--color-ink)]">
        {letter}
      </span>
      {kicker}
    </p>
  );
}

// A small onward route link in the ochre action idiom.
function RouteLink({
  href,
  children,
  external,
}: {
  href: string;
  children: React.ReactNode;
  external?: boolean;
}) {
  return (
    <Link
      href={href}
      {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
      className="link-underline-draw inline-flex items-center gap-1.5 text-[0.8125rem] font-medium"
    >
      {children}
    </Link>
  );
}

export function AdoptionPaths({
  repoStats,
  npmInstall,
  pipInstall,
}: {
  repoStats: RepoStats;
  npmInstall: string;
  pipInstall: string;
}) {
  return (
    <div className="flex flex-col gap-[clamp(1rem,2.5vw,1.5rem)]">
      {/* ============================================================
          BLOCK A: the open-source library (figure-left, install + repo proof)
          ============================================================ */}
      <article className="block-rule-shift rounded-[4px] p-[clamp(1.25rem,3vw,2rem)]">
        <div className="grid gap-[clamp(1.25rem,3vw,2.5rem)] lg:grid-cols-12 lg:items-center">
          {/* figure */}
          <div className="lg:col-span-4">
            <div className="mx-auto max-w-[18rem] rounded-[4px] border border-[var(--color-rule)] bg-[var(--color-paper-1)] px-4 py-4">
              <OssSchematic />
            </div>
          </div>
          {/* copy */}
          <div className="lg:col-span-8">
            <PathTag letter="A" kicker="Open-source, free" />
            <h3 className="mt-3 font-[var(--font-archivo)] text-[var(--text-title)] font-semibold leading-snug text-[var(--color-ink-strong)]">
              The{" "}
              <span className="font-[var(--font-mono)] text-[0.92em] font-medium text-[var(--color-brick)]">
                failband
              </span>{" "}
              library. Wrap any set of providers behind one resilient client.
            </h3>
            <p className="mt-2.5 max-w-[58ch] text-[var(--text-body-ui)] leading-relaxed text-[var(--color-muted)]">
              MIT, TypeScript and Python. Multi-provider failover, key rotation,
              adaptive getLogs chunking, and caching, behind one call you already
              make.
            </p>

            {/* install lines + repo proof, side by side, tabular */}
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="overflow-hidden rounded-[4px] border border-[var(--color-rule)] bg-[var(--color-paper-1)]">
                {[
                  { mgr: "npm", cmd: npmInstall },
                  { mgr: "pip", cmd: pipInstall },
                ].map((line) => (
                  <div
                    key={line.mgr}
                    className="flex items-center gap-2 border-b border-[var(--color-rule)] px-3 py-0.5 last:border-b-0"
                  >
                    <code className="flex-1 truncate font-[var(--font-mono)] text-[0.75rem] text-[var(--color-ink)]">
                      <span className="text-[var(--color-neutral-3)]">$ </span>
                      {line.cmd}
                    </code>
                    <CopyButton
                      value={line.cmd}
                      label="Copy"
                      ariaLabel={`Copy the ${line.mgr} install command`}
                    />
                  </div>
                ))}
              </div>

              {/* repo-proof line: stars / version / MIT / release (reads like a real repo) */}
              <dl className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-[4px] border border-[var(--color-rule)] bg-[var(--color-paper-1)] px-3 py-2.5 font-[var(--font-mono)] text-[0.75rem] text-[var(--color-ink)]">
                <div className="flex items-center gap-1.5">
                  <StarIcon className="size-3.5 text-[var(--color-muted)]" aria-hidden="true" />
                  <dt className="sr-only">Stars</dt>
                  <dd>{repoStats.stars.toLocaleString("en-US")}</dd>
                </div>
                <div className="flex items-baseline gap-1.5">
                  <dt className="sr-only">Version</dt>
                  <dd>v{repoStats.version}</dd>
                </div>
                <div>
                  <dt className="sr-only">License</dt>
                  <dd className="rounded-[2px] border border-[var(--color-rule)] px-1.5 py-px text-[0.625rem] text-[var(--color-muted)]">
                    {repoStats.license}
                  </dd>
                </div>
                <div className="w-full border-t border-[var(--color-rule)] pt-2 text-[0.6875rem] leading-snug text-[var(--color-muted)]">
                  {repoStats.latestRelease.version}: {repoStats.latestRelease.summary}
                </div>
              </dl>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
              <RouteLink href="/library">
                The library page
                <ArrowRightIcon className="size-3.5" aria-hidden="true" />
              </RouteLink>
              <RouteLink href="/docs">Read the docs</RouteLink>
              <RouteLink href="https://github.com/failband-labs/failband" external>
                <GitHubMark className="text-[var(--color-ink)]" />
                GitHub
              </RouteLink>
            </div>
          </div>
        </div>
      </article>

      {/* ============================================================
          BLOCK B + C: a two-up row (Gateway, Hardening), each its own shape
          ============================================================ */}
      <div className="grid gap-[clamp(1rem,2.5vw,1.5rem)] lg:grid-cols-2">
        {/* BLOCK B: hosted Gateway (figure-top, the managed enclosure) */}
        <article className="block-rule-shift flex flex-col rounded-[4px] p-[clamp(1.25rem,3vw,1.75rem)]">
          <PathTag letter="B" kicker="Hosted, managed" />
          <h3 className="mt-3 font-[var(--font-archivo)] text-[var(--text-title)] font-semibold leading-snug text-[var(--color-ink-strong)]">
            Failband Gateway. Point one URL at the whole band.
          </h3>
          <p className="mt-2.5 text-[var(--text-body-ui)] leading-relaxed text-[var(--color-muted)]">
            The band, health checks, key rotation, caching, and adaptive getLogs
            behind a single managed endpoint, plus a dashboard and the public
            status console.
          </p>

          <div className="mt-4 max-w-[16rem] rounded-[4px] border border-[var(--color-rule)] bg-[var(--color-paper-1)] px-4 py-3">
            <GatewaySchematic />
          </div>

          {/* the flat price, stamped */}
          <div className="mt-4 flex items-baseline gap-2 border-t border-[var(--color-rule)] pt-3">
            <span className="font-[var(--font-mono)] text-[1.125rem] text-[var(--color-ink-strong)]">
              $5
            </span>
            <span className="font-[var(--font-archivo)] text-[0.6875rem] uppercase tracking-[0.08em] text-[var(--color-muted)]">
              per million requests, flat
            </span>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
            <RouteLink href="/gateway">
              The Gateway
              <ArrowRightIcon className="size-3.5" aria-hidden="true" />
            </RouteLink>
            <RouteLink href="/status">See the status console</RouteLink>
          </div>
        </article>

        {/* BLOCK C: hardening service (figure-top, the fitted band) */}
        <article className="block-rule-shift flex flex-col rounded-[4px] p-[clamp(1.25rem,3vw,1.75rem)]">
          <PathTag letter="C" kicker="Fixed-scope engagement" />
          <h3 className="mt-3 font-[var(--font-archivo)] text-[var(--text-title)] font-semibold leading-snug text-[var(--color-ink-strong)]">
            Hardening service. We fit a tested band into your backend.
          </h3>
          <p className="mt-2.5 text-[var(--text-body-ui)] leading-relaxed text-[var(--color-muted)]">
            We deploy multi-provider failover, health checks, retry and back-off,
            and adaptive getLogs into your existing backend. The deliverable is a
            tested failover band, not a box that boots.
          </p>

          <div className="mt-4 max-w-[16rem] rounded-[4px] border border-[var(--color-rule)] bg-[var(--color-paper-1)] px-4 py-3">
            <HardeningSchematic />
          </div>

          <div className="mt-4 flex items-baseline gap-2 border-t border-[var(--color-rule)] pt-3">
            <span className="font-[var(--font-mono)] text-[1.125rem] text-[var(--color-ink-strong)]">
              $1,500 to $3,500
            </span>
          </div>
          <p className="mt-1.5 font-[var(--font-archivo)] text-[0.6875rem] leading-relaxed text-[var(--color-muted)]">
            Also: Self-Hosted Node and Cost Audit ($2,500 to $5,000), Reliability
            on Call ($500 to $1,500/mo).
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
            <RouteLink href="/pricing">
              Pricing and scope
              <ArrowRightIcon className="size-3.5" aria-hidden="true" />
            </RouteLink>
            <RouteLink href="/contact">Start an engagement</RouteLink>
          </div>
        </article>
      </div>
    </div>
  );
}
