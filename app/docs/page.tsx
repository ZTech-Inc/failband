import type { Metadata } from "next";
import { DocsPage } from "@/components/docs/docs-page";
import { DocFailoverDiagram } from "@/components/docs/doc-diagrams";

export const metadata: Metadata = {
  title: "Docs - Failband",
  description:
    "The Failband documentation: an MIT-licensed TypeScript and Python client that wraps any set of RPC providers behind one resilient client. Quickstart, SDK adapters, the adaptive getLogs guide, and the self-host playbook.",
};

export default function DocsIndexPage() {
  return (
    <DocsPage
      slug=""
      diagrams={{
        // The "what a band is" schematic, under the failure-thesis section.
        "the-failure-thesis": <DocFailoverDiagram />,
      }}
    />
  );
}
