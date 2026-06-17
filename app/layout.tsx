import type { Metadata } from "next";
import "./globals.css";
import { Archivo, Source_Serif_4, JetBrains_Mono } from "next/font/google";
import { cn } from "@/lib/utils";
import { MotionProvider } from "@/components/motion-provider";

// Archivo: display + UI workhorse. Machined grotesque cut for signage and small-space data.
// Carries every headline, all marketing body copy, nav, labels, and stamped microtype.
const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

// Source Serif 4: docs and blog reading body. The "Ruled" voice.
// A workmanlike bracketed text serif that signals "reliability handbook, not SaaS landing page."
// Opt-in via .font-serif or the `body` typography role; Archivo is the default body.
const sourceSerif4 = Source_Serif_4({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
  weight: ["400", "600"],
  style: ["normal", "italic"],
});

// JetBrains Mono: code and data only. The "Machined" data voice.
// Scoped strictly to code blocks, provider names, block heights, CU costs, error strings.
// Never the body, never a headline affectation.
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "Failband - RPC Resilience Kit",
  description:
    "Multi-provider RPC failover, key rotation, adaptive getLogs chunking, and resumable backfills for EVM and Solana backends.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={cn(
        "h-full",
        archivo.variable,
        sourceSerif4.variable,
        jetbrainsMono.variable
      )}
    >
      <body className="min-h-full flex flex-col antialiased font-archivo bg-paper-0 text-ink">
        {/* Global skip-navigation link: visually hidden until focused, then surfaces
            above the nav bar. Targets #main on marketing pages and #docs-content in
            the docs shell (each shell provides its own #docs-content skip-link too,
            so keyboard users get the closest target). WCAG 2.4.1. */}
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-[60] focus:rounded-[4px] focus:border focus:border-[var(--color-ink)] focus:bg-[var(--color-paper-0)] focus:px-3 focus:py-2 focus:font-[var(--font-archivo)] focus:text-[0.8125rem] focus:text-[var(--color-ink)]"
        >
          Skip to content
        </a>
        {/* One shared Framer Motion LazyMotion provider for the whole app so the
            everyday-motion layer uses the lightweight `m.*` components without
            re-adding the provider per page (motion-plan Phase 4.5 shared infra). */}
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
