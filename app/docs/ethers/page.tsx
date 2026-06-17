import type { Metadata } from "next";
import { DocsPage } from "@/components/docs/docs-page";

export const metadata: Metadata = {
  title: "ethers.js adapter - Failband Docs",
  description:
    "Drop Failband into an existing ethers v6 project without changing your call sites. A FallbackProvider-shaped wrapper over a band of providers, with health-check tuning and key rotation.",
};

export default function DocsEthersPage() {
  return <DocsPage slug="ethers" />;
}
