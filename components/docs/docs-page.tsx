// components/docs/docs-page.tsx
//
// The server-side composition each /docs route uses: fetch the nav, the page, and
// the shared code snippets through getAdapter(), derive the search index / section
// anchors / prev-next, and render the shell with the server-rendered article
// inside. This keeps every route file tiny and identical, and keeps all data
// access on the server, through the adapter, never in a component reaching past it.
//
// A route passes its slug and (for the three full pages that have an inline
// schematic) a `diagrams` map keyed by the heading id the figure renders after.
// An unknown slug returns notFound() so it falls through to app/not-found.tsx
// (the in-voice incident page), per the brief's content-not-found state.

import * as React from "react";
import { notFound } from "next/navigation";
import { NavBar } from "@/components/ui/nav-bar";
import { Footer } from "@/components/ui/footer";
import { getAdapter } from "@/lib/data";
import { DocArticle } from "./doc-article";
import { DocsShell } from "./docs-shell";
import {
  buildSearchIndex,
  flattenNav,
  navItemHref,
  pagerFor,
  sectionsOf,
} from "./docs-model";

export async function DocsPage({
  slug,
  diagrams,
}: {
  slug: string;
  diagrams?: Record<string, React.ReactNode>;
}) {
  const adapter = getAdapter();
  const [groups, page, snippets] = await Promise.all([
    adapter.listDocNav(),
    adapter.getDocPage(slug),
    adapter.listCodeSnippets(),
  ]);

  if (!page) notFound();

  // Serializable nav for the (client) shell: resolve each item's href here.
  const shellGroups = groups.map((g) => ({
    label: g.label,
    items: g.items.map((it) => ({
      slug: it.slug,
      title: it.title,
      href: navItemHref(it.slug),
      inProgress: Boolean(it.inProgress),
    })),
  }));

  const searchIndex = buildSearchIndex(groups, await getAllPages(adapter, groups));
  const sections = sectionsOf(page);
  const { prev, next } = pagerFor(groups, slug);

  // The current group label (for the page header eyebrow).
  const flat = flattenNav(groups);
  const group = flat.find((p) => p.slug === slug)?.group ?? "Documentation";

  return (
    <>
      <NavBar activeLabel="Docs" />
      <DocsShell
        groups={shellGroups}
        searchIndex={searchIndex}
        currentSlug={slug}
        sections={sections}
        prev={prev}
        next={next}
      >
        {/* Page header: stamped group eyebrow + title + description, above the article. */}
        <header className="mb-[var(--space-2)] border-b border-[var(--color-rule)] pb-[var(--space-1)]">
          <p className="font-[var(--font-archivo)] text-[0.625rem] font-semibold uppercase tracking-[0.1em] text-[var(--color-muted)]">
            {group}
          </p>
          <h1 className="mt-2 font-[var(--font-archivo)] text-[var(--text-headline)] font-bold leading-tight tracking-[-0.01em] text-[var(--color-ink-strong)]">
            {page.title}
          </h1>
          <p className="mt-3 max-w-[68ch] font-serif text-[1.05rem] leading-[1.6] text-[var(--color-muted)]">
            {page.description}
          </p>
        </header>
        <DocArticle page={page} snippets={snippets} diagrams={diagrams} />
      </DocsShell>
      <Footer />
    </>
  );
}

// Fetch all pages once so the search index can carry each page's section headings.
// (The mock adapter serves these from memory; this is a handful of small records.)
async function getAllPages(
  adapter: ReturnType<typeof getAdapter>,
  groups: Awaited<ReturnType<ReturnType<typeof getAdapter>["listDocNav"]>>,
) {
  const slugs = Array.from(
    new Set(
      groups.flatMap((g) =>
        g.items.map((it) => it.slug.split("#")[0]).filter((s, i, a) => a.indexOf(s) === i),
      ),
    ),
  );
  const pages = await Promise.all(slugs.map((s) => adapter.getDocPage(s)));
  return pages.filter((p): p is NonNullable<typeof p> => p !== null);
}
