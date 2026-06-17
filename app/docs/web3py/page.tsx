import type { Metadata } from "next";
import { DocsPage } from "@/components/docs/docs-page";

export const metadata: Metadata = {
  title: "web3.py middleware adapter - Failband Docs",
  description:
    "A web3.py middleware that routes calls across a Failband band. In progress; the routing and health-check behavior matches the rest of the library.",
};

export default function DocsWeb3PyPage() {
  return <DocsPage slug="web3py" />;
}
