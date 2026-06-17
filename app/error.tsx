"use client";

import { useEffect } from "react";
import { NavBar } from "@/components/ui/nav-bar";
import { Footer } from "@/components/ui/footer";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";

// Failband error boundary.
// Shown when an unhandled exception escapes a route segment.
// Keeps NavBar and Footer for orientation; never leaks a stack trace.
// Logs to console only (swap for a real error reporter in production).

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Replace with a real error-reporting service (Sentry, etc.) in production.
    console.error("[Failband] unhandled error:", error);
  }, [error]);

  return (
    <>
      <NavBar />
      <main className="flex flex-1 flex-col bg-[var(--color-paper-0)]">
        <Container track="prose">
          {/* Top rule separating this block from the nav */}
          <div className="border-t border-[var(--color-rule)] py-[clamp(4rem,10vw,7rem)]">
            {/* Stamped eyebrow */}
            <p
              className="font-[var(--font-archivo)] text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-[var(--color-signal-red)] leading-none mb-[clamp(1.25rem,3vw,2rem)]"
              aria-hidden="true"
            >
              Error / Request failed
            </p>

            {/* Headline */}
            <h1
              className="font-[var(--font-archivo)] text-[clamp(1.5rem,1.1rem+1.6vw,2.25rem)] font-semibold leading-[1.12] tracking-[-0.005em] text-[var(--color-ink-strong)] mb-[clamp(1rem,2.5vw,1.5rem)]"
            >
              Something failed on our side.
            </h1>

            {/* In-voice explanation */}
            <p
              className="font-[var(--font-archivo)] text-[clamp(0.9375rem,0.9rem+0.15vw,1rem)] leading-[1.6] text-[var(--color-muted)] mb-[clamp(0.5rem,1.5vw,0.75rem)]"
            >
              The error has been logged. Most failures here are transient: a slow upstream response, a cold cache, or a momentary routing miss.
            </p>
            <p
              className="font-[var(--font-archivo)] text-[clamp(0.9375rem,0.9rem+0.15vw,1rem)] leading-[1.6] text-[var(--color-muted)] mb-[clamp(2rem,5vw,3rem)]"
            >
              Retrying from the same point usually resolves it. If the problem persists, reach out and we will investigate.
            </p>

            {/* Ruled divider */}
            <div
              className="border-t border-[var(--color-rule)] mb-[clamp(1.5rem,3.5vw,2.5rem)]"
              aria-hidden="true"
            />

            {/* Actions */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
              <Button
                variant="primary"
                size="default"
                onClick={reset}
                type="button"
              >
                Retry
              </Button>
              <Button
                variant="secondary"
                size="default"
                onClick={() => { window.location.href = "/"; }}
                type="button"
              >
                Back to home
              </Button>
            </div>
          </div>
        </Container>
      </main>
      <Footer />
    </>
  );
}
