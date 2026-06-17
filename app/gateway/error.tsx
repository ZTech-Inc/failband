"use client";

import * as React from "react";
import Link from "next/link";
import { NavBar } from "@/components/ui/nav-bar";
import { Footer } from "@/components/ui/footer";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { Button } from "@/components/ui/button";
import { PreviewError } from "@/components/gateway/dashboard-preview";

// Route-scoped error boundary for /gateway (briefs/gateway.md section 6 state 4).
// If producing the dashboard-preview snapshot (or any server work on the page)
// throws, this renders an in-voice diagnostic in the field-manual register and the
// dark PreviewError instrument (which keeps the panel chrome and the legend so it
// still reads as the instrument), with the /status console as the honest fallback.
// Reads like a straight operational note, not a generic "Something went wrong".

export default function GatewayError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    console.error("[gateway] render error:", error);
  }, [error]);

  return (
    <>
      <NavBar activeLabel="Gateway" />
      <main className="flex-1">
        <Container track="wide">
          <Section ruled={false} eyebrow="Gateway / Hosted">
            <div className="flex max-w-[60ch] flex-col gap-[var(--space-1)]">
              <h1 className="font-archivo text-[var(--text-headline)] font-semibold leading-tight text-[var(--color-ink-strong)]">
                The Gateway page could not load its preview just now.
              </h1>
              <p className="font-archivo text-[var(--text-body-ui)] leading-relaxed text-[var(--color-ink)]">
                This is the marketing page, not your endpoint, so nothing of yours is
                affected. The live band is always on the status console, and you can
                retry this page.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Button onClick={reset} variant="primary" size="lg">
                  Retry the page
                </Button>
                <Button render={<Link href="/status" />} variant="secondary" size="lg">
                  See the live status
                </Button>
              </div>
            </div>

            <div className="mt-[var(--space-2)]">
              <PreviewError />
            </div>
          </Section>
        </Container>
      </main>
      <Footer />
    </>
  );
}
