// components/blog/blog-not-found.tsx
//
// The in-voice not-found state for an unknown /blog/<slug>. Rendered directly by
// the post page when a slug resolves to no post (rather than falling through to
// the framework 404), so the blog keeps its own chrome: the masthead, a calm
// diagnostic line (what happened + what to do), the requested path echoed in
// mono, a link back to the index, and the most recent posts as a way onward.
// In-voice, diagnostic, never a bare framework 404. Feel: "that post is not here,
// here is the way back to the writing that is."

import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { formatPostDate } from "./post-chrome";

export interface RecentPost {
  slug: string;
  title: string;
  date: string;
}

export function BlogNotFound({
  requestedSlug,
  recent,
}: {
  requestedSlug: string;
  recent: RecentPost[];
}) {
  return (
    <div className="max-w-[60ch]">
      {/* Masthead echo so the reader knows where they are. */}
      <p className="font-[var(--font-archivo)] text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-[var(--color-muted)]">
        Field notes
      </p>
      <h1 className="mt-3 font-[var(--font-archivo)] text-[var(--text-headline)] font-bold leading-tight tracking-[-0.01em] text-[var(--color-ink-strong)]">
        That post is not in the band.
      </h1>
      <p className="mt-4 font-serif text-[1.05rem] leading-[1.6] text-[var(--color-ink)]">
        No post answers to that slug. It may have been renamed, or the link that
        sent you here had a typo. Here is the way back to the writing that is
        published.
      </p>

      {/* The requested path echoed in mono, like a console readout. */}
      <div className="mt-5 rounded-[4px] border border-[var(--color-rule)] bg-[var(--color-paper-1)] px-3 py-2">
        <span className="font-[var(--font-archivo)] text-[0.625rem] font-semibold uppercase tracking-[0.08em] text-[var(--color-muted)]">
          Requested path
        </span>
        <p className="mt-1 break-all font-[var(--font-mono)] text-[0.8125rem] text-[var(--color-ink)]">
          /blog/{requestedSlug}
        </p>
      </div>

      <p className="mt-5 font-serif text-[1.05rem] leading-[1.6] text-[var(--color-ink)]">
        <Link href="/blog" className="link-underline-draw font-semibold">
          Browse all posts
        </Link>
        , or pick up one of the most recent teardowns below.
      </p>

      {recent.length > 0 && (
        <ol className="mt-4 divide-y divide-[var(--color-rule)] border-t border-[var(--color-rule)]">
          {recent.map((p) => (
            <li key={p.slug}>
              <Link
                href={`/blog/${p.slug}`}
                className={cn(
                  "block-rule-shift group flex flex-col gap-1 rounded-[4px] px-3 py-3",
                  "focus-visible:outline-2 focus-visible:outline-[var(--color-brick)] focus-visible:outline-offset-2",
                )}
              >
                <span className="font-[var(--font-archivo)] text-[0.95rem] font-semibold leading-snug text-[var(--color-ink-strong)] group-hover:text-[var(--color-brick)]">
                  {p.title}
                </span>
                <time
                  dateTime={p.date}
                  className="font-[var(--font-archivo)] text-[0.6875rem] text-[var(--color-muted)]"
                >
                  {formatPostDate(p.date)}
                </time>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
