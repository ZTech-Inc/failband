import type { Metadata } from "next";
import { DocsPage } from "@/components/docs/docs-page";

export const metadata: Metadata = {
  title: "viem transport adapter - Failband Docs",
  description:
    "A custom viem transport that wraps a Failband band. In progress; the band config is identical to the ethers and Quickstart pages.",
};

export default function DocsViemPage() {
  return <DocsPage slug="viem" />;
}
