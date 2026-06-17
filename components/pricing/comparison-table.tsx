import * as React from "react";
import type { ProviderCostRow } from "@/lib/data/types";

// components/pricing/comparison-table.tsx  (slot: pricing.comparison-marks)
//
// A REAL semantic <table>, explicitly NOT a card grid (assignment: "Tables are
// NOT cards"). The honest broadsheet from briefs/pricing.md sections 5.4, 8:
//   columns  Provider/Option | Billing model | Rate | CU basis / notes | As-of
//   stamped tracked-caps column heads, mono figures, 1px hairline rules,
//   the Failband Gateway row carries a quiet stamped FAILBAND tag + a single
//   ochre rule (never a glow / highlight).
//
// Responsive at 375px: the table scrolls horizontally inside an overflow
// container with a sticky first column, so rows stay readable and the grid never
// breaks (briefs/pricing.md 5.4 + responsive-design recommendation). It stays a
// real table, not stacked content cards.
//
// As-of: the data rows carry a combined note; the human-readable as-of per row is
// derived from the brief's provider-economics canon (the seed note stays in the
// CU-basis column verbatim). The footnote restates the honesty line.

// Human "billing model" label per the seed's billingModel token.
const BILLING_LABEL: Record<string, string> = {
  "flat per-M": "Flat per-M",
  "metered CU": "Metered CU",
  "one-time": "One-time",
  monthly: "Monthly",
};

// As-of per row id, from the provider-economics canon (client-decisions +
// briefs/pricing.md section 8). Kept here as presentation so the table can show
// the honest effective date without editing the shared seed.
const AS_OF: Record<string, string> = {
  drpc: "Jun 2, 2025",
  grove: "Promo through 2026",
  goldsky: "2026",
  "failband-gateway": "Current",
  "setup-gig": "2026",
  "dedicated-node": "2026",
  "managed-api": "2026",
};

interface ComparisonTableProps {
  rows: ProviderCostRow[];
}

export function ComparisonTable({ rows }: ComparisonTableProps) {
  return (
    <div>
      <div className="overflow-x-auto rounded-[4px] border border-[var(--color-rule)]">
        <table className="w-full min-w-[44rem] border-collapse text-left">
          <caption className="sr-only">
            Provider and option cost comparison: billing model, rate, compute-unit
            basis, and effective date. The Failband Gateway is the reference row.
          </caption>
          <thead>
            <tr className="border-b border-[var(--color-rule)] bg-[var(--color-paper-1)]">
              <Th sticky>Provider / Option</Th>
              <Th>Billing model</Th>
              <Th align="right">Rate</Th>
              <Th>CU basis / notes</Th>
              <Th>As-of</Th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const ref = row.isReference === true;
              return (
                <tr
                  key={row.id}
                  className="border-b border-[var(--color-rule)] last:border-b-0"
                  style={
                    ref
                      ? { boxShadow: "inset 2px 0 0 0 var(--color-brick)" }
                      : undefined
                  }
                >
                  <th
                    scope="row"
                    className="sticky left-0 z-[1] whitespace-nowrap border-r border-[var(--color-rule)] bg-[var(--color-paper-0)] px-3 py-3 align-top font-mono text-[0.8125rem] text-[var(--color-ink-strong)]"
                  >
                    <span className="flex items-center gap-2">
                      {row.provider}
                      {ref && (
                        <span className="inline-flex items-center rounded-[2px] border border-[var(--color-brick)] px-1.5 py-0.5 font-archivo text-[0.625rem] font-semibold uppercase tracking-[0.08em] text-[var(--color-brick-pressed)]">
                          Failband
                        </span>
                      )}
                    </span>
                  </th>
                  <Td>
                    <span className="font-archivo text-[0.8125rem] text-[var(--color-ink)]">
                      {BILLING_LABEL[row.billingModel] ?? row.billingModel}
                    </span>
                  </Td>
                  <Td align="right">
                    <span className="font-mono text-[0.8125rem] text-[var(--color-ink-strong)]">
                      {row.priceDisplay}
                    </span>
                  </Td>
                  <Td>
                    <span className="font-archivo text-[0.8125rem] leading-snug text-[var(--color-muted)]">
                      {row.note ?? ""}
                    </span>
                  </Td>
                  <Td>
                    <span className="font-mono text-[0.75rem] text-[var(--color-muted)]">
                      {AS_OF[row.id] ?? "2026"}
                    </span>
                  </Td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-3 font-archivo text-[0.75rem] leading-relaxed text-[var(--color-muted)]">
        Rates and provider figures are from published provider pricing and docs,
        effective as of the dates shown. Providers change pricing often, so check
        the source before you commit. The Failband Gateway row is our own flat rate,
        shown as the reference, not a ranking.
      </p>
    </div>
  );
}

function Th({
  children,
  align = "left",
  sticky = false,
}: {
  children: React.ReactNode;
  align?: "left" | "right";
  sticky?: boolean;
}) {
  return (
    <th
      scope="col"
      className={[
        "px-3 py-2.5 font-archivo text-[0.6875rem] font-semibold uppercase tracking-[0.06em] text-[var(--color-muted)]",
        align === "right" ? "text-right" : "text-left",
        sticky
          ? "sticky left-0 z-[2] border-r border-[var(--color-rule)] bg-[var(--color-paper-1)]"
          : "",
      ].join(" ")}
    >
      {children}
    </th>
  );
}

function Td({
  children,
  align = "left",
}: {
  children: React.ReactNode;
  align?: "left" | "right";
}) {
  return (
    <td
      className={[
        "px-3 py-3 align-top",
        align === "right" ? "text-right" : "text-left",
      ].join(" ")}
    >
      {children}
    </td>
  );
}
