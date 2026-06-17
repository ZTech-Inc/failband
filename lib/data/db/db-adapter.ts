// lib/data/db/db-adapter.ts
// Database implementation of DataAdapter.
// To activate: set DATA_SOURCE=db in .env.local and implement each method
// against your database client (e.g. Prisma, DrizzleORM, Postgres.js).
//
// Example wiring with Prisma once you have a schema:
//   import { prisma } from "@/lib/prisma";
//   listProviders: () => prisma.provider.findMany({ orderBy: { blockHeight: "desc" } })
//   getBandHealth: () => prisma.bandHealth.findFirstOrThrow()
//   submitEngagementIntake: (input) => prisma.engagementIntake.create({ data: input }).then(r => ({ confirmationId: r.id }))

import type { DataAdapter } from "../adapter";
import { NotImplemented } from "../adapter";

const notImpl = (m: string) => () => { throw new NotImplemented(`db.${m}`); };

export const dbAdapter: DataAdapter = {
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
