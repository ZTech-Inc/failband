import type { Metadata } from "next";
import { DocsPage } from "@/components/docs/docs-page";
import { DocGetLogsDiagram } from "@/components/docs/doc-diagrams";

export const metadata: Metadata = {
  title: "Adaptive getLogs - Failband Docs",
  description:
    "The 2,000-block range cap, the more-than-10000-results log cap, range halving, resumable checkpointed backfills, and the eth_getLogs compute-unit contrast. The page that proves the adaptive-log claim.",
};

export default function DocsGetLogsPage() {
  return (
    <DocsPage
      slug="getlogs"
      diagrams={{
        // The getlogs-range schematic, dropped under the halving section.
        halving: <DocGetLogsDiagram />,
      }}
    />
  );
}
