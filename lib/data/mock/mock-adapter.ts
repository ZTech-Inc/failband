// lib/data/mock/mock-adapter.ts
// Serves mock/data.ts. All methods return typed data from the seeded dataset.
// Bump ARTIFICIAL_LATENCY_MS to ~150 in dev to exercise loading skeletons.

import type { DataAdapter } from "../adapter";
import type { EngagementIntake } from "../types";
import {
  providers,
  bandHealth,
  incidents,
  blogPosts,
  docsNavGroups,
  docPages,
  codeSnippets,
  founders,
  pricingTiers,
  providerCostRows,
  repoStats,
  capabilities,
  testimonials,
  gatewayMetrics,
} from "./data";

const ARTIFICIAL_LATENCY_MS = 0;

async function settle<T>(value: T): Promise<T> {
  if (ARTIFICIAL_LATENCY_MS > 0) {
    await new Promise((r) => setTimeout(r, ARTIFICIAL_LATENCY_MS));
  }
  return value;
}

export const mockAdapter: DataAdapter = {
  // --- Status ---
  listProviders: () => settle(providers),
  getBandHealth: () => settle(bandHealth),
  listIncidents: () => settle(incidents),

  // --- Blog ---
  listBlogPosts: () =>
    settle([...blogPosts].sort((a, b) => b.date.localeCompare(a.date))),

  getBlogPost: (slug) =>
    settle(blogPosts.find((p) => p.slug === slug) ?? null),

  // --- Docs ---
  listDocNav: () => settle(docsNavGroups),
  getDocPage: (slug) =>
    settle(docPages.find((p) => p.slug === slug) ?? null),
  listCodeSnippets: () => settle(codeSnippets),

  // --- About ---
  listFounders: () => settle(founders),

  // --- Pricing ---
  listPricingTiers: () => settle(pricingTiers),
  listProviderCosts: () => settle(providerCostRows),

  // --- Library ---
  getRepoStats: () => settle(repoStats),
  listCapabilities: () => settle(capabilities),
  listTestimonials: () => settle(testimonials),

  // --- Gateway ---
  getGatewayMetrics: () => settle(gatewayMetrics),

  // --- Contact ---
  submitEngagementIntake: async (input: EngagementIntake) => {
    if (ARTIFICIAL_LATENCY_MS > 0) {
      await new Promise((r) => setTimeout(r, ARTIFICIAL_LATENCY_MS));
    }
    // In the mock: log the intake and return a deterministic confirmation ID.
    // No real email is sent; the success state says so honestly.
    const confirmationId = `FB-${Date.now()}-${input.tier.toUpperCase()}`;
    if (process.env.NODE_ENV === "development") {
      console.log("[mock-adapter] submitEngagementIntake received:", { confirmationId, ...input });
    }
    return { confirmationId };
  },
};
