import type { Metadata } from "next";
import { DocsPage } from "@/components/docs/docs-page";

export const metadata: Metadata = {
  title: "API reference - Failband Docs",
  description:
    "Method and configuration reference for the Failband client. In progress; a short shell with example entries while the full table set is written.",
};

export default function DocsReferencePage() {
  return <DocsPage slug="reference" />;
}
