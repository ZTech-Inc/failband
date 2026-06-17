// components/home/install-strip.tsx
//
// The hero install strip: two real, copyable install lines (npm + pip) in the
// stamped code-chip idiom, each with the named copy-confirm control (CopyButton,
// motion-plan 5.1). A compact, scannable pair, not a full code block: the hero
// stays fast and the install line is reachable in one read. Mono throughout
// (the Mono-Is-Data rule); the `$` prompt is muted so the command reads clean.
//
// Server-renderable; CopyButton is the only client island inside.

import * as React from "react";
import { CopyButton } from "@/components/library/copy-button";
import { cn } from "@/lib/utils";

function InstallLine({
  manager,
  command,
  className,
}: {
  manager: string;
  command: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-2 border-b border-[var(--color-rule)] px-3 py-1 last:border-b-0 sm:border-b-0 sm:border-r sm:last:border-r-0",
        className
      )}
    >
      <span className="font-[var(--font-archivo)] text-[0.5625rem] font-semibold uppercase tracking-[0.08em] text-[var(--color-muted)]">
        {manager}
      </span>
      <code className="flex-1 truncate font-[var(--font-mono)] text-[0.8125rem] text-[var(--color-ink)]">
        <span className="text-[var(--color-neutral-3)]">$ </span>
        {command}
      </code>
      <CopyButton value={command} label="Copy" ariaLabel={`Copy the ${manager} install command`} />
    </div>
  );
}

export function InstallStrip({
  npmInstall,
  pipInstall,
  className,
}: {
  npmInstall: string;
  pipInstall: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-[4px] border border-[var(--color-rule)] bg-[var(--color-paper-1)]",
        "flex flex-col sm:flex-row sm:items-stretch",
        className
      )}
    >
      <InstallLine manager="npm" command={npmInstall} className="sm:flex-1" />
      <InstallLine manager="pip" command={pipInstall} className="sm:flex-1" />
    </div>
  );
}
