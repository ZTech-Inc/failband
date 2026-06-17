"use client";

// components/docs/docs-shell.tsx
//
// The persistent docs SHELL: the three-zone, code-first frame every doc page is
// rendered inside (briefs/docs.md section 5). It is a client component because it
// owns the interactive chrome: the client-side search filter, scroll-spy, the
// mobile slide-in nav, and the keyboard shortcuts. The reading column itself
// (DocArticle) is server-rendered and passed in as `children`, so the heavy,
// copy-bearing content stays out of the client bundle; only the chrome hydrates.
//
// Motion (Phase 4.5, everyday layer, Framer m.*):
//   - Search results: AnimatePresence + m.li fade/translate so items never pop in.
//   - Left-nav group expand/collapse: CSS grid-template-rows (see globals.css
//     .disclosure-wrapper / .disclosure-inner). No Framer needed; the CSS handles it.
//   - Smooth anchor scroll on heading links: handled in anchor-heading.tsx (respects
//     prefers-reduced-motion). Nothing to add here.
// No entrance choreography on reading content (docs plan spec).

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, m } from "framer-motion";
import { ChevronRightIcon, MenuIcon, SearchIcon, XIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SearchEntry, SectionAnchor, PagerRef } from "./docs-model";

interface DocsShellProps {
  /** Ordered nav groups, already flattened-friendly for the left column. */
  groups: { label: string; items: { slug: string; title: string; href: string; inProgress: boolean }[] }[];
  /** The search index over every routed page. */
  searchIndex: SearchEntry[];
  /** The current page slug ("" for the index). */
  currentSlug: string;
  /** Section anchors of the current page (for the rail + scroll-spy). */
  sections: SectionAnchor[];
  /** Prev/next pager refs. */
  prev: PagerRef | null;
  next: PagerRef | null;
  /** The server-rendered reading column. */
  children: React.ReactNode;
}

// Does a nav-item's route match the current page? (Anchor items belong to a page.)
function itemRoute(slug: string): string {
  return slug.split("#")[0];
}

export function DocsShell({
  groups,
  searchIndex,
  currentSlug,
  sections,
  prev,
  next,
  children,
}: DocsShellProps) {
  const [query, setQuery] = React.useState("");
  const [activeId, setActiveId] = React.useState<string | null>(sections[0]?.id ?? null);
  const [mobileNavOpen, setMobileNavOpen] = React.useState(false);
  const [railOpen, setRailOpen] = React.useState(false);
  const searchRef = React.useRef<HTMLInputElement>(null);
  const [highlightRaw, setHighlightRaw] = React.useState(0);

  // --- Search filtering (client-side, instant) ---
  const q = query.trim().toLowerCase();
  const filtered = React.useMemo(() => {
    if (!q) return null; // null = show full grouped nav
    return searchIndex.filter((e) => e.haystack.includes(q));
  }, [q, searchIndex]);

  // Clamp the highlighted result to the current result set during render (rather
  // than resetting via an effect): a shorter result list never points off its end.
  const highlight = filtered ? Math.min(highlightRaw, Math.max(filtered.length - 1, 0)) : 0;

  // Reset the highlight to the top result whenever the query text changes.
  const setQueryAndReset = React.useCallback((v: string) => {
    setQuery(v);
    setHighlightRaw(0);
  }, []);

  // --- Global keyboard shortcuts: `/` and Cmd/Ctrl-K focus search ---
  React.useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      const typingElsewhere =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);
      if ((e.key === "/" && !typingElsewhere) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k")) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // --- Scroll-spy: highlight the section currently in view ---
  React.useEffect(() => {
    if (sections.length === 0) return;
    const els = sections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => el !== null);
    if (els.length === 0) return;

    const visible = new Map<string, number>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.set(entry.target.id, entry.intersectionRatio);
          else visible.delete(entry.target.id);
        }
        // Pick the topmost section among those in view; if none, keep the last.
        if (visible.size > 0) {
          const inOrder = sections.map((s) => s.id).filter((id) => visible.has(id));
          if (inOrder[0]) setActiveId(inOrder[0]);
        }
      },
      // Fire a touch before a heading reaches the top, and treat the upper third
      // of the viewport as "current" so the active item tracks reading position.
      { rootMargin: "-12% 0px -70% 0px", threshold: [0, 1] },
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [sections]);

  // --- Mobile nav: focus management, focus trap, and Escape ---
  // (The panel only renders while open and unmounts on navigation, so closing on
  // route change is handled by the unmount, not a separate setState effect.)
  const panelRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  React.useEffect(() => {
    if (!mobileNavOpen) return;
    const trigger = triggerRef.current; // captured for cleanup
    const prevActive = document.activeElement as HTMLElement | null;

    // Collect all keyboard-focusable elements inside the panel.
    function getFocusable(): HTMLElement[] {
      if (!panelRef.current) return [];
      return Array.from(
        panelRef.current.querySelectorAll<HTMLElement>(
          'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])',
        ),
      ).filter((el) => !el.hasAttribute("disabled") && el.tabIndex !== -1);
    }

    // Move focus into the panel (first focusable element).
    const focusable = getFocusable();
    (focusable[0] ?? panelRef.current)?.focus();

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        setMobileNavOpen(false);
        return;
      }
      // Trap Tab / Shift+Tab inside the panel.
      if (e.key === "Tab") {
        const items = getFocusable();
        if (items.length === 0) {
          e.preventDefault();
          return;
        }
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey) {
          // Shift+Tab: if focus is on the first element, wrap to the last.
          if (document.activeElement === first) {
            e.preventDefault();
            last.focus();
          }
        } else {
          // Tab: if focus is on the last element, wrap to the first.
          if (document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    }
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      // Restore focus to the trigger (or the previously focused element as fallback).
      (trigger ?? prevActive)?.focus();
    };
  }, [mobileNavOpen]);

  function onSearchKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Escape") {
      if (query) {
        setQueryAndReset("");
      } else {
        searchRef.current?.blur();
      }
      return;
    }
    if (!filtered || filtered.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightRaw(Math.min(highlight + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightRaw(Math.max(highlight - 1, 0));
    } else if (e.key === "Enter") {
      const target = filtered[highlight];
      if (target) window.location.href = target.href;
    }
  }

  const navList = (
    <DocsNavList
      groups={groups}
      filtered={filtered}
      query={query}
      currentSlug={currentSlug}
      activeId={activeId}
      highlight={highlight}
    />
  );

  return (
    <div className="border-t border-[var(--color-rule)]">
      {/* Skip-link: first in tab order, jumps past the nav to the reading column. */}
      <a
        href="#docs-content"
        className={cn(
          "sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50",
          "focus:rounded-[4px] focus:border focus:border-[var(--color-ink)] focus:bg-[var(--color-paper-0)]",
          "focus:px-3 focus:py-2 focus:font-[var(--font-archivo)] focus:text-[0.8125rem] focus:text-[var(--color-ink)]",
        )}
      >
        Skip to content
      </a>

      <div className="mx-auto flex w-full max-w-[90rem] gap-0 px-[clamp(1rem,5vw,4rem)]">
        {/* ---- LEFT: persistent grouped nav (wide + mid) ---- */}
        <aside
          aria-label="Documentation navigation"
          className={cn(
            "hidden lg:block",
            "w-[15.5rem] shrink-0 border-r border-[var(--color-rule)] pr-6",
          )}
        >
          <div className="sticky top-0 max-h-screen overflow-y-auto py-[var(--space-2)]">
            <SearchBox
              ref={searchRef}
              value={query}
              onChange={setQueryAndReset}
              onKeyDown={onSearchKeyDown}
            />
            <nav className="mt-4" aria-label="Documentation pages">
              {navList}
            </nav>
          </div>
        </aside>

        {/* ---- CENTER: reading column + mobile controls + pager ---- */}
        <div className="min-w-0 flex-1 py-[var(--space-2)] lg:px-[clamp(1.5rem,3vw,3rem)]">
          {/* Mobile bar: menu trigger (opens left-nav sheet) + "On this page" toggle */}
          <div className="mb-4 flex items-center justify-between gap-2 lg:hidden">
            <button
              ref={triggerRef}
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className={cn(
                "inline-flex h-11 items-center gap-2 rounded-[4px] border border-[var(--color-rule)] px-3",
                "font-[var(--font-archivo)] text-[0.6875rem] font-semibold uppercase tracking-[0.06em] text-[var(--color-ink)]",
                "hover:border-[var(--color-ink)] transition-colors duration-[120ms]",
                "focus-visible:outline-2 focus-visible:outline-[var(--color-brick)] focus-visible:outline-offset-2",
              )}
              aria-haspopup="dialog"
              aria-expanded={mobileNavOpen}
            >
              <MenuIcon className="size-4" aria-hidden="true" />
              Docs menu
            </button>
            {sections.length > 0 && (
              <button
                type="button"
                onClick={() => setRailOpen((o) => !o)}
                className={cn(
                  "inline-flex h-11 items-center gap-1.5 rounded-[4px] border border-[var(--color-rule)] px-3",
                  "font-[var(--font-archivo)] text-[0.6875rem] font-semibold uppercase tracking-[0.06em] text-[var(--color-muted)]",
                  "hover:border-[var(--color-ink)] transition-colors duration-[120ms]",
                  "focus-visible:outline-2 focus-visible:outline-[var(--color-brick)] focus-visible:outline-offset-2",
                )}
                aria-expanded={railOpen}
                aria-controls="docs-mobile-rail"
              >
                On this page
                <ChevronRightIcon
                  className={cn("size-3.5 transition-transform duration-[200ms]", railOpen && "rotate-90")}
                  aria-hidden="true"
                />
              </button>
            )}
          </div>

          {/* Mobile "On this page" disclosure (grid-template-rows, never height) */}
          {sections.length > 0 && (
            <div
              id="docs-mobile-rail"
              className={cn("disclosure-wrapper lg:hidden", railOpen && "open")}
            >
              <div className="disclosure-inner">
                <div className="mb-5 rounded-[4px] border border-[var(--color-rule)] bg-[var(--color-paper-1)] p-4">
                  <AnchorList sections={sections} activeId={activeId} onNavigate={() => setRailOpen(false)} />
                </div>
              </div>
            </div>
          )}

          <main id="docs-content" tabIndex={-1} className="outline-none">
            {children}
            <Pager prev={prev} next={next} />
            <EditLine slug={currentSlug} />
          </main>
        </div>

        {/* ---- RIGHT: anchor rail (wide only) ---- */}
        {sections.length > 0 && (
          <aside
            aria-label="On this page"
            className="hidden xl:block w-[14rem] shrink-0 border-l border-[var(--color-rule)] pl-6"
          >
            <div className="sticky top-0 max-h-screen overflow-y-auto py-[var(--space-2)]">
              <p className="mb-3 font-[var(--font-archivo)] text-[0.625rem] font-semibold uppercase tracking-[0.1em] text-[var(--color-muted)]">
                On this page
              </p>
              <AnchorList sections={sections} activeId={activeId} />
            </div>
          </aside>
        )}
      </div>

      {/* ---- Mobile left-nav slide-in panel (never an anchored popover) ---- */}
      {mobileNavOpen && (
        <div className="lg:hidden" role="presentation">
          {/* Backdrop */}
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setMobileNavOpen(false)}
            className="docs-nav-backdrop fixed inset-0 z-50 bg-[var(--color-ink)]/25"
          />
          {/* Full-height sheet from the left */}
          <div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="docs-nav-panel-heading"
            className={cn(
              "docs-nav-panel fixed inset-y-0 left-0 z-50 w-[min(20rem,85vw)] overflow-y-auto",
              "border-r border-[var(--color-rule)] bg-[var(--color-paper-0)] p-4 shadow-[var(--shadow-modal)]",
            )}
          >
            <div className="mb-4 flex items-center justify-between">
              <p id="docs-nav-panel-heading" className="font-[var(--font-archivo)] text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-[var(--color-muted)]">
                Documentation
              </p>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                className={cn(
                  "inline-flex size-11 items-center justify-center rounded-[4px] text-[var(--color-ink)]",
                  "hover:bg-[var(--color-paper-1)] transition-colors duration-[120ms]",
                  "focus-visible:outline-2 focus-visible:outline-[var(--color-brick)] focus-visible:outline-offset-2",
                )}
                aria-label="Close menu"
              >
                <XIcon className="size-5" />
              </button>
            </div>
            <SearchBox
              value={query}
              onChange={setQueryAndReset}
              onKeyDown={onSearchKeyDown}
            />
            <nav className="mt-4" aria-label="Documentation pages">
              {navList}
            </nav>
          </div>
        </div>
      )}
    </div>
  );
}

// --- The grouped nav list (or the filtered flat results / empty line) ---
function DocsNavList({
  groups,
  filtered,
  query,
  currentSlug,
  activeId,
  highlight,
}: {
  groups: DocsShellProps["groups"];
  filtered: SearchEntry[] | null;
  query: string;
  currentSlug: string;
  activeId: string | null;
  highlight: number;
}) {
  // Search-active: render the flat filtered results (or the in-voice empty line).
  // Items fade + translate in/out via AnimatePresence so the list never pops.
  if (filtered) {
    if (filtered.length === 0) {
      return (
        <m.div
          key="empty"
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 4 }}
          transition={{ duration: 0.12, ease: [0.2, 0, 0, 1] }}
          className="px-1 py-2"
        >
          <p className="font-serif text-[0.9rem] leading-[1.5] text-[var(--color-ink)]">
            No page matches{" "}
            <code className="rounded-[2px] bg-[var(--color-paper-1)] px-[5px] py-px font-[var(--font-mono)] text-[0.85em]">
              {query}
            </code>
            .
          </p>
          <p className="mt-2 font-serif text-[0.85rem] leading-[1.5] text-[var(--color-muted)]">
            Try{" "}
            <Link href="/docs/getlogs" className="link-underline-draw">getLogs</Link>,{" "}
            <Link href="/docs/ethers" className="link-underline-draw">ethers</Link>, or{" "}
            <Link href="/docs/self-host" className="link-underline-draw">self-host</Link>.
          </p>
        </m.div>
      );
    }
    return (
      <ul role="listbox" aria-label="Search results" className="flex flex-col gap-px">
        <AnimatePresence initial={false} mode="popLayout">
          {filtered.map((e, i) => (
            <m.li
              key={e.slug}
              role="option"
              aria-selected={i === highlight}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              transition={{
                duration: 0.12,
                ease: [0.2, 0, 0, 1],
                delay: i * 0.03,
              }}
              layout
            >
              <Link
                href={e.href}
                className={cn(
                  "flex items-center justify-between gap-2 rounded-[2px] px-2 py-2",
                  "font-[var(--font-archivo)] text-[0.8125rem] leading-snug",
                  i === highlight
                    ? "bg-[var(--color-paper-1)] text-[var(--color-ink-strong)]"
                    : "text-[var(--color-ink)] hover:bg-[var(--color-paper-1)]",
                  "focus-visible:outline-2 focus-visible:outline-[var(--color-brick)] focus-visible:outline-offset-2",
                )}
              >
                <span>{e.title}</span>
                {e.inProgress && <InProgressTag />}
              </Link>
            </m.li>
          ))}
        </AnimatePresence>
      </ul>
    );
  }

  // Default: the full grouped nav with group expand/collapse.
  // Groups start open if any of their items is the current page.
  // Expand/collapse uses CSS grid-template-rows (disclosure-wrapper/disclosure-inner
  // from globals.css, never height). No Framer needed for this pattern.
  return (
    <NavGroupList
      groups={groups}
      currentSlug={currentSlug}
      activeId={activeId}
    />
  );
}

// NavGroupList: renders the grouped nav with per-group expand/collapse.
// Uses CSS grid-template-rows transition (.disclosure-wrapper / .disclosure-inner)
// so the reveal is a smooth row-height animation with NO height animation or Framer.
// A group that contains the current page starts open; all others start open too
// (closed groups are disorienting on a reference surface). The user can collapse
// a group to reduce visual noise while reading a long doc.
function NavGroupList({
  groups,
  currentSlug,
  activeId,
}: {
  groups: DocsShellProps["groups"];
  currentSlug: string;
  activeId: string | null;
}) {
  // Track which groups are open. All start open; collapse is a user action.
  const [openGroups, setOpenGroups] = React.useState<Set<string>>(
    () => new Set(groups.map((g) => g.label)),
  );

  function toggleGroup(label: string) {
    setOpenGroups((prev) => {
      const next = new Set(prev);
      if (next.has(label)) {
        next.delete(label);
      } else {
        next.add(label);
      }
      return next;
    });
  }

  return (
    <div className="flex flex-col gap-[var(--space-1)]">
      {groups.map((group) => {
        const open = openGroups.has(group.label);
        return (
          <div key={group.label}>
            <button
              type="button"
              onClick={() => toggleGroup(group.label)}
              aria-expanded={open}
              className={cn(
                "mb-1 flex w-full items-center justify-between px-1",
                "font-[var(--font-archivo)] text-[0.625rem] font-semibold uppercase tracking-[0.1em] text-[var(--color-muted)]",
                "hover:text-[var(--color-ink)] transition-colors duration-[120ms]",
                "focus-visible:outline-2 focus-visible:outline-[var(--color-brick)] focus-visible:outline-offset-2 rounded-[2px]",
              )}
            >
              {group.label}
              <ChevronRightIcon
                className={cn(
                  "size-3 transition-transform duration-[200ms]",
                  open && "rotate-90",
                )}
                aria-hidden="true"
              />
            </button>
            {/* CSS grid-template-rows collapse: never height, per motion plan 5.4 */}
            <div className={cn("disclosure-wrapper", open && "open")}>
              <div className="disclosure-inner">
                <ul className="flex flex-col gap-px pb-1">
                  {group.items.map((item) => {
                    const route = itemRoute(item.slug);
                    const isAnchor = item.slug.includes("#");
                    const anchorId = isAnchor ? item.slug.split("#")[1] : null;
                    const active = !isAnchor && route === currentSlug;
                    const anchorActive =
                      isAnchor && route === currentSlug && anchorId === activeId;
                    return (
                      <li key={item.slug}>
                        <Link
                          href={item.href}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "nav-rule flex items-center justify-between gap-2 px-1 py-1.5",
                            "font-[var(--font-archivo)] text-[0.8125rem] leading-snug",
                            isAnchor ? "pl-3 text-[var(--color-muted)]" : "text-[var(--color-ink)]",
                            (active || anchorActive) && "text-[var(--color-ink-strong)]",
                          )}
                        >
                          <span className="truncate">{item.title}</span>
                          {item.inProgress && <InProgressTag />}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function InProgressTag() {
  return (
    <span
      className="inline-flex shrink-0 items-center rounded-[2px] border border-[var(--color-signal-info)] px-1.5 py-px font-[var(--font-archivo)] text-[0.5625rem] font-semibold uppercase tracking-[0.06em] text-[var(--color-signal-info)]"
      aria-label="in progress"
    >
      WIP
    </span>
  );
}

// --- The "On this page" anchor list (used in the rail and the mobile disclosure) ---
function AnchorList({
  sections,
  activeId,
  onNavigate,
}: {
  sections: SectionAnchor[];
  activeId: string | null;
  onNavigate?: () => void;
}) {
  return (
    <ul className="flex flex-col gap-px">
      {sections.map((s) => {
        const active = s.id === activeId;
        return (
          <li key={s.id}>
            <a
              href={`#${s.id}`}
              onClick={onNavigate}
              aria-current={active ? "true" : undefined}
              className={cn(
                "block rounded-[2px] py-1.5 pl-3 pr-2",
                "border-l-[1px] font-[var(--font-archivo)] text-[0.78rem] leading-snug",
                s.level >= 3 && "pl-5",
                active
                  ? "border-[var(--color-brick)] text-[var(--color-ink-strong)]"
                  : "border-[var(--color-rule)] text-[var(--color-muted)] hover:text-[var(--color-ink)] hover:border-[var(--color-ink)]",
                "transition-colors duration-[120ms]",
                "focus-visible:outline-2 focus-visible:outline-[var(--color-brick)] focus-visible:outline-offset-2",
              )}
            >
              {s.text}
            </a>
          </li>
        );
      })}
    </ul>
  );
}

// --- Search box ---
const SearchBox = React.forwardRef<
  HTMLInputElement,
  {
    value: string;
    onChange: (v: string) => void;
    onKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  }
>(function SearchBox({ value, onChange, onKeyDown }, ref) {
  return (
    <div className="relative">
      <SearchIcon
        className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-[var(--color-muted)]"
        aria-hidden="true"
      />
      <input
        ref={ref}
        type="search"
        role="searchbox"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder="Search the docs"
        aria-label="Search the docs"
        className={cn(
          "field-affordance w-full pl-8 pr-9 text-[0.8125rem]",
          "min-h-[40px]",
        )}
      />
      {/* The `/` hint key (hidden when the field has content or is too narrow) */}
      {!value && (
        <kbd
          aria-hidden="true"
          className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded-[2px] border border-[var(--color-rule)] bg-[var(--color-paper-1)] px-1.5 py-0.5 font-[var(--font-mono)] text-[0.625rem] text-[var(--color-muted)]"
        >
          /
        </kbd>
      )}
    </div>
  );
});

// --- Prev/next pager (two stamped link blocks) ---
function Pager({ prev, next }: { prev: PagerRef | null; next: PagerRef | null }) {
  if (!prev && !next) return null;
  return (
    <nav
      aria-label="Pagination"
      className="mt-[var(--space-3)] grid grid-cols-1 gap-3 border-t border-[var(--color-rule)] pt-[var(--space-2)] sm:grid-cols-2"
    >
      {prev ? (
        <Link
          href={prev.href}
          className="block-rule-shift group rounded-[4px] p-4 focus-visible:outline-2 focus-visible:outline-[var(--color-brick)] focus-visible:outline-offset-2"
        >
          <span className="font-[var(--font-archivo)] text-[0.625rem] font-semibold uppercase tracking-[0.08em] text-[var(--color-muted)]">
            Previous
          </span>
          <span className="mt-1 block font-[var(--font-archivo)] text-[0.95rem] font-semibold text-[var(--color-ink-strong)]">
            {prev.title}
          </span>
        </Link>
      ) : (
        <span aria-hidden="true" />
      )}
      {next ? (
        <Link
          href={next.href}
          className="block-rule-shift group rounded-[4px] p-4 text-right focus-visible:outline-2 focus-visible:outline-[var(--color-brick)] focus-visible:outline-offset-2"
        >
          <span className="font-[var(--font-archivo)] text-[0.625rem] font-semibold uppercase tracking-[0.08em] text-[var(--color-muted)]">
            Next
          </span>
          <span className="mt-1 block font-[var(--font-archivo)] text-[0.95rem] font-semibold text-[var(--color-ink-strong)]">
            {next.title}
          </span>
        </Link>
      ) : (
        <span aria-hidden="true" />
      )}
    </nav>
  );
}

// --- The "edit on GitHub" line (only renders when NEXT_PUBLIC_GITHUB_EDIT_URL is set) ---
// Gated so the link does not 404 in portfolio / staging deployments that are not
// backed by the public repo. Set NEXT_PUBLIC_GITHUB_EDIT_URL=https://github.com/org/repo
// in production to re-enable it.
function EditLine({ slug }: { slug: string }) {
  const base = process.env.NEXT_PUBLIC_GITHUB_EDIT_URL;
  if (!base) return null;
  const path = slug === "" ? "index" : slug;
  return (
    <p className="mt-[var(--space-2)] border-t border-[var(--color-rule)] pt-4 font-[var(--font-archivo)] text-[0.75rem] text-[var(--color-muted)]">
      <a
        href={`${base}/edit/main/docs/${path}.md`}
        target="_blank"
        rel="noopener noreferrer"
        className="link-underline-draw"
      >
        Edit this page on GitHub
      </a>
    </p>
  );
}
