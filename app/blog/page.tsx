import type { Metadata } from "next";
import * as React from "react";

import { getAdapter } from "@/lib/data";
import type { BlogPost, BlogTag } from "@/lib/data/types";
import { NavBar } from "@/components/ui/nav-bar";
import { Footer } from "@/components/ui/footer";
import { Container } from "@/components/ui/container";
import { BlogIndex, type BlogIndexEntry } from "@/components/blog/blog-index";
import { Reveal } from "@/components/ui/reveal";

export const metadata: Metadata = {
  title: "Blog - Failband",
  description:
    "Field notes and teardowns on RPC reliability: the Blast API shutdown post-mortem, the true cost of eth_getLogs, why highest-block routing matters, and more.",
};

// The controlled tag order for the filter row. Derived from the post set but
// fixed here so the filter reads in a sensible, stable order (not alphabetized
// by accident of the data). Any tag a post carries that is not listed still
// filters; this only orders the ones we expect.
const TAG_ORDER: BlogTag[] = [
  "failover",
  "incident",
  "getLogs",
  "cost",
  "routing",
  "429",
  "key-rotation",
  "backfill",
  "architecture",
  "self-host",
  "status",
];

function toEntry(p: BlogPost): BlogIndexEntry {
  return {
    slug: p.slug,
    title: p.title,
    dek: p.dek,
    authorName: p.author.name,
    date: p.date,
    readingTime: p.readingTime,
    tags: p.tags,
  };
}

export default async function BlogPage({
  searchParams,
}: {
  // searchParams is async in Next 15+. The tag filter is client-side; this seeds
  // the initial active tag so a shared ?tag= link lands filtered on first paint.
  searchParams: Promise<{ tag?: string | string[] }>;
}) {
  const adapter = getAdapter();

  // The post set is static behind the adapter; it arrives populated (no spinner
  // on the happy path). A throw still degrades to an honest in-voice line rather
  // than a blank.
  let posts: BlogPost[] = [];
  let dataError = false;
  try {
    posts = await adapter.listBlogPosts();
  } catch {
    dataError = true;
  }

  const entries = posts.map(toEntry);

  // The tag-filter chip set: the union of all posts' tags, in the controlled
  // order, with any unexpected tag appended so nothing is silently dropped.
  const present = new Set<string>(posts.flatMap((p) => p.tags));
  const tags = [
    ...TAG_ORDER.filter((t) => present.has(t)),
    ...Array.from(present).filter((t) => !TAG_ORDER.includes(t as BlogTag)),
  ];

  const sp = await searchParams;
  const rawTag = Array.isArray(sp.tag) ? sp.tag[0] : sp.tag;
  const initialTag = rawTag && tags.includes(rawTag) ? rawTag : null;

  return (
    <>
      <NavBar activeLabel="Blog" />

      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        <Container track="default">
          {/* The masthead: a stamped section label + a one-line description of what
              the blog is, ruled off from the list. Wrapped in BlogMasthead for the
              once-only whileInView settle (Phase 4.5). */}
          <Reveal as="header" className="pt-[clamp(2.5rem,6vw,4.5rem)] pb-[clamp(1.5rem,4vw,2.5rem)]">
            <p className="font-[var(--font-archivo)] text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-[var(--color-muted)]">
              Field notes
            </p>
            <h1 className="mt-3 max-w-[20ch] font-[var(--font-archivo)] text-[var(--text-display)] font-bold leading-[1.04] tracking-[-0.015em] text-[var(--color-ink-strong)]">
              Teardowns on RPC reliability.
            </h1>
            <p className="mt-4 max-w-[60ch] font-serif text-[clamp(1.05rem,1rem+0.4vw,1.25rem)] leading-[1.55] text-[var(--color-muted)]">
              Field notes and post-mortems from the people who carried the 3 a.m.
              pager: the failure modes, the real compute-unit costs, and the
              architecture that routes around a provider going dark.
            </p>
          </Reveal>

          <div className="border-t border-[var(--color-rule)] pt-[clamp(1.5rem,4vw,2.5rem)] pb-[clamp(3rem,8vw,6rem)]">
            {dataError ? (
              // Error state: the post set could not load. In-voice, diagnostic, with
              // a way onward; never a blank or a bare stack trace.
              <div className="max-w-[60ch] rounded-[4px] border border-[var(--color-rule)] bg-[var(--color-paper-1)] p-[clamp(1.25rem,4vw,2rem)]">
                <p className="font-serif text-[1.05rem] leading-[1.6] text-[var(--color-ink)]">
                  The post index did not load just now. This is on us, not you.
                  Reload the page, and if it persists, the writing is also linked
                  from the footer and the docs.
                </p>
              </div>
            ) : (
              // useSearchParams() inside BlogIndex needs a Suspense boundary so the
              // route is not forced into a build-time bailout; the list is static so
              // the boundary resolves immediately (the fallback is never really seen).
              <React.Suspense
                fallback={
                  <div className="h-24" aria-hidden="true" />
                }
              >
                <BlogIndex entries={entries} tags={tags} initialTag={initialTag} />
              </React.Suspense>
            )}
          </div>
        </Container>
      </main>

      <Footer />
    </>
  );
}
