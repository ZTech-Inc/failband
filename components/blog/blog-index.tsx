"use client";

// components/blog/blog-index.tsx
//
// The blog index: a handbook table-of-contents list of posts with a client-side
// tag filter. Receives the serializable index entries (derived server-side from
// the BlogPost records via getAdapter() and sorted newest-first) as props; holds
// only the active-tag UI state.
//
// Motion (Phase 4.5, everyday layer, Framer m.*):
//   - Post-list entries rise in via whileInView (once, staggered, capped at
//     first 6 so a long list does not cascade forever). After index 5 entries
//     are static (no stagger, no delay). Reduced motion: instant via MotionConfig.
//   - Tag-filter reflow: Framer layout animation on the post list container so
//     items re-flow positionally (FLIP, transform-only). aria-pressed chips.
//   - No entrance animation on masthead (the blog index masthead settles in the
//     page.tsx server wrapper; no client motion on the reading header itself).

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, m } from "framer-motion";
import { useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import { formatPostDate } from "./post-chrome";

export interface BlogIndexEntry {
  slug: string;
  title: string;
  dek: string;
  authorName: string;
  date: string;
  readingTime: number;
  tags: string[];
}

// The stamped meta line under a title: author, date, reading time, tags.
function MetaLine({ entry }: { entry: BlogIndexEntry }) {
  return (
    <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-[var(--font-archivo)] text-[0.6875rem] text-[var(--color-muted)]">
      <span className="font-semibold text-[var(--color-ink)]">{entry.authorName}</span>
      <span aria-hidden="true" className="text-[var(--color-rule)]">/</span>
      <time dateTime={entry.date}>{formatPostDate(entry.date)}</time>
      <span aria-hidden="true" className="text-[var(--color-rule)]">/</span>
      <span className="font-[var(--font-mono)] text-[0.65rem]">{entry.readingTime} min read</span>
      {entry.tags.length > 0 && (
        <>
          <span aria-hidden="true" className="text-[var(--color-rule)]">/</span>
          <span className="flex flex-wrap gap-1.5">
            {entry.tags.map((t) => (
              <span
                key={t}
                className="rounded-[2px] border border-[var(--color-rule)] bg-[var(--color-paper-1)] px-1.5 py-0.5 font-[var(--font-mono)] text-[0.65rem] leading-none text-[var(--color-ink)]"
              >
                {t}
              </span>
            ))}
          </span>
        </>
      )}
    </div>
  );
}

// One index entry: a ruled, asymmetric row. `lead` gives the flagship post a
// slightly larger title. The whole row is `.block-rule-shift`; the title link is
// the primary click target with `.link-underline-draw`.
function Entry({ entry, lead }: { entry: BlogIndexEntry; lead?: boolean }) {
  return (
    <article className="block-rule-shift rounded-[4px] px-[clamp(0.75rem,2vw,1.25rem)] py-[clamp(1rem,2.5vw,1.5rem)]">
      <h2
        className={cn(
          "font-[var(--font-archivo)] font-bold leading-[1.12] tracking-[-0.01em] text-[var(--color-ink-strong)]",
          lead
            ? "text-[clamp(1.5rem,1.2rem+1.4vw,2.1rem)]"
            : "text-[clamp(1.25rem,1.1rem+0.7vw,1.55rem)]",
        )}
      >
        <Link
          href={`/blog/${entry.slug}`}
          className="link-underline-draw text-[var(--color-ink-strong)] hover:text-[var(--color-brick)]"
        >
          {entry.title}
        </Link>
      </h2>
      <p
        className={cn(
          "mt-2 max-w-[64ch] font-serif leading-[1.5] text-[var(--color-muted)]",
          lead ? "text-[1.05rem]" : "text-[0.975rem]",
        )}
      >
        {entry.dek}
      </p>
      <MetaLine entry={entry} />
    </article>
  );
}

// STAGGER CAP: only the first RISE_CAP entries get a whileInView rise animation.
// Entries beyond the cap render statically so a long list does not cascade forever.
const RISE_CAP = 6;

// One animated post-list item: wraps Entry in an m.li that rises in once via
// whileInView (transform + opacity, ease-out-quint, 420ms, staggered by index up
// to RISE_CAP). Also participates in FLIP layout animation when the tag filter
// changes (the m.ol parent is the layout container).
function PostListItem({
  entry,
  index,
  lead,
}: {
  entry: BlogIndexEntry;
  index: number;
  lead: boolean;
}) {
  const animated = index < RISE_CAP;
  if (!animated) {
    // Beyond the cap: no rise, participates in layout FLIP only.
    return (
      <m.li key={entry.slug} layout>
        <Entry entry={entry} lead={lead} />
      </m.li>
    );
  }
  return (
    <m.li
      key={entry.slug}
      layout
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: 0.42,
        ease: [0.22, 1, 0.36, 1],
        delay: index * 0.06,
      }}
    >
      <Entry entry={entry} lead={lead} />
    </m.li>
  );
}

export function BlogIndex({
  entries,
  tags,
  initialTag,
}: {
  entries: BlogIndexEntry[];
  /** The controlled tag set, derived from the union of all posts' tags. */
  tags: string[];
  /** The tag from the URL on first render (?tag=), or null for "All". */
  initialTag: string | null;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Keep the active tag in sync with the URL so a shared ?tag= link lands filtered
  // and Back/Forward work. Treat an unknown tag as "All".
  const urlTag = searchParams.get("tag");
  const active = urlTag && tags.includes(urlTag) ? urlTag : initialTag && tags.includes(initialTag) ? initialTag : null;

  const setTag = React.useCallback(
    (tag: string | null) => {
      const next = tag ? `/blog?tag=${encodeURIComponent(tag)}` : "/blog";
      // scroll: false keeps the reader's position; the list reflows in place.
      router.replace(next, { scroll: false });
    },
    [router],
  );

  const filtered = active ? entries.filter((e) => e.tags.includes(active)) : entries;

  return (
    <div>
      {/* The tag filter: stamped chips. "All" clears; the active chip carries the
          ochre rule + aria-pressed. */}
      <div
        role="group"
        aria-label="Filter posts by tag"
        className="flex flex-wrap items-center gap-2"
      >
        <FilterChip
          label="All"
          selected={active === null}
          onSelect={() => setTag(null)}
        />
        {tags.map((t) => (
          <FilterChip
            key={t}
            label={t}
            mono
            selected={active === t}
            onSelect={() => setTag(active === t ? null : t)}
          />
        ))}
      </div>

      {/* The active-filter line (only when a filter is on). */}
      {active && (
        <p
          className="mt-4 font-[var(--font-archivo)] text-[0.75rem] text-[var(--color-muted)]"
          aria-live="polite"
        >
          Showing posts tagged{" "}
          <span className="font-[var(--font-mono)] text-[var(--color-ink)]">{active}</span>
          {filtered.length > 0 && (
            <>
              {" "}
              <span className="text-[var(--color-rule)]">/</span> {filtered.length} of {entries.length}
            </>
          )}
          .
        </p>
      )}

      {/* The post list, or the in-voice empty line.
          The <ol> itself is a Framer layout container so items FLIP positionally
          when the tag filter changes (transform-only, no layout animation on width/
          height). Each entry rises in once via whileInView; after index 5 no rise
          animation fires so a long list does not cascade for seconds. */}
      {filtered.length > 0 ? (
        <m.ol
          layout
          className="mt-[var(--space-1)] divide-y divide-[var(--color-rule)] border-t border-[var(--color-rule)]"
        >
          <AnimatePresence initial={false} mode="popLayout">
            {filtered.map((entry, i) => (
              <PostListItem
                key={entry.slug}
                entry={entry}
                index={i}
                lead={!active && i === 0}
              />
            ))}
          </AnimatePresence>
        </m.ol>
      ) : (
        <EmptyState total={entries.length} tag={active} onClear={() => setTag(null)} onPick={setTag} />
      )}
    </div>
  );
}

// A single filter chip: a real <button>, `.chip-select`, `aria-pressed`. The
// active chip carries a persistent 1px ochre rule (the design system's "a single
// rule appearing", not a fill) plus the press/hover from `.chip-select`.
function FilterChip({
  label,
  selected,
  onSelect,
  mono,
}: {
  label: string;
  selected: boolean;
  onSelect: () => void;
  mono?: boolean;
}) {
  // The mono tag chips read in canon casing (failover, getLogs), so override the
  // class's uppercase + Archivo (wins deterministically via inline style). The
  // "All" chip keeps the class default (stamped uppercase Archivo label).
  const monoStyle: React.CSSProperties = mono
    ? { fontFamily: "var(--font-mono), monospace", textTransform: "none", letterSpacing: "0" }
    : {};

  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={cn("chip-select text-[0.78rem]")}
      style={monoStyle}
    >
      {label}
    </button>
  );
}

// The empty state: a calm in-voice line (acknowledge + value + action), with the
// suggested tags as real filter actions and a clear-filter action. Never a blank.
function EmptyState({
  total,
  tag,
  onClear,
  onPick,
}: {
  total: number;
  tag: string | null;
  onClear: () => void;
  onPick: (tag: string) => void;
}) {
  return (
    <div className="mt-[var(--space-1)] rounded-[4px] border border-[var(--color-rule)] bg-[var(--color-paper-1)] p-[clamp(1.25rem,4vw,2rem)]">
      <p className="font-serif text-[1.05rem] leading-[1.6] text-[var(--color-ink)]">
        No posts tagged{" "}
        <span className="font-[var(--font-mono)] text-[0.9em]">{tag}</span> yet.
      </p>
      <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-2 font-[var(--font-archivo)] text-[0.8125rem] text-[var(--color-muted)]">
        <button type="button" onClick={onClear} className="link-underline-draw font-semibold">
          Browse all {total} posts
        </button>
        <span aria-hidden="true" className="text-[var(--color-rule)]">/</span>
        <span>or try</span>
        <button type="button" onClick={() => onPick("failover")} className="link-underline-draw font-[var(--font-mono)]">
          failover
        </button>
        <span aria-hidden="true" className="text-[var(--color-rule)]">·</span>
        <button type="button" onClick={() => onPick("cost")} className="link-underline-draw font-[var(--font-mono)]">
          cost
        </button>
      </p>
    </div>
  );
}
