// components/docs/docs-model.ts
//
// Pure helpers shared by the docs shell (server) and the search nav (client).
// They turn the adapter's DocsNavGroup[] / DocPage into the derived structures the
// shell needs: the linear reading order (for prev/next), per-page section anchors
// (for the "On this page" rail and scroll-spy, derived from `heading` blocks), and
// a small client-side search index over {page title, group, section headings,
// keywords}. No data is invented here; everything is derived from the records the
// craft runner seeded in lib/data/mock/data.ts.

import type { DocsNavGroup, DocPage } from "@/lib/data/types";

/** A flattened, ordered nav entry that points at a real route (not an anchor). */
export interface FlatNavPage {
  slug: string; // "" for the index, "quickstart", ...
  title: string;
  group: string;
  href: string; // "/docs" or "/docs/<slug>"
  inProgress: boolean;
}

/** A prev/next reference for the pager. */
export interface PagerRef {
  title: string;
  href: string;
  group: string;
}

/** A section anchor derived from a page's heading blocks. */
export interface SectionAnchor {
  id: string;
  text: string;
  level: 2 | 3 | 4;
}

/** The href a nav item points to, splitting an anchored Configuration slug. */
export function navItemHref(slug: string): string {
  if (slug === "") return "/docs";
  const [route, anchor] = slug.split("#");
  const base = route === "" ? "/docs" : `/docs/${route}`;
  return anchor ? `${base}#${anchor}` : base;
}

/** Does a nav-item slug deep-link into a section of another page (Configuration)? */
export function isAnchorItem(slug: string): boolean {
  return slug.includes("#");
}

/**
 * The linear reading order of the *routed* pages (anchor-only Configuration items
 * are skipped, since they are sections of a page already in the order, and a page
 * appears once even if several anchor items point into it). This is the prev/next
 * sequence.
 */
export function flattenNav(groups: DocsNavGroup[]): FlatNavPage[] {
  const out: FlatNavPage[] = [];
  const seen = new Set<string>();
  for (const group of groups) {
    for (const item of group.items) {
      if (isAnchorItem(item.slug)) continue; // Configuration anchors are not their own page
      if (seen.has(item.slug)) continue;
      seen.add(item.slug);
      out.push({
        slug: item.slug,
        title: item.title,
        group: group.label,
        href: navItemHref(item.slug),
        inProgress: Boolean(item.inProgress),
      });
    }
  }
  return out;
}

/** The prev/next pager refs for a given page slug, following the reading order. */
export function pagerFor(
  groups: DocsNavGroup[],
  slug: string,
): { prev: PagerRef | null; next: PagerRef | null } {
  const flat = flattenNav(groups);
  const i = flat.findIndex((p) => p.slug === slug);
  if (i === -1) return { prev: null, next: null };
  const toRef = (p: FlatNavPage | undefined): PagerRef | null =>
    p ? { title: p.title, href: p.href, group: p.group } : null;
  return { prev: toRef(flat[i - 1]), next: toRef(flat[i + 1]) };
}

/** Section anchors for the right rail / scroll-spy, derived from heading blocks. */
export function sectionsOf(page: DocPage): SectionAnchor[] {
  const out: SectionAnchor[] = [];
  for (const block of page.body) {
    if (block.type === "heading") {
      out.push({ id: block.id, text: block.text, level: block.level });
    }
  }
  return out;
}

/** One searchable record per page, used by the client search filter. */
export interface SearchEntry {
  slug: string;
  title: string;
  group: string;
  href: string;
  inProgress: boolean;
  /** Lower-cased haystack: title + group + section headings + a curated keyword set. */
  haystack: string;
  /** Section headings, shown as sub-matches when the query hits one. */
  sections: SectionAnchor[];
}

// A small hand-curated keyword set per page so the canonical terms resolve
// (briefs/docs.md section 10: getLogs, ethers, viem, web3py, self-host, failover,
// 429, backfill, key rotation), beyond what the page prose already contains.
const PAGE_KEYWORDS: Record<string, string[]> = {
  "": ["overview", "introduction", "failover band", "mit", "npm", "pip", "thesis", "start here"],
  quickstart: ["install", "getting started", "first failover", "define a band", "npm i failband", "pip install"],
  ethers: ["ethers.js", "ethers v6", "fallbackprovider", "drop-in", "adapter", "health check", "key rotation", "429"],
  viem: ["viem", "transport", "custom transport", "createpublicclient", "adapter"],
  web3py: ["web3.py", "web3py", "python", "middleware", "adapter"],
  getlogs: ["getlogs", "eth_getlogs", "backfill", "chunking", "halving", "checkpoint", "more than 10000 results", "2000 block", "cu", "compute units", "429"],
  "self-host": ["self-host", "self hosted", "hetzner", "contabo", "node", "geth", "erigon", "provisioning", "playbook", "cost crossover"],
  reference: ["api reference", "reference", "methods", "config", "bandconfig", "events", "createband"],
};

/** Build the client-side search index from the nav + the page records. */
export function buildSearchIndex(
  groups: DocsNavGroup[],
  pages: DocPage[],
): SearchEntry[] {
  const flat = flattenNav(groups);
  return flat.map((nav) => {
    const page = pages.find((p) => p.slug === nav.slug);
    const sections = page ? sectionsOf(page) : [];
    const keywords = PAGE_KEYWORDS[nav.slug] ?? [];
    const haystack = [
      nav.title,
      nav.group,
      ...sections.map((s) => s.text),
      ...keywords,
    ]
      .join(" ")
      .toLowerCase();
    return {
      slug: nav.slug,
      title: nav.title,
      group: nav.group,
      href: nav.href,
      inProgress: nav.inProgress,
      haystack,
      sections,
    };
  });
}
