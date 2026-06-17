import type { Metadata } from "next";
import * as React from "react";

import { getAdapter } from "@/lib/data";
import type { BlogPost } from "@/lib/data/types";
import { NavBar } from "@/components/ui/nav-bar";
import { Footer } from "@/components/ui/footer";
import { Container } from "@/components/ui/container";
import {
  PostBreadcrumb,
  PostHeader,
  PostFooter,
} from "@/components/blog/post-chrome";
import { PostArticle } from "@/components/blog/post-article";
import { BlogNotFound } from "@/components/blog/blog-not-found";

// Sort posts newest-first; the index, prev/next, and the not-found "recent" list
// all read this order. (The adapter already sorts in listBlogPosts, but the post
// page computes neighbors locally too, so it sorts defensively.)
function byDateDesc(a: BlogPost, b: BlogPost): number {
  return b.date.localeCompare(a.date);
}

export async function generateStaticParams() {
  const posts = await getAdapter().listBlogPosts();
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getAdapter().getBlogPost(slug);
  if (!post) {
    return {
      title: "Post not found - Failband Blog",
      description: "That post is not here. Browse the Failband field notes index.",
    };
  }
  return {
    title: `${post.title} - Failband Blog`,
    description: post.dek,
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const adapter = getAdapter();
  const [post, snippets, allPosts] = await Promise.all([
    adapter.getBlogPost(slug),
    adapter.listCodeSnippets(),
    adapter.listBlogPosts(),
  ]);

  const sorted = [...allPosts].sort(byDateDesc);

  // Unknown slug: render the in-voice blog not-found directly (keeping the blog
  // chrome) rather than falling through to the framework 404. Never a bare 404.
  if (!post) {
    return (
      <>
        <NavBar activeLabel="Blog" />
        <main id="main" tabIndex={-1} className="flex-1 outline-none">
          <Container track="prose">
            <div className="py-[clamp(2.5rem,7vw,5rem)]">
              <PostBreadcrumb />
              <div className="mt-[var(--space-2)]">
                <BlogNotFound
                  requestedSlug={slug}
                  recent={sorted.slice(0, 4).map((p) => ({
                    slug: p.slug,
                    title: p.title,
                    date: p.date,
                  }))}
                />
              </div>
            </div>
          </Container>
        </main>
        <Footer />
      </>
    );
  }

  // Prev/next follow the reverse-chronological order. "previous" is the newer
  // neighbor (up the list), "next" is the older one. Every neighbor resolves to at
  // least a graceful page, so neither points at a 404.
  const idx = sorted.findIndex((p) => p.slug === post.slug);
  const prev = idx > 0 ? sorted[idx - 1] : null;
  const next = idx >= 0 && idx < sorted.length - 1 ? sorted[idx + 1] : null;

  return (
    <>
      <NavBar activeLabel="Blog" />

      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        <Container track="prose">
          <article className="py-[clamp(2.5rem,7vw,5rem)]">
            <PostBreadcrumb />
            <div className="mt-[var(--space-2)]">
              <PostHeader post={post} />
              <PostArticle post={post} snippets={snippets} />
              <PostFooter prev={prev} next={next} onward={post.onward} />
            </div>
          </article>
        </Container>
      </main>

      <Footer />
    </>
  );
}
