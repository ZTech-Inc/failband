// components/docs/doc-article.tsx
//
// The reading-column renderer: maps each DocBlock to the DESIGN.md component
// vocabulary, in the measured ~68 to 75ch Source Serif 4 column the brief asks
// for. Server-renderable (the only client islands inside are CopyButton, reached
// through CodeBlock). It walks page.body in order:
//
//   heading      -> numbered/anchored Archivo section head, the scroll-spy target;
//                   a hover-revealed `#` affordance makes the section deep-linkable.
//   prose        -> Source Serif 4 reading paragraph (Inline handles bold/code/links).
//   code         -> the shared CodeBlock (JetBrains Mono, syntax-highlighted, copyable).
//   callout      -> a stamped note carrying a signal glyph + a 1px signal rule; info
//                   is the calm informational state, warning the degraded/amber
//                   diagnostic, error the ejected/red one (Signal-Is-Status: colored
//                   only because the callout genuinely is a status/diagnostic).
//   checklist    -> the stamped ops checklist (a check glyph per procedural step).
//   table        -> the packed tabular reference block (mono cells, 1px rules),
//                   breaking out of the measured column to its own width, scrollable.
//   in-progress  -> the honest IN PROGRESS stamp + orientation + a "what this covers"
//                   outline (the stub state; never blank, never an error).
//
// Inline schematics are passed as a `diagrams` map keyed by the heading id they
// follow, so the page composes them (the data model stays types-clean) and the
// renderer drops each figure right after its section head.

import * as React from "react";
import { CheckIcon } from "lucide-react";
import type { DocPage, DocBlock, CodeSnippet } from "@/lib/data/types";
import { CodeBlock } from "@/components/library/code-block";
import type { HighlightLang } from "@/components/library/highlight";
import { StatusGlyph } from "@/components/operator/status-pill";
import type { ProviderStatus } from "@/lib/data/types";
import { Inline } from "./doc-inline";
import { cn } from "@/lib/utils";

// Map the snippet language to the highlighter's supported set. jsonc/text fall
// back to a plain (uncolored) render, which the highlighter handles as `bash`-ish
// neutral text; the raw source is always what CopyButton copies, never markup.
function highlightLang(lang: CodeSnippet["language"]): HighlightLang {
  if (lang === "typescript") return "typescript";
  if (lang === "python") return "python";
  return "bash"; // bash, jsonc, text -> neutral mono
}

// Callout variant -> the signal grammar (glyph + color), per imagery-plan A.4.
const CALLOUT: Record<
  "info" | "warning" | "error",
  { status: ProviderStatus; color: string; srLabel: string }
> = {
  info: { status: "probing", color: "var(--color-signal-info)", srLabel: "Note" },
  warning: { status: "degraded", color: "var(--color-signal-amber)", srLabel: "Caution" },
  error: { status: "ejected", color: "var(--color-signal-red)", srLabel: "Error" },
};

function Callout({
  variant,
  md,
}: {
  variant: "info" | "warning" | "error";
  md: string;
}) {
  const c = CALLOUT[variant];
  return (
    <div
      role="note"
      className={cn(
        "my-[var(--space-1)] flex gap-3 rounded-[4px] border border-[var(--color-rule)] bg-[var(--color-paper-1)]",
        "px-4 py-3",
      )}
      style={{ borderLeftColor: c.color, borderLeftWidth: 1 }}
    >
      {/* Signal glyph: the redundant non-color cue (never color alone). */}
      <span
        className="mt-[3px] shrink-0"
        style={{ color: c.color }}
        aria-hidden="true"
      >
        <StatusGlyph status={c.status} />
      </span>
      <p className="font-serif text-[0.95rem] leading-[1.6] text-[var(--color-ink)]">
        <span className="sr-only">{c.srLabel}: </span>
        <Inline text={md} onPanel />
      </p>
    </div>
  );
}

function HeadingBlock({
  id,
  text,
  level,
}: {
  id: string;
  text: string;
  level: 2 | 3 | 4;
}) {
  const Tag = (`h${level}` as "h2" | "h3" | "h4");
  const size =
    level === 2
      ? "text-[1.5rem] sm:text-[1.625rem]"
      : level === 3
        ? "text-[1.2rem]"
        : "text-[1.05rem]";
  return (
    <Tag
      id={id}
      // scroll-mt keeps the anchored heading clear of where the eye expects it
      // when navigated to by hash (the nav scrolls away with the page, so a small
      // margin is enough).
      className={cn(
        "group scroll-mt-24 font-[var(--font-archivo)] font-semibold leading-tight tracking-[-0.005em]",
        "text-[var(--color-ink-strong)]",
        level === 2 ? "mt-[var(--space-3)]" : "mt-[var(--space-2)]",
        "mb-[var(--space-0)]",
        size,
      )}
    >
      <a
        href={`#${id}`}
        className="relative no-underline focus-visible:outline-2 focus-visible:outline-[var(--color-brick)] focus-visible:outline-offset-2"
      >
        {text}
        {/* Hover/focus-revealed anchor affordance (a # glyph), per the interaction model. */}
        <span
          aria-hidden="true"
          className={cn(
            "ml-2 align-middle font-[var(--font-mono)] text-[0.7em] text-[var(--color-brick)]",
            "opacity-0 transition-opacity duration-[120ms]",
            "group-hover:opacity-100 group-focus-within:opacity-100",
          )}
        >
          #
        </span>
      </a>
    </Tag>
  );
}

function TableBlock({
  columns,
  rows,
  caption,
}: {
  columns: string[];
  rows: (string | number)[][];
  caption?: string;
}) {
  return (
    // Breaks out of the measured prose column to its own width and scrolls rather
    // than overflowing (the packed reference table, DESIGN.md / responsive).
    <figure className="my-[var(--space-2)] overflow-x-auto rounded-[4px] border border-[var(--color-rule)]">
      <table className="w-full min-w-[34rem] border-collapse text-left">
        <thead>
          <tr className="border-b border-[var(--color-rule)] bg-[var(--color-paper-1)]">
            {columns.map((col) => (
              <th
                key={col}
                scope="col"
                className="px-3 py-2 font-[var(--font-archivo)] text-[0.625rem] font-semibold uppercase tracking-[0.08em] text-[var(--color-muted)]"
              >
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, ri) => (
            <tr
              key={ri}
              className="border-b border-[var(--color-rule)] last:border-b-0"
            >
              {row.map((cell, ci) => (
                <td
                  key={ci}
                  className={cn(
                    "px-3 py-[7px] align-top font-[var(--font-mono)] text-[0.8125rem] leading-[1.45]",
                    ci === 0 ? "text-[var(--color-ink-strong)]" : "text-[var(--color-ink)]",
                  )}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {caption && (
        <figcaption className="border-t border-[var(--color-rule)] bg-[var(--color-paper-0)] px-3 py-2 font-[var(--font-archivo)] text-[0.6875rem] leading-snug text-[var(--color-muted)]">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

function Checklist({ items }: { items: string[] }) {
  return (
    <ol className="my-[var(--space-1)] flex flex-col gap-px overflow-hidden rounded-[4px] border border-[var(--color-rule)]">
      {items.map((item, i) => (
        <li
          key={i}
          className="flex items-start gap-3 bg-[var(--color-paper-1)] px-4 py-3"
        >
          <span
            className="mt-[2px] flex size-[18px] shrink-0 items-center justify-center rounded-[2px] border border-[var(--color-signal-green)] text-[var(--color-signal-green)]"
            aria-hidden="true"
          >
            <CheckIcon className="size-3" strokeWidth={2.5} />
          </span>
          <span className="font-serif text-[0.95rem] leading-[1.55] text-[var(--color-ink)]">
            <span className="mr-1 font-[var(--font-archivo)] text-[0.6875rem] font-semibold uppercase tracking-[0.06em] text-[var(--color-muted)]">
              {String(i + 1).padStart(2, "0")}
            </span>
            <Inline text={item} onPanel />
          </span>
        </li>
      ))}
    </ol>
  );
}

function InProgressBlock({
  orientation,
  outline,
}: {
  orientation: string;
  outline?: string[];
}) {
  return (
    <div className="my-[var(--space-2)] rounded-[4px] border border-[var(--color-rule)] bg-[var(--color-paper-1)] p-[clamp(1rem,3vw,1.5rem)]">
      {/* The IN PROGRESS stamp: an informational status (info-slate ring), not an
          error and not an empty state. */}
      <span
        className="inline-flex items-center gap-1.5 rounded-[2px] border border-[var(--color-signal-info)] px-2 py-1 text-[var(--color-signal-info)]"
        role="status"
        aria-label="In progress"
      >
        <StatusGlyph status="probing" />
        <span
          aria-hidden="true"
          className="font-[var(--font-archivo)] text-[0.625rem] font-semibold uppercase tracking-[0.08em]"
        >
          In progress
        </span>
      </span>
      <p className="mt-3 font-serif text-[1rem] leading-[1.6] text-[var(--color-ink)]">
        <Inline text={orientation} onPanel />
      </p>
      {outline && outline.length > 0 && (
        <div className="mt-4 border-t border-[var(--color-rule)] pt-3">
          <p className="font-[var(--font-archivo)] text-[0.625rem] font-semibold uppercase tracking-[0.08em] text-[var(--color-muted)]">
            What this page will cover
          </p>
          <ul className="mt-2 flex flex-col gap-1.5">
            {outline.map((line, i) => (
              <li
                key={i}
                className="flex gap-2 font-serif text-[0.925rem] leading-[1.5] text-[var(--color-ink)]"
              >
                <span aria-hidden="true" className="mt-[2px] font-[var(--font-mono)] text-[0.8em] text-[var(--color-muted)]">
                  ·
                </span>
                <Inline text={line} onPanel />
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function BlockRenderer({
  block,
  snippets,
}: {
  block: DocBlock;
  snippets: Map<string, CodeSnippet>;
}) {
  switch (block.type) {
    case "heading":
      return <HeadingBlock id={block.id} text={block.text} level={block.level} />;
    case "prose":
      return (
        <p className="my-[var(--space-1)] font-serif text-[var(--text-body)] leading-[1.65] text-[var(--color-ink)]">
          <Inline text={block.md} />
        </p>
      );
    case "code": {
      const snip = snippets.get(block.snippetId);
      if (!snip) return null;
      return (
        <div className="my-[var(--space-1)]">
          <CodeBlock
            code={snip.code}
            lang={highlightLang(snip.language)}
            filename={snip.filename}
            shellLabel={snip.label}
            copyLabel="Copy"
            compact={snip.code.split("\n").length <= 1}
          />
        </div>
      );
    }
    case "callout":
      return <Callout variant={block.variant} md={block.md} />;
    case "checklist":
      return <Checklist items={block.items} />;
    case "table":
      return (
        <TableBlock columns={block.columns} rows={block.rows} caption={block.caption} />
      );
    case "in-progress":
      return (
        <InProgressBlock orientation={block.orientation} outline={block.outline} />
      );
    default:
      return null;
  }
}

export function DocArticle({
  page,
  snippets,
  diagrams,
}: {
  page: DocPage;
  snippets: CodeSnippet[];
  /** Inline figures keyed by the heading id they render after. */
  diagrams?: Record<string, React.ReactNode>;
}) {
  const snippetMap = React.useMemo(
    () => new Map(snippets.map((s) => [s.id, s])),
    [snippets],
  );
  return (
    // overflow-wrap:anywhere is a defensive backstop so a long inline token or URL
    // in prose wraps instead of forcing the page to scroll at 375px; code blocks,
    // tables, and figures carry their own overflow-x-auto scroll containers.
    <div className="max-w-[72ch] [overflow-wrap:anywhere]">
      {page.body.map((block, i) => (
        <React.Fragment key={i}>
          <BlockRenderer block={block} snippets={snippetMap} />
          {block.type === "heading" && diagrams?.[block.id] ? diagrams[block.id] : null}
        </React.Fragment>
      ))}
    </div>
  );
}
