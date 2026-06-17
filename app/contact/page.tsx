import type { Metadata } from "next";
import { Suspense } from "react";
import { NavBar } from "@/components/ui/nav-bar";
import { Footer } from "@/components/ui/footer";
import { Container } from "@/components/ui/container";
import { IntakeForm } from "@/components/contact/intake-form";
import { COPY } from "@/components/contact/intake-config";

// app/contact/page.tsx
//
// The scoped engagement intake (briefs/contact.md). A centered, focused PAGE
// (NOT a modal): the warm paper ground, the site nav above and the footer below
// both stay present, and the form is a single measured column centered in the
// viewport. No backdrop dim, no focus trap. The body swaps step panels.
//
// The intake header sits above the stepper and does not change between steps:
// a stamped eyebrow, a plain operational headline naming what this is and what
// happens next, a one-line subhead, and an honesty line about response time.
//
// IntakeForm reads ?tier= via useSearchParams, so it is wrapped in a Suspense
// boundary (Next 16 requirement). The static skeleton matches the form's resting
// shape so there is no layout jump.

export const metadata: Metadata = {
  title: "Start an engagement - Failband",
  description:
    "A scoped, four-step intake for Hardening, Self-Hosted Node and Cost Audit, Reliability on Call, or the Gateway. Tell us what is failing and we will scope it before we reply, within two business days.",
};

export default function ContactPage() {
  return (
    <>
      <NavBar />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        <Container track="default">
          {/* The centered, focused single column (roughly 560 to 640px max, so
              the form reads like a focused sheet, narrower than the docs column). */}
          <div className="mx-auto w-full max-w-[40rem] py-[clamp(2.5rem,6vw,4.5rem)]">
            {/* Intake header (breathing): frames once, recedes, does not change
                between steps. */}
            <header className="mb-[var(--space-2)] flex flex-col gap-[var(--space-0)]">
              <p className="font-archivo text-[0.6875rem] font-semibold uppercase tracking-[0.1em] leading-none text-[var(--color-brick)]">
                {COPY.header.eyebrow}
              </p>
              <h1 className="max-w-[20ch] font-archivo text-[var(--text-headline)] font-bold leading-[1.1] tracking-[-0.005em] text-[var(--color-ink-strong)]">
                {COPY.header.headline}
              </h1>
              <p className="max-w-[58ch] font-archivo text-[var(--text-body-ui)] leading-relaxed text-[var(--color-ink)]">
                {COPY.header.subhead}
              </p>
              <p className="max-w-[58ch] font-archivo text-[0.8125rem] leading-snug text-[var(--color-muted)]">
                {COPY.header.honesty}
              </p>
            </header>

            <Suspense fallback={<IntakeSkeleton />}>
              <IntakeForm />
            </Suspense>
          </div>
        </Container>
      </main>
      <Footer />
    </>
  );
}

// A quiet skeleton matching the resting form shape (stepper row + the panel +
// the footer controls), so the Suspense fallback does not jump the layout.
function IntakeSkeleton() {
  return (
    <div aria-hidden="true" className="flex flex-col gap-[var(--space-2)]">
      <div className="flex items-center gap-2">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex flex-1 items-center gap-2">
            <span className="inline-block size-7 shrink-0 rounded-[2px] border border-[var(--color-rule)] bg-[var(--color-paper-1)]" />
            {i < 3 && <span className="h-px flex-1 bg-[var(--color-rule)]" />}
          </div>
        ))}
      </div>
      <div className="rounded-[4px] border border-[var(--color-rule)] bg-[var(--color-paper-0)] p-[clamp(1.25rem,4vw,2rem)]">
        <div className="flex flex-col gap-3">
          <div className="h-5 w-40 rounded-[2px] bg-[var(--color-paper-1)]" />
          <div className="h-4 w-3/4 rounded-[2px] bg-[var(--color-paper-1)]" />
          <div className="mt-2 flex flex-col gap-2">
            <div className="h-16 rounded-[2px] border border-[var(--color-rule)] bg-[var(--color-paper-1)]" />
            <div className="h-16 rounded-[2px] border border-[var(--color-rule)] bg-[var(--color-paper-1)]" />
          </div>
        </div>
        <div className="mt-[var(--space-1)] flex items-center justify-end border-t border-[var(--color-rule)] pt-[var(--space-1)]">
          <div className="h-[42px] w-24 rounded-[4px] bg-[var(--color-neutral-3)]" />
        </div>
      </div>
    </div>
  );
}
