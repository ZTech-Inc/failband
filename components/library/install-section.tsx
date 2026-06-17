// components/library/install-section.tsx
//
// Section 01: Install in three lines, the primary action, up high (briefs/
// library.md section 3 / 5). The npm/pip tabs switch the package-manager line;
// beneath sits the minimal band-definition config so the three lines genuinely
// get a reader from zero to a configured band. Each block is real, syntax-
// highlighted, copyable with a stamped COPIED confirmation. This is the loudest
// functional moment after the headline.
//
// The install lines (npm i failband / pip install failband) come from the
// adapter's listCodeSnippets() (install-npm / install-pip), passed in as props;
// the band-definition config is the library-local bandConfigSnippet. CodeTabs is
// the client island; everything else is static.

import * as React from "react";
import { CodeTabs, type CodeTab } from "./code-tabs";
import { CodeBlock } from "./code-block";
import { bandConfigSnippet } from "./snippets";

export function InstallSection({
  npmInstall,
  pipInstall,
}: {
  npmInstall: string;
  pipInstall: string;
}) {
  const installTabs: CodeTab[] = [
    {
      id: "npm",
      label: "npm",
      panel: (
        <CodeBlock
          code={npmInstall}
          lang="bash"
          shellLabel="npm"
          copyLabel="Copy"
          compact
        />
      ),
    },
    {
      id: "pip",
      label: "pip",
      panel: (
        <CodeBlock
          code={pipInstall}
          lang="bash"
          shellLabel="pip"
          copyLabel="Copy"
          compact
        />
      ),
    },
  ];

  return (
    <div className="grid gap-[clamp(1.5rem,4vw,2.5rem)] lg:grid-cols-12">
      {/* Left rail: the step framing (short, scannable; no long prose) */}
      <div className="min-w-0 lg:col-span-4">
        <h2 className="font-[var(--font-archivo)] text-[var(--text-headline)] font-semibold leading-tight text-[var(--color-ink-strong)]">
          Install in three lines
        </h2>
        <p className="mt-3 max-w-[34ch] text-[var(--text-body-ui)] leading-relaxed text-[var(--color-muted)]">
          One package, one config. Pick your stack, copy the line, then paste a
          band of providers with keys, weights, and health checks.
        </p>
      </div>

      {/* Right: the install tabs + the band-definition config */}
      <div className="flex min-w-0 flex-col gap-5 lg:col-span-8">
        <div>
          <p className="mb-2 font-[var(--font-archivo)] text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-[var(--color-muted)]">
            1. Install the package
          </p>
          <CodeTabs
            tabs={installTabs}
            idBase="install"
            ariaLabel="Package manager"
          />
        </div>

        <div>
          <p className="mb-2 font-[var(--font-archivo)] text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-[var(--color-muted)]">
            2. Define a band
          </p>
          <CodeBlock
            code={bandConfigSnippet.code}
            lang={bandConfigSnippet.lang}
            filename={bandConfigSnippet.filename}
            copyLabel={bandConfigSnippet.copyLabel}
          />
        </div>
      </div>
    </div>
  );
}
