import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

// Footer: the shared ruled footer shell.
//
// Design canon:
//   - Ruled, structured, never a social-vanity chrome
//   - The four-founder studio line (Failband Labs, registered in Tallinn)
//   - Nav columns: Product / Docs / Company
//   - MIT / OSS note for the library
//   - Hairline 1px rule dividers, Archivo body-ui, muted text for secondary
//   - No glow, no shadow (Hairline-Not-Shadow rule)

const FOOTER_COLUMNS = [
  {
    label: "Product",
    links: [
      { label: "Library", href: "/library" },
      { label: "Playground", href: "/playground" },
      { label: "Gateway", href: "/gateway" },
      { label: "Pricing", href: "/pricing" },
    ],
  },
  {
    label: "Docs",
    links: [
      { label: "Quickstart", href: "/docs/quickstart" },
      { label: "ethers.js", href: "/docs/ethers" },
      { label: "Adaptive getLogs", href: "/docs/getlogs" },
      { label: "Self-hosted node", href: "/docs/self-host" },
      { label: "API reference", href: "/docs/reference" },
    ],
  },
  {
    label: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Blog", href: "/blog" },
      { label: "Status", href: "/status" },
      { label: "Start an engagement", href: "/contact" },
    ],
  },
] as const;

function Footer({ className }: { className?: string }) {
  return (
    <footer
      data-slot="footer"
      className={cn(
        "mt-auto w-full",
        "border-t border-[var(--color-rule)] dark:border-[var(--color-dk-grid)]",
        "bg-[var(--color-paper-1)] dark:bg-[var(--color-dk-ground)]",
        className
      )}
    >
      <div className="mx-auto max-w-[90rem] px-[clamp(1rem,5vw,4rem)] py-[clamp(2.5rem,5vw,4rem)]">
        {/* Upper: brand + nav columns */}
        <div className="grid grid-cols-2 gap-x-8 gap-y-10 md:grid-cols-4">
          {/* Brand column */}
          <div className="col-span-2 md:col-span-1">
            <Link
              href="/"
              className={cn(
                "inline-block font-[var(--font-archivo)] text-[0.9375rem] font-semibold uppercase tracking-[0.04em] leading-none",
                "text-[var(--color-brick)]",
                "mb-3",
                "focus-visible:outline-2 focus-visible:outline-[var(--color-brick)] focus-visible:outline-offset-2"
              )}
            >
              Failband
            </Link>
            <p className="text-[0.8125rem] leading-relaxed text-[var(--color-muted)] dark:text-[var(--color-dk-muted)] max-w-[18ch]">
              RPC resilience for EVM and Solana backends.
            </p>
          </div>

          {/* Nav columns */}
          {FOOTER_COLUMNS.map((col) => (
            <div key={col.label}>
              <p
                className={cn(
                  "font-[var(--font-archivo)] text-[0.625rem] font-semibold uppercase tracking-[0.1em] leading-none",
                  "text-[var(--color-muted)] dark:text-[var(--color-dk-muted)]",
                  "mb-3"
                )}
              >
                {col.label}
              </p>
              <ul className="flex flex-col gap-2" role="list">
                {col.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className={cn(
                        "text-[0.8125rem] leading-none",
                        "text-[var(--color-ink)] dark:text-[var(--color-dk-text)]",
                        "link-underline-draw",
                        "focus-visible:outline-2 focus-visible:outline-[var(--color-brick)] focus-visible:outline-offset-2"
                      )}
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Ruled divider */}
        <div
          className="my-[clamp(1.5rem,3vw,2.5rem)] border-t border-[var(--color-rule)] dark:border-[var(--color-dk-grid)]"
          aria-hidden="true"
        />

        {/* Lower: studio line + MIT note */}
        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
          <p className="text-[0.75rem] text-[var(--color-muted)] dark:text-[var(--color-dk-muted)]">
            Failband Labs, registered in Tallinn. A four-person infrastructure studio.
          </p>
          <p className="text-[0.75rem] text-[var(--color-muted)] dark:text-[var(--color-dk-muted)]">
            The{" "}
            <code className="font-[var(--font-mono)] text-[0.6875rem] text-[var(--color-ink)] dark:text-[var(--color-dk-text)]">
              failband
            </code>{" "}
            library is MIT-licensed and free.
          </p>
        </div>
      </div>
    </footer>
  );
}

export { Footer };
