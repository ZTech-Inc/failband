// components/blog/post-chrome.tsx
//
// The non-body chrome of a blog post page: the breadcrumb back-link, the article
// header (title + dek + byline + tags), and the article footer (prev/next + the
// onward line). All server-renderable, in the field-manual register: Archivo
// display title, the byline in the stamped label/meta style with a thin rule
// under it, tags as stamped chips linking back to the filtered index. The author
// name links to that founder on /about; the date renders human ("28 October
// 2025"); the reading time renders as "7 min read".

import * as React from "react";
import Link from "next/link";
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react";
import type { BlogPost } from "@/lib/data/types";
import { cn } from "@/lib/utils";

// Human date: "28 October 2025" from an ISO date string. Built locally (no shared
// lib touch); deterministic, locale-fixed to en-GB day-month-year for the
// field-manual feel, computed in UTC so it never shifts by the render timezone.
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
export function formatPostDate(iso: string): string {
  // iso is "YYYY-MM-DD"; parse the parts directly to avoid timezone drift.
  const [y, m, d] = iso.split("-").map((n) => parseInt(n, 10));
  if (!y || !m || !d) return iso;
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

// A stamped tag chip linking to the filtered index (?tag=<tag>).
function TagChip({ tag }: { tag: string }) {
  return (
    <Link
      href={`/blog?tag=${encodeURIComponent(tag)}`}
      className={cn(
        "inline-flex min-h-[28px] items-center rounded-[2px] border border-[var(--color-rule)] bg-[var(--color-paper-1)]",
        "px-2 font-[var(--font-mono)] text-[0.75rem] leading-none text-[var(--color-ink)]",
        "transition-colors duration-[120ms] hover:border-[var(--color-ink)]",
        "focus-visible:outline-2 focus-visible:outline-[var(--color-brick)] focus-visible:outline-offset-2",
      )}
    >
      {tag}
    </Link>
  );
}

/** The quiet breadcrumb back-link at the top of the article. */
export function PostBreadcrumb() {
  return (
    <Link
      href="/blog"
      className={cn(
        "inline-flex items-center gap-1.5 font-[var(--font-archivo)] text-[0.6875rem] font-semibold uppercase tracking-[0.08em]",
        "text-[var(--color-muted)] link-underline-draw",
      )}
    >
      <ArrowLeftIcon className="size-3.5" aria-hidden="true" />
      All posts
    </Link>
  );
}

/** The article header: title, dek, byline (author + date + reading time), tags. */
export function PostHeader({ post }: { post: BlogPost }) {
  return (
    <header className="mb-[var(--space-2)] border-b border-[var(--color-rule)] pb-[var(--space-1)]">
      <h1 className="font-[var(--font-archivo)] text-[var(--text-display)] font-bold leading-[1.05] tracking-[-0.015em] text-[var(--color-ink-strong)]">
        {post.title}
      </h1>
      <p className="mt-4 max-w-[60ch] font-serif text-[clamp(1.05rem,1rem+0.4vw,1.25rem)] leading-[1.5] text-[var(--color-muted)]">
        {post.dek}
      </p>
      {/* Byline: author (links to /about), date, reading time, in the stamped meta
          style; wraps gracefully under the title at narrow widths. */}
      <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1.5 font-[var(--font-archivo)] text-[0.75rem] text-[var(--color-muted)]">
        <Link
          href="/about"
          className="font-semibold text-[var(--color-ink)] link-underline-draw"
        >
          {post.author.name}
        </Link>
        <span aria-hidden="true" className="text-[var(--color-rule)]">
          /
        </span>
        <time dateTime={post.date}>{formatPostDate(post.date)}</time>
        <span aria-hidden="true" className="text-[var(--color-rule)]">
          /
        </span>
        <span className="font-[var(--font-mono)] text-[0.7rem]">{post.readingTime} min read</span>
      </div>
      {post.tags.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {post.tags.map((t) => (
            <TagChip key={t} tag={t} />
          ))}
        </div>
      )}
    </header>
  );
}

// One prev/next link block. `direction` is the stamped label; the title is the
// link target. A disabled-looking inert block when there is no neighbor (the
// edges of the list); but in practice every neighbor resolves to a graceful page,
// so both are usually present.
function PagerLink({
  direction,
  post,
}: {
  direction: "previous" | "next";
  post: BlogPost;
}) {
  const isPrev = direction === "previous";
  return (
    <Link
      href={`/blog/${post.slug}`}
      className={cn(
        "block-rule-shift group flex flex-col gap-1 rounded-[4px] p-4",
        "focus-visible:outline-2 focus-visible:outline-[var(--color-brick)] focus-visible:outline-offset-2",
        isPrev ? "items-start text-left" : "items-end text-right",
      )}
    >
      <span
        className={cn(
          "inline-flex items-center gap-1.5 font-[var(--font-archivo)] text-[0.625rem] font-semibold uppercase tracking-[0.1em]",
          "text-[var(--color-muted)]",
        )}
      >
        {isPrev && <ArrowLeftIcon className="size-3" aria-hidden="true" />}
        {direction}
        {!isPrev && <ArrowRightIcon className="size-3" aria-hidden="true" />}
      </span>
      <span className="font-[var(--font-archivo)] text-[0.95rem] font-semibold leading-snug text-[var(--color-ink-strong)]">
        {post.title}
      </span>
    </Link>
  );
}

/**
 * The article footer: prev/next (following the date-sorted order) and a quiet,
 * in-voice onward line into the product surface the post argues for (verb +
 * object link text, meaningful out of context). Neighbors always resolve to at
 * least a graceful page, so prev/next never points at a 404.
 */
export function PostFooter({
  prev,
  next,
  onward,
}: {
  prev: BlogPost | null;
  next: BlogPost | null;
  onward?: { label: string; href: string };
}) {
  return (
    <footer className="mt-[var(--space-3)] border-t border-[var(--color-rule)] pt-[var(--space-2)]">
      {onward && (
        <p className="mb-[var(--space-2)] font-serif text-[1.05rem] leading-[1.6] text-[var(--color-ink)]">
          Next:{" "}
          <Link href={onward.href} className="link-underline-draw font-semibold">
            {onward.label}
          </Link>
          .
        </p>
      )}
      {(prev || next) && (
        <nav
          aria-label="More posts"
          className="grid grid-cols-1 gap-3 sm:grid-cols-2"
        >
          {/* Newer post on the left ("previous" in reading direction up the list),
              older on the right ("next"). Keep the grid cells stable: if only one
              neighbor exists, it still sits in its column. */}
          <div className="min-w-0">
            {prev ? <PagerLink direction="previous" post={prev} /> : <span aria-hidden className="block" />}
          </div>
          <div className="min-w-0">
            {next ? <PagerLink direction="next" post={next} /> : <span aria-hidden className="block" />}
          </div>
        </nav>
      )}
    </footer>
  );
}
