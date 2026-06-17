import * as React from "react";
import Link from "next/link";

// components/pricing/gateway-statement.tsx
//
// The hosted Gateway stated flatly at $5 / 1M requests (briefs/pricing.md 5.3, 8).
// A single wide ruled block, deliberately NOT a fourth tier card, so it does not
// read as a fourth consulting tier. The price is mono and flat; one line on what
// it is; a secondary path to /gateway. The contrast vs CU billing is the point:
// flat means a getLogs call costs the same as a cheap read.

export function GatewayStatement() {
  return (
    <div className="rounded-[4px] border border-[var(--color-rule)] bg-[var(--color-paper-1)] p-[clamp(1.5rem,4vw,2.25rem)]">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-3 lg:max-w-[44rem]">
          <p className="font-archivo text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-[var(--color-muted)]">
            Hosted Gateway
          </p>
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h3 className="font-archivo text-[var(--text-headline)] font-semibold leading-tight text-[var(--color-ink-strong)]">
              Failband Gateway
            </h3>
            <p className="font-mono text-[1.125rem] text-[var(--color-brick-pressed)]">
              $5 / 1M requests
            </p>
            <span className="font-archivo text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-[var(--color-muted)]">
              flat
            </span>
          </div>
          <p className="font-archivo text-[var(--text-body-ui)] leading-relaxed text-[var(--color-ink)]">
            Point your client at one URL and get the whole band: failover, health
            checks, key rotation, caching, and adaptive{" "}
            <code className="font-mono text-[0.8125rem]">getLogs</code>. Flat per
            request means an{" "}
            <code className="font-mono text-[0.8125rem]">eth_getLogs</code> call
            costs the same as a cheap read, no compute-unit surprises on your bill.
          </p>
        </div>
        <div className="shrink-0">
          <Link href="/gateway" className="btn-press btn-press-secondary" data-variant="secondary">
            Get the Gateway
          </Link>
        </div>
      </div>
    </div>
  );
}
