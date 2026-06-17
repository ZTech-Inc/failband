import type { Metadata } from "next";
import Link from "next/link";
import { NavBar } from "@/components/ui/nav-bar";
import { Footer } from "@/components/ui/footer";
import { Container } from "@/components/ui/container";

export const metadata: Metadata = {
  title: "No Route Found - Failband",
  description: "No provider answered for that path.",
};

export default function NotFound() {
  return (
    <>
      <NavBar />
      <main className="flex flex-1 flex-col bg-[var(--color-paper-0)]">
        <Container track="prose">
          {/* Top rule separating this block from the nav */}
          <div className="border-t border-[var(--color-rule)] py-[clamp(4rem,10vw,7rem)]">
            {/* Stamped eyebrow */}
            <p
              className="font-[var(--font-archivo)] text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-[var(--color-muted)] leading-none mb-[clamp(1.25rem,3vw,2rem)]"
              aria-hidden="true"
            >
              404 / No route
            </p>

            {/* Headline */}
            <h1
              className="font-[var(--font-archivo)] text-[clamp(1.5rem,1.1rem+1.6vw,2.25rem)] font-semibold leading-[1.12] tracking-[-0.005em] text-[var(--color-ink-strong)] mb-[clamp(1rem,2.5vw,1.5rem)]"
            >
              This route is not in the band.
            </h1>

            {/* In-voice explanation */}
            <p
              className="font-[var(--font-archivo)] text-[clamp(0.9375rem,0.9rem+0.15vw,1rem)] leading-[1.6] text-[var(--color-muted)] mb-[clamp(0.5rem,1.5vw,0.75rem)]"
            >
              No provider answered for that path. The router checked every registered route and came up empty.
            </p>
            <p
              className="font-[var(--font-archivo)] text-[clamp(0.9375rem,0.9rem+0.15vw,1rem)] leading-[1.6] text-[var(--color-muted)] mb-[clamp(2rem,5vw,3rem)]"
            >
              If you followed a link, it may be stale. Otherwise, check the URL and try one of the paths below.
            </p>

            {/* Ruled divider */}
            <div
              className="border-t border-[var(--color-rule)] mb-[clamp(1.5rem,3.5vw,2.5rem)]"
              aria-hidden="true"
            />

            {/* Navigation options */}
            <nav aria-label="Recovery navigation" className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
              <Link
                href="/"
                className="inline-flex items-center justify-center h-[42px] px-[22px] rounded-[4px] border-transparent bg-[var(--color-brick)] text-[var(--color-paper-0)] font-[var(--font-archivo)] text-[0.6875rem] font-semibold uppercase tracking-[0.06em] leading-none hover:bg-[var(--color-brick-pressed)] active:translate-y-px transition-[background-color,transform] duration-[120ms] [transition-timing-function:cubic-bezier(0.2,0,0,1)] focus-visible:outline-2 focus-visible:outline-[var(--color-brick)] focus-visible:outline-offset-2"
              >
                Back to home
              </Link>
              <Link
                href="/docs"
                className="inline-flex items-center justify-center h-[42px] px-[22px] rounded-[4px] border border-[var(--color-ink)] bg-[var(--color-paper-0)] text-[var(--color-ink)] font-[var(--font-archivo)] text-[0.6875rem] font-semibold uppercase tracking-[0.06em] leading-none hover:bg-[var(--color-paper-1)] active:translate-y-px transition-[background-color,transform] duration-[120ms] [transition-timing-function:cubic-bezier(0.2,0,0,1)] focus-visible:outline-2 focus-visible:outline-[var(--color-brick)] focus-visible:outline-offset-2"
              >
                Read the docs
              </Link>
            </nav>
          </div>
        </Container>
      </main>
      <Footer />
    </>
  );
}
