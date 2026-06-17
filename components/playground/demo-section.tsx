// components/playground/demo-section.tsx
//
// A numbered demo section wrapper for the Playground: a stamped section number,
// a plain operational headline, a short orientation line, and the demo body.
// Field-manual rhythm: numbered, ruled, breathing light chrome around the dark
// instrument. Used for both demo 01 and demo 02.

import * as React from "react";
import { cn } from "@/lib/utils";

export function DemoSection({
  number,
  title,
  intro,
  children,
  className,
}: {
  number: string;
  title: string;
  intro: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("border-t border-[var(--color-rule)] py-[clamp(2.5rem,5vw,4rem)]", className)} aria-labelledby={`demo-${number}-title`}>
      <div className="mb-[var(--space-2)] flex flex-col gap-[var(--space-0)] sm:flex-row sm:items-baseline sm:gap-[var(--space-2)]">
        <span
          aria-hidden="true"
          className="font-[var(--font-archivo)] text-[var(--text-headline)] font-bold leading-none text-[var(--color-neutral-3)]"
          style={{ fontVariantNumeric: "tabular-nums" }}
        >
          {number}
        </span>
        <div className="flex max-w-[60ch] flex-col gap-2">
          <h2 id={`demo-${number}-title`} className="font-[var(--font-archivo)] text-[var(--text-headline)] font-semibold leading-tight tracking-[-0.005em] text-[var(--color-ink-strong)]">
            {title}
          </h2>
          <p className="font-[var(--font-archivo)] text-[var(--text-body-ui)] leading-relaxed text-[var(--color-muted)]">{intro}</p>
        </div>
      </div>
      {children}
    </section>
  );
}
