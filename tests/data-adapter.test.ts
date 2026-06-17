// tests/data-adapter.test.ts
// Integration-level tests for the data layer:
//   - mockAdapter returns seeded resources
//   - getAdapter() defaults to mock
//   - api/db adapters throw NotImplemented on every method

import { describe, it, expect, afterEach } from "vitest";
import { mockAdapter } from "../lib/data/mock/mock-adapter";
import { apiAdapter } from "../lib/data/api/api-adapter";
import { dbAdapter } from "../lib/data/db/db-adapter";
import { NotImplemented } from "../lib/data/adapter";
import { getAdapter } from "../lib/data/index";

// ---------------------------------------------------------------------------
// mockAdapter: returns seeded data
// ---------------------------------------------------------------------------

describe("mockAdapter", () => {
  it("listProviders returns a non-empty array", async () => {
    const providers = await mockAdapter.listProviders();
    expect(Array.isArray(providers)).toBe(true);
    expect(providers.length).toBeGreaterThan(0);
  });

  it("each provider has id, name, status, blockHeight", async () => {
    const providers = await mockAdapter.listProviders();
    for (const p of providers) {
      expect(typeof p.id).toBe("string");
      expect(typeof p.name).toBe("string");
      expect(["healthy", "degraded", "ejected", "probing"]).toContain(p.status);
      expect(typeof p.blockHeight).toBe("number");
    }
  });

  it("getBandHealth returns a health object with uptime windows", async () => {
    const health = await mockAdapter.getBandHealth();
    expect(health).toBeTruthy();
    // BandHealth.uptime is a UptimeByWindow object
    expect(typeof health.uptime).toBe("object");
    expect(typeof health.uptime["24h"]).toBe("number");
  });

  it("listIncidents returns an array", async () => {
    const incidents = await mockAdapter.listIncidents();
    expect(Array.isArray(incidents)).toBe(true);
  });

  it("listBlogPosts returns posts sorted newest-first", async () => {
    const posts = await mockAdapter.listBlogPosts();
    expect(posts.length).toBeGreaterThan(0);
    for (let i = 1; i < posts.length; i++) {
      expect(posts[i].date <= posts[i - 1].date).toBe(true);
    }
  });

  it("getBlogPost finds an existing slug", async () => {
    const posts = await mockAdapter.listBlogPosts();
    const slug = posts[0].slug;
    const post = await mockAdapter.getBlogPost(slug);
    expect(post).not.toBeNull();
    expect(post?.slug).toBe(slug);
  });

  it("getBlogPost returns null for a missing slug", async () => {
    const post = await mockAdapter.getBlogPost("this-slug-does-not-exist");
    expect(post).toBeNull();
  });

  it("listDocNav returns groups", async () => {
    const groups = await mockAdapter.listDocNav();
    expect(groups.length).toBeGreaterThan(0);
  });

  it("getDocPage finds an existing slug", async () => {
    const groups = await mockAdapter.listDocNav();
    const slug = groups[0].items[0].slug;
    const page = await mockAdapter.getDocPage(slug);
    expect(page).not.toBeNull();
  });

  it("getDocPage returns null for a missing slug", async () => {
    const page = await mockAdapter.getDocPage("no-such-doc-page");
    expect(page).toBeNull();
  });

  it("listFounders returns at least one founder", async () => {
    const founders = await mockAdapter.listFounders();
    expect(founders.length).toBeGreaterThan(0);
  });

  it("listPricingTiers returns tiers", async () => {
    const tiers = await mockAdapter.listPricingTiers();
    expect(tiers.length).toBeGreaterThan(0);
  });

  it("getRepoStats returns a stats object with stars", async () => {
    const stats = await mockAdapter.getRepoStats();
    expect(typeof stats.stars).toBe("number");
  });

  it("listCapabilities returns capabilities", async () => {
    const caps = await mockAdapter.listCapabilities();
    expect(caps.length).toBeGreaterThan(0);
  });

  it("listTestimonials returns testimonials", async () => {
    const testimonials = await mockAdapter.listTestimonials();
    expect(testimonials.length).toBeGreaterThan(0);
  });

  it("getGatewayMetrics returns metrics", async () => {
    const metrics = await mockAdapter.getGatewayMetrics();
    expect(metrics).toBeTruthy();
  });

  it("submitEngagementIntake returns a confirmationId", async () => {
    const result = await mockAdapter.submitEngagementIntake({
      tier: "audit",
      providers: ["alchemy"],
      spendBand: "80-150",
      chains: ["ethereum"],
      library: "ethers",
      workload: "indexer",
      description: "Integration test intake submission",
    });
    expect(typeof result.confirmationId).toBe("string");
    expect(result.confirmationId.length).toBeGreaterThan(0);
  });
});

// ---------------------------------------------------------------------------
// getAdapter: defaults to mockAdapter
// ---------------------------------------------------------------------------

describe("getAdapter", () => {
  const originalDataSource = process.env.DATA_SOURCE;

  afterEach(() => {
    if (originalDataSource === undefined) {
      delete process.env.DATA_SOURCE;
    } else {
      process.env.DATA_SOURCE = originalDataSource;
    }
  });

  it("returns the mockAdapter when DATA_SOURCE is unset", async () => {
    delete process.env.DATA_SOURCE;
    const adapter = getAdapter();
    // Both should return the same providers (same reference or same data).
    const a = await adapter.listProviders();
    const b = await mockAdapter.listProviders();
    expect(a.map((p) => p.id)).toEqual(b.map((p) => p.id));
  });

  it("returns the mockAdapter when DATA_SOURCE=mock", async () => {
    process.env.DATA_SOURCE = "mock";
    const adapter = getAdapter();
    const providers = await adapter.listProviders();
    expect(providers.length).toBeGreaterThan(0);
  });

  it("returns the apiAdapter when DATA_SOURCE=api", () => {
    process.env.DATA_SOURCE = "api";
    const adapter = getAdapter();
    expect(() => adapter.listProviders()).toThrow(NotImplemented);
  });

  it("returns the dbAdapter when DATA_SOURCE=db", () => {
    process.env.DATA_SOURCE = "db";
    const adapter = getAdapter();
    expect(() => adapter.listProviders()).toThrow(NotImplemented);
  });
});

// ---------------------------------------------------------------------------
// apiAdapter: every method throws NotImplemented
// ---------------------------------------------------------------------------

describe("apiAdapter", () => {
  const methods: Array<keyof typeof apiAdapter> = [
    "listProviders",
    "getBandHealth",
    "listIncidents",
    "listBlogPosts",
    "listDocNav",
    "listFounders",
    "listPricingTiers",
    "listProviderCosts",
    "getRepoStats",
    "listCapabilities",
    "listTestimonials",
    "getGatewayMetrics",
  ];

  it.each(methods)("apiAdapter.%s throws NotImplemented", (method) => {
    const fn = apiAdapter[method] as () => unknown;
    expect(() => fn()).toThrow(NotImplemented);
  });

  it("apiAdapter.getBlogPost throws NotImplemented", () => {
    expect(() => (apiAdapter.getBlogPost as (s: string) => unknown)("any-slug")).toThrow(NotImplemented);
  });

  it("apiAdapter.getDocPage throws NotImplemented", () => {
    expect(() => (apiAdapter.getDocPage as (s: string) => unknown)("any-slug")).toThrow(NotImplemented);
  });

  it("NotImplemented includes the method name in the message", () => {
    try {
      apiAdapter.listProviders();
    } catch (e) {
      expect((e as Error).message).toContain("api.listProviders");
      expect((e as Error).name).toBe("NotImplemented");
    }
  });
});

// ---------------------------------------------------------------------------
// dbAdapter: every method throws NotImplemented
// ---------------------------------------------------------------------------

describe("dbAdapter", () => {
  const methods: Array<keyof typeof dbAdapter> = [
    "listProviders",
    "getBandHealth",
    "listIncidents",
    "listBlogPosts",
    "listDocNav",
    "listFounders",
    "listPricingTiers",
    "listProviderCosts",
    "getRepoStats",
    "listCapabilities",
    "listTestimonials",
    "getGatewayMetrics",
  ];

  it.each(methods)("dbAdapter.%s throws NotImplemented", (method) => {
    const fn = dbAdapter[method] as () => unknown;
    expect(() => fn()).toThrow(NotImplemented);
  });

  it("NotImplemented includes the method name in the message", () => {
    try {
      dbAdapter.listProviders();
    } catch (e) {
      expect((e as Error).message).toContain("db.listProviders");
      expect((e as Error).name).toBe("NotImplemented");
    }
  });
});
