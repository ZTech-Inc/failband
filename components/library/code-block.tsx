// components/library/code-block.tsx
//
// The library code surface (DESIGN.md "Code Block"): full width of the reading
// column, Paper 1 ground, a 1px Rule top border, 4px radius, JetBrains Mono,
// brand-tinted syntax highlighting, horizontally scrollable rather than
// overflowing (responsive-design.md), with a docked copy control carrying the
// stamped COPIED confirmation. Every block is real and copyable, never a
// screenshot. An optional stamped header carries the filename / shell label.
//
// Presentational + composes CopyButton (client). Kept a server-renderable
// component (no own state); CopyButton is the only client island inside.

import * as React from "react";
import { Highlight, type HighlightLang } from "./highlight";
import { CopyButton } from "./copy-button";
import { cn } from "@/lib/utils";

export function CodeBlock({
  code,
  lang,
  filename,
  /** A short shell-style prompt label for a one-line command, e.g. "shell". */
  shellLabel,
  copyLabel = "Copy",
  className,
  /** Compact variant for a single-line install command. */
  compact = false,
}: {
  code: string;
  lang: HighlightLang;
  filename?: string;
  shellLabel?: string;
  copyLabel?: string;
  className?: string;
  compact?: boolean;
}) {
  const headerLabel = filename ?? shellLabel;
  return (
    <div
      className={cn(
        "min-w-0 overflow-hidden rounded-[4px] border border-[var(--color-rule)]",
        "bg-[var(--color-paper-1)]",
        // The 1px Rule top border is the structural signature; the full border
        // contains the block on the warm-paper grid (Hairline-Not-Shadow).
        className
      )}
    >
      {/* Stamped header: filename / shell label on the left, copy on the right.
          Always present so the copy control has a stable home and a 44px row. */}
      <div
        className={cn(
          "flex items-center justify-between gap-2",
          "border-b border-[var(--color-rule)]",
          "bg-[var(--color-paper-0)]",
          "pl-3 pr-1"
        )}
      >
        <span
          className={cn(
            "font-[var(--font-mono)] text-[0.6875rem] leading-none",
            "text-[var(--color-muted)] py-2.5 truncate"
          )}
        >
          {headerLabel ?? (lang === "bash" ? "shell" : lang)}
        </span>
        <CopyButton value={code} label={copyLabel} ariaLabel={`Copy ${headerLabel ?? "code"}`} />
      </div>

      {/* Code body: horizontally scrollable, never wrapping the mono into chaos. */}
      <div
        className={cn(
          "min-w-0 max-w-full overflow-x-auto",
          compact ? "px-3 py-2.5" : "px-3 py-3.5 sm:px-4"
        )}
      >
        <pre
          className={cn(
            "font-[var(--font-mono)] text-[var(--text-mono)] leading-[1.55]",
            "text-[var(--color-ink)] w-max min-w-full"
          )}
        >
          <code className="font-[var(--font-mono)]">
            <Highlight code={code} lang={lang} />
          </code>
        </pre>
      </div>
    </div>
  );
}
