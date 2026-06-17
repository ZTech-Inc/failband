// lib/data/api/api-adapter.ts
// REST API implementation of DataAdapter.
// To activate: set DATA_SOURCE=api in .env.local and implement each method
// against process.env.API_BASE_URL (e.g. your Failband Gateway's admin API).
//
// Example wiring once you have an endpoint:
//   listProviders: () => fetch(`${base}/band/providers`).then(r => r.json())
//   getBandHealth: () => fetch(`${base}/band/health`).then(r => r.json())
//   submitEngagementIntake: (input) => fetch(`${base}/intake`, { method: 'POST', body: JSON.stringify(input) }).then(r => r.json())

import type { DataAdapter } from "../adapter";
import { NotImplemented } from "../adapter";

const notImpl = (m: string) => () => { throw new NotImplemented(`api.${m}`); };

export const apiAdapter: DataAdapter = {
  listProviders:         notImpl("listProviders"),
  getBandHealth:         notImpl("getBandHealth"),
  listIncidents:         notImpl("listIncidents"),
  listBlogPosts:         notImpl("listBlogPosts"),
  getBlogPost:           notImpl("getBlogPost"),
  listDocNav:            notImpl("listDocNav"),
  getDocPage:            notImpl("getDocPage"),
  listCodeSnippets:      notImpl("listCodeSnippets"),
  listFounders:          notImpl("listFounders"),
  listPricingTiers:      notImpl("listPricingTiers"),
  listProviderCosts:     notImpl("listProviderCosts"),
  getRepoStats:          notImpl("getRepoStats"),
  listCapabilities:      notImpl("listCapabilities"),
  listTestimonials:      notImpl("listTestimonials"),
  getGatewayMetrics:     notImpl("getGatewayMetrics"),
  submitEngagementIntake: notImpl("submitEngagementIntake"),
};
