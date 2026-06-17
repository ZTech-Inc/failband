import type { Metadata } from "next";
import { DocsPage } from "@/components/docs/docs-page";
import { DocFailoverDiagram } from "@/components/docs/doc-diagrams";

export const metadata: Metadata = {
  title: "Self-hosted node - Failband Docs",
  description:
    "The Hetzner and Contabo provisioning playbook: pick the box, provision, sync the node, point a band at it, and the cost crossover. A real ops checklist with copyable shell and config snippets.",
};

export default function DocsSelfHostPage() {
  return (
    <DocsPage
      slug="self-host"
      diagrams={{
        // The band with the self-hosted node serving, dropped under the
        // "point a band at it" section as the payoff of the playbook.
        "point-a-band-at-it": <DocFailoverDiagram />,
      }}
    />
  );
}
