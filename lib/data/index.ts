// lib/data/index.ts
// getAdapter() picks the data implementation from process.env.DATA_SOURCE.
// Default is "mock" so the app is fully runnable with zero environment setup.
// Set DATA_SOURCE=api or DATA_SOURCE=db in .env.local to switch sources.

import type { DataAdapter } from "./adapter";
import { mockAdapter } from "./mock/mock-adapter";
import { apiAdapter } from "./api/api-adapter";
import { dbAdapter } from "./db/db-adapter";

export function getAdapter(): DataAdapter {
  switch (process.env.DATA_SOURCE) {
    case "api":
      return apiAdapter;
    case "db":
      return dbAdapter;
    case "mock":
    default:
      return mockAdapter;
  }
}

export type { DataAdapter } from "./adapter";
export * from "./types";
