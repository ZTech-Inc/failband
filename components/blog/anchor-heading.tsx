"use client";

// components/blog/anchor-heading.tsx
//
// An anchored, deep-linkable section heading for the blog reading column. Each
// heading has a hover/focus-revealed `#` affordance and is a deep-link target;
// clicking smooth-scrolls to the section and writes the hash to the URL (so the
// section is copy-pasteable and shareable), and landing with a hash jumps to it.
// Reduced motion: the jump is instant (no smooth scroll). It is a real anchor
// (an `<a href="#id">`) so it works without JS and is keyboard-operable; the
// client island only upgrades the click to a smooth scroll + hash write and adds
// a copy-on-click of the full deep link.
//
// Mirrors the docs HeadingBlock idiom (scroll-mt, the hover `#`, the 2px ochre
// focus ring) so the two long-form surfaces read as one system, in Archivo, ink.

import * as React from "react";
import { cn } from "@/lib/utils";

export function AnchorHeading({
  id,
  text,
  level,
}: {
  id: string;
  text: string;
  level: 2 | 3 | 4;
}) {
  const Tag = (`h${level}` as "h2" | "h3" | "h4");
  const size =
    level === 2
      ? "text-[1.5rem] sm:text-[1.625rem]"
      : level === 3
        ? "text-[1.2rem]"
        : "text-[1.05rem]";

  function handleClick(e: React.MouseEvent<HTMLAnchorElement>) {
    // Let modified clicks (open in new tab, etc.) behave natively.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    const el = document.getElementById(id);
    if (!el) return;
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    // Write the hash without adding a history entry per click.
    if (typeof history !== "undefined" && history.replaceState) {
      history.replaceState(null, "", `#${id}`);
    }
    // Best-effort: copy the full deep link so the reader can paste the section URL.
    try {
      const url = `${window.location.origin}${window.location.pathname}#${id}`;
      void navigator.clipboard?.writeText(url);
    } catch {
      // Clipboard is best-effort here; the scroll + hash already worked.
    }
  }

  return (
    <Tag
      id={id}
      // scroll-mt keeps the anchored heading clear of where the eye expects it
      // when navigated to by hash.
      className={cn(
        "group scroll-mt-24 font-[var(--font-archivo)] font-semibold leading-tight tracking-[-0.005em]",
        "text-[var(--color-ink-strong)]",
        level === 2 ? "mt-[var(--space-3)]" : "mt-[var(--space-2)]",
        "mb-[var(--space-0)]",
        size,
      )}
    >
      <a
        href={`#${id}`}
        onClick={handleClick}
        className="relative no-underline focus-visible:outline-2 focus-visible:outline-[var(--color-brick)] focus-visible:outline-offset-2"
        aria-label={`${text} (copy link to this section)`}
      >
        {text}
        <span
          aria-hidden="true"
          className={cn(
            "ml-2 align-middle font-[var(--font-mono)] text-[0.7em] text-[var(--color-brick)]",
            "opacity-0 transition-opacity duration-[120ms]",
            "group-hover:opacity-100 group-focus-within:opacity-100",
          )}
        >
          #
        </span>
      </a>
    </Tag>
  );
}
