// components/library/sdk-section.tsx
//
// Section 03: Supported SDKs with a drop-in adapter teaser each (briefs/library.md
// section 5). ethers.js / viem / web3.py named plainly, each with a short "keeps
// your call sites, just gets resilient" line and a copyable teaser, presented as
// tabs (one tab per SDK) sharing a single code surface, each linking to its full
// guide. CodeTabs is the client island.

import * as React from "react";
import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { CodeTabs, type CodeTab } from "./code-tabs";
import { CodeBlock } from "./code-block";
import { sdks } from "./snippets";

export function SdkSection() {
  const tabs: CodeTab[] = sdks.map((sdk) => ({
    id: sdk.id,
    label: sdk.name,
    panel: (
      <div className="flex min-w-0 flex-col gap-3">
        <p className="max-w-[60ch] text-[var(--text-body-ui)] leading-relaxed text-[var(--color-ink)]">
          {sdk.tagline}
        </p>
        <CodeBlock
          code={sdk.snippet.code}
          lang={sdk.snippet.lang}
          filename={sdk.snippet.filename}
          copyLabel={sdk.snippet.copyLabel}
        />
        <Link
          href={sdk.guideHref}
          className="link-underline-draw inline-flex w-fit items-center gap-1 text-[0.8125rem] font-medium"
        >
          Read the {sdk.name} guide
          <ArrowRightIcon className="size-3.5" aria-hidden="true" />
        </Link>
      </div>
    ),
  }));

  return (
    <CodeTabs
      tabs={tabs}
      idBase="sdk"
      ariaLabel="Supported SDKs"
      tablistClassName="mb-1"
    />
  );
}
