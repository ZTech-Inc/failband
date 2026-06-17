// lib/data/adapter.ts
// The DataAdapter interface: the contract every data source implements.
// All data flows through this interface; nothing accesses data outside getAdapter().
// To swap the source: implement these methods in api/api-adapter.ts or db/db-adapter.ts,
// then set DATA_SOURCE=api (or db) in .env.local.

import type {
  Provider,
  BandHealth,
  Incident,
  BlogPost,
  DocsNavGroup,
  DocPage,
  Founder,
  PricingTier,
  ProviderCostRow,
  RepoStats,
  Testimonial,
  GatewayMetrics,
  Capability,
  EngagementIntake,
  CodeSnippet,
} from "./types";

export interface DataAdapter {
  // --- Status console (briefs/status.md) ---
  /** Returns all providers in the failover band with current health metrics. */
  listProviders(): Promise<Provider[]>;
  /** Returns the band-composite health summary. */
  getBandHealth(): Promise<BandHealth>;
  /** Returns incidents in reverse-chronological order (open first). */
  listIncidents(): Promise<Incident[]>;

  // --- Blog (briefs/blog.md) ---
  /** Returns all blog posts sorted newest-first. */
  listBlogPosts(): Promise<BlogPost[]>;
  /** Returns a single blog post by slug, or null if not found. */
  getBlogPost(slug: string): Promise<BlogPost | null>;

  // --- Docs (briefs/docs.md) ---
  /** Returns the grouped left-nav tree in reading order. */
  listDocNav(): Promise<DocsNavGroup[]>;
  /** Returns a single doc page by slug, or null if not found. */
  getDocPage(slug: string): Promise<DocPage | null>;
  /** Returns all code snippets (shared between docs and blog). */
  listCodeSnippets(): Promise<CodeSnippet[]>;

  // --- About (briefs/about.md) ---
  /** Returns the four founders in canonical order. */
  listFounders(): Promise<Founder[]>;

  // --- Pricing (briefs/pricing.md) ---
  /** Returns the three consulting service tiers. */
  listPricingTiers(): Promise<PricingTier[]>;
  /** Returns the provider cost-comparison rows for the honest broadsheet table. */
  listProviderCosts(): Promise<ProviderCostRow[]>;

  // --- Library (briefs/library.md) ---
  /** Returns the library's GitHub-style repo stats. */
  getRepoStats(): Promise<RepoStats>;
  /** Returns the four product capabilities for /library. */
  listCapabilities(): Promise<Capability[]>;
  /** Returns concrete adoption testimonials for /library and /. */
  listTestimonials(): Promise<Testimonial[]>;

  // --- Gateway (briefs/gateway.md) ---
  /** Returns the dashboard preview metrics for /gateway. */
  getGatewayMetrics(): Promise<GatewayMetrics>;

  // --- Contact (briefs/contact.md) ---
  /**
   * Submits an engagement intake form.
   * Returns a stable confirmation ID (or a timestamp-based one for mock).
   * Throws for validation or transport errors; the caller surfaces them honestly.
   * No real email is sent; the mock implementation records the record in memory.
   */
  submitEngagementIntake(
    input: EngagementIntake
  ): Promise<{ confirmationId: string }>;
}

/** Thrown by api-adapter.ts and db-adapter.ts for unimplemented methods. */
export class NotImplemented extends Error {
  constructor(method: string) {
    super(
      `${method} is not implemented for this data source yet. See lib/data/ and CLAUDE.md for how to wire a real source.`
    );
    this.name = "NotImplemented";
  }
}
