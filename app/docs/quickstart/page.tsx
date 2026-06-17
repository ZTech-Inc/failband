import type { Metadata } from "next";
import { DocsPage } from "@/components/docs/docs-page";
import { DocFailoverDiagram } from "@/components/docs/doc-diagrams";

export const metadata: Metadata = {
  title: "Quickstart - Failband Docs",
  description:
    "Install Failband, define a band in three lines, and run your first failover. About five minutes end to end.",
};

export default function DocsQuickstartPage() {
  return (
    <DocsPage
      slug="quickstart"
      diagrams={{
        // The "what a band is" schematic, dropped under the first-failover section.
        "first-failover": <DocFailoverDiagram />,
      }}
    />
  );
}
