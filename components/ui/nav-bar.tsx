"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { MenuIcon, XIcon } from "lucide-react";
import { cn } from "@/lib/utils";


// NavBar: the site navigation, shared across all light-brand surfaces.
//
// Design canon:
//   - Archivo body-ui, ink on paper-0
//   - Brand mark in ochre (brick)
//   - Active/hover: a single 1px ochre rule beneath the link (never a pill or fill)
//   - Primary CTA: ochre "Start an engagement" (uses .btn-press from globals.css)
//   - Secondary CTA: quiet "Docs" link
//   - Mobile: stamped menu control opening a full-height sheet (never an anchored popover)
//   - Touch targets >= 44px (client-decisions section 8)
//
// On /status (dark operator surface): the build applies `.dark` to the page wrapper,
// so nav-bar will inherit dk-* tokens automatically.

const NAV_LINKS = [
  { label: "Library", href: "/library" },
  { label: "Playground", href: "/playground" },
  { label: "Gateway", href: "/gateway" },
  { label: "Status", href: "/status" },
  { label: "Pricing", href: "/pricing" },
  { label: "Docs", href: "/docs" },
  { label: "Blog", href: "/blog" },
  { label: "About", href: "/about" },
] as const;

interface NavLinkProps {
  href: string;
  label: string;
  active: boolean;
  onClick?: () => void;
  mobile?: boolean;
}

function NavLink({ href, label, active, onClick, mobile }: NavLinkProps) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={cn(
        "relative inline-flex items-center",
        "font-[var(--font-archivo)] text-[0.8125rem] font-medium leading-none",
        "text-[var(--color-ink)] dark:text-[var(--color-dk-text)]",
        "transition-colors duration-[120ms]",
        "focus-visible:outline-2 focus-visible:outline-[var(--color-brick)] focus-visible:outline-offset-2",
        // Hover underline draw via ::after
        "nav-rule",
        // Active: pre-drawn ochre rule
        active && "after:scale-x-100 after:bg-[var(--color-brick)]",
        // Mobile layout: full-width, taller touch target
        mobile
          ? "w-full py-3 text-[1rem]"
          : "py-[0.5625rem] min-h-[2.75rem] items-center"
      )}
    >
      {label}
    </Link>
  );
}

interface NavBarProps {
  /** Current active route label (pass the label string, e.g. "About"). */
  activeLabel?: string;
}

function NavBar({ activeLabel }: NavBarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  // Derive active state from href unless activeLabel is provided
  function isActive(href: string): boolean {
    if (activeLabel) {
      return NAV_LINKS.some((l) => l.href === href && l.label === activeLabel);
    }
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  }

  return (
    <header
      data-slot="nav-bar"
      className={cn(
        "relative z-40 w-full",
        "bg-[var(--color-paper-0)] dark:bg-[var(--color-dk-ground)]",
        "border-b border-[var(--color-rule)] dark:border-[var(--color-dk-grid)]"
      )}
    >
      <div className="mx-auto flex h-14 max-w-[90rem] items-center justify-between px-[clamp(1rem,5vw,4rem)]">
        {/* Brand mark */}
        <Link
          href="/"
          className={cn(
            "flex items-center gap-2",
            "font-[var(--font-archivo)] text-[0.9375rem] font-semibold uppercase tracking-[0.04em] leading-none",
            "text-[var(--color-brick)]",
            "focus-visible:outline-2 focus-visible:outline-[var(--color-brick)] focus-visible:outline-offset-2"
          )}
          aria-label="Failband home"
        >
          Failband
        </Link>

        {/* Desktop nav */}
        <nav
          aria-label="Site navigation"
          className="hidden md:flex md:items-center md:gap-6"
        >
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.href}
              href={link.href}
              label={link.label}
              active={isActive(link.href)}
            />
          ))}
        </nav>

        {/* Desktop CTAs */}
        <div className="hidden md:flex md:items-center md:gap-2">
          <Link
            href="/docs"
            className={cn(
              "inline-flex items-center justify-center h-[34px] px-4 py-2",
              "font-[var(--font-archivo)] text-[0.625rem] font-semibold uppercase tracking-[0.06em] leading-none",
              "rounded-[4px] border border-transparent",
              "bg-transparent text-[var(--color-ink)] dark:text-[var(--color-dk-text)]",
              "hover:bg-[var(--color-paper-1)]",
              "focus-visible:outline-2 focus-visible:outline-[var(--color-brick)] focus-visible:outline-offset-2",
              "transition-[background-color] duration-[120ms]"
            )}
          >
            Docs
          </Link>
          <Link
            href="/contact"
            className={cn(
              "inline-flex items-center justify-center h-[34px] px-4 py-2",
              "font-[var(--font-archivo)] text-[0.625rem] font-semibold uppercase tracking-[0.06em] leading-none",
              "rounded-[4px] border border-transparent",
              "bg-[var(--color-brick)] text-[var(--color-paper-0)]",
              "hover:bg-[var(--color-brick-pressed)]",
              "focus-visible:outline-2 focus-visible:outline-[var(--color-brick)] focus-visible:outline-offset-2",
              "transition-[background-color] duration-[120ms]"
            )}
          >
            Start an engagement
          </Link>
        </div>

        {/* Mobile: menu trigger */}
        <div className="flex items-center md:hidden">
          <DialogPrimitive.Root open={mobileOpen} onOpenChange={setMobileOpen}>
            <DialogPrimitive.Trigger
              className={cn(
                "inline-flex items-center justify-center",
                "size-11 rounded-[4px]",
                "text-[var(--color-ink)] dark:text-[var(--color-dk-text)]",
                "hover:bg-[var(--color-paper-1)] dark:hover:bg-[var(--color-dk-panel)]",
                "transition-colors duration-[120ms]",
                "focus-visible:outline-2 focus-visible:outline-[var(--color-brick)] focus-visible:outline-offset-2"
              )}
              aria-label="Open site menu"
            >
              <MenuIcon className="size-5" />
            </DialogPrimitive.Trigger>

            <DialogPrimitive.Portal>
              {/* Backdrop: subtle dim */}
              <DialogPrimitive.Backdrop
                className={cn(
                  "fixed inset-0 z-50",
                  "bg-[var(--color-ink)]/20",
                  "opacity-0 transition-opacity duration-[200ms]",
                  "data-[open]:opacity-100",
                  "motion-reduce:transition-none"
                )}
              />
              {/* Full-height sheet (never an anchored popover) */}
              <DialogPrimitive.Popup
                className={cn(
                  "fixed inset-y-0 right-0 z-50",
                  "w-full max-w-[min(100vw,24rem)]",
                  "flex flex-col",
                  "bg-[var(--color-paper-0)] dark:bg-[var(--color-dk-ground)]",
                  "border-l border-[var(--color-rule)] dark:border-[var(--color-dk-grid)]",
                  "opacity-0 translate-x-4 transition-[opacity,transform] duration-[200ms] [transition-timing-function:cubic-bezier(0.2,0,0,1)]",
                  "data-[open]:opacity-100 data-[open]:translate-x-0",
                  "motion-reduce:transition-none",
                  "outline-none"
                )}
              >
                {/* Sheet header */}
                <div className="flex items-center justify-between px-5 py-3 border-b border-[var(--color-rule)] dark:border-[var(--color-dk-grid)]">
                  <Link
                    href="/"
                    onClick={() => setMobileOpen(false)}
                    className="font-[var(--font-archivo)] text-[0.9375rem] font-semibold uppercase tracking-[0.04em] text-[var(--color-brick)]"
                  >
                    Failband
                  </Link>
                  <DialogPrimitive.Close
                    className={cn(
                      "inline-flex items-center justify-center size-11 rounded-[4px]",
                      "text-[var(--color-muted)] hover:text-[var(--color-ink)]",
                      "hover:bg-[var(--color-paper-1)] dark:hover:bg-[var(--color-dk-panel)]",
                      "transition-colors duration-[120ms]",
                      "focus-visible:outline-2 focus-visible:outline-[var(--color-brick)] focus-visible:outline-offset-2"
                    )}
                    aria-label="Close menu"
                  >
                    <XIcon className="size-5" />
                  </DialogPrimitive.Close>
                </div>

                {/* Sheet nav links */}
                <nav
                  aria-label="Mobile site navigation"
                  className="flex flex-col gap-0 px-5 py-4 flex-1 overflow-y-auto"
                >
                  {NAV_LINKS.map((link) => (
                    <NavLink
                      key={link.href}
                      href={link.href}
                      label={link.label}
                      active={isActive(link.href)}
                      onClick={() => setMobileOpen(false)}
                      mobile
                    />
                  ))}
                </nav>

                {/* Sheet footer CTAs */}
                <div className="flex flex-col gap-2 px-5 py-4 border-t border-[var(--color-rule)] dark:border-[var(--color-dk-grid)]">
                  <Link
                    href="/docs"
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "inline-flex w-full items-center justify-center h-[42px] px-[22px]",
                      "font-[var(--font-archivo)] text-[0.6875rem] font-semibold uppercase tracking-[0.06em] leading-none",
                      "rounded-[4px] border border-[var(--color-ink)]",
                      "bg-[var(--color-paper-0)] text-[var(--color-ink)]",
                      "hover:bg-[var(--color-paper-1)]",
                      "focus-visible:outline-2 focus-visible:outline-[var(--color-brick)] focus-visible:outline-offset-2",
                      "transition-[background-color] duration-[120ms]"
                    )}
                  >
                    Read the docs
                  </Link>
                  <Link
                    href="/contact"
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "inline-flex w-full items-center justify-center h-[42px] px-[22px]",
                      "font-[var(--font-archivo)] text-[0.6875rem] font-semibold uppercase tracking-[0.06em] leading-none",
                      "rounded-[4px] border border-transparent",
                      "bg-[var(--color-brick)] text-[var(--color-paper-0)]",
                      "hover:bg-[var(--color-brick-pressed)]",
                      "focus-visible:outline-2 focus-visible:outline-[var(--color-brick)] focus-visible:outline-offset-2",
                      "transition-[background-color] duration-[120ms]"
                    )}
                  >
                    Start an engagement
                  </Link>
                </div>
              </DialogPrimitive.Popup>
            </DialogPrimitive.Portal>
          </DialogPrimitive.Root>
        </div>
      </div>
    </header>
  );
}

export { NavBar };
export type { NavBarProps };
