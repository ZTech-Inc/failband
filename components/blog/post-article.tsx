// components/blog/post-article.tsx
//
// The blog reading-column renderer: maps each BlogBlock to the DESIGN.md
// component vocabulary, in the measured ~65 to 75ch Source Serif 4 column the
// brief asks for (the article runs medium reading density; figures break the
// measure when they need width). Server-renderable; the only client islands are
// CopyButton (reached through CodeBlock) and the anchored-heading copy-on-click
// (a tiny client island). It walks post.body in order:
//
//   heading      -> an anchored, deep-linkable Archivo section head (the same
//                   hover-revealed `#` affordance and scroll-mt the docs surface
//                   uses), the scroll target for the in-page hash.
//   prose        -> a Source Serif 4 reading paragraph (BlogInline handles
//                   bold / inline-code / links).
//   code         -> the shared CodeBlock (JetBrains Mono, brand-tinted highlight,
//                   copyable with the COPIED confirmation; raw source copied).
//   diagram      -> an in-line schematic SVG (BlogDiagram), breaking the measured
//                   column to its full / wider width with a stamped caption.
//   quote        -> a set-apart pull-quote, ruled top-and-bottom, larger optical
//                   size; never a side-stripe border, never gradient text.
//   table        -> a packed tabular block (the getLogs CU-cost comparison),
//                   breaking the measure, mono cells, scrollable at narrow.
//   stub-notice  -> the honest IN PROGRESS stamp (info-slate ring) + a short
//                   "what this will cover" outline. NOT an error, NOT an empty
//                   state: a deliberate, finished-looking short page.

import * as React from "react";
import type { BlogPost, BlogBlock } from "@/lib/data/types";
import { CodeBlock } from "@/components/library/code-block";
import type { HighlightLang } from "@/components/library/highlight";
import { StatusGlyph } from "@/components/operator/status-pill";
import { BlogInline } from "./blog-prose";
import { BlogDiagram } from "./blog-diagrams";
import { AnchorHeading } from "./anchor-heading";
import { cn } from "@/lib/utils";

// The blog code snippets are bash / typescript / python only; jsonc / text fall
// back to neutral mono (the same mapping the docs surface uses). The raw source
// is always what CopyButton copies, never markup.
function highlightLang(lang: "bash" | "typescript" | "python" | "jsonc" | "text"): HighlightLang {
  if (lang === "typescript") return "typescript";
  if (lang === "python") return "python";
  return "bash";
}

// A set-apart pull-quote: ruled top-and-bottom, larger optical size, set in the
// reading serif at a bigger size (the brief permits Source Serif 4 at a larger
// optical size OR Archivo as a stamped statement; the serif lift reads as the
// handbook's voice raising the load-bearing line). NOT a side-stripe border
// (banned), NOT gradient text (banned).
function PullQuote({ text, attribution }: { text: string; attribution?: string }) {
  return (
    <figure className="my-[var(--space-2)] border-y border-[var(--color-rule)] py-[var(--space-1)]">
      <blockquote className="font-serif text-[clamp(1.25rem,1.05rem+0.9vw,1.6rem)] font-medium leading-[1.4] tracking-[-0.005em] text-[var(--color-ink-strong)]">
        {text}
      </blockquote>
      {attribution && (
        <figcaption className="mt-2 font-[var(--font-archivo)] text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-[var(--color-muted)]">
          {attribution}
        </figcaption>
      )}
    </figure>
  );
}

// The packed data table (the getLogs CU-cost comparison). Breaks the measured
// prose column to its own width and scrolls rather than overflowing the page at
// 375px; mono value columns, 1px rules, tight rows (spec-sheet density).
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
    <figure className="my-[var(--space-2)] overflow-x-auto rounded-[4px] border border-[var(--color-rule)]">
      <table className="w-full min-w-[36rem] border-collapse text-left">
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
            <tr key={ri} className="border-b border-[var(--color-rule)] last:border-b-0">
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

// The IN PROGRESS stamp + the "what this will cover" outline. An informational
// status (info-slate ring glyph), not an error and not an empty state: this is a
// deliberate, honest, finished-looking short page (the same pattern the docs
// surface uses for its in-progress sub-pages).
function StubNotice({ outline }: { outline?: string[] }) {
  return (
    <div className="my-[var(--space-2)] rounded-[4px] border border-[var(--color-rule)] bg-[var(--color-paper-1)] p-[clamp(1rem,3vw,1.5rem)]">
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
      <p className="mt-3 font-serif text-[1.05rem] leading-[1.6] text-[var(--color-ink)]">
        This teardown is written and expanding. The orientation above is the
        thesis; the full write-up below is in progress. The behavior it describes
        ships in the library today, so the linked guides and the Playground demos
        already cover the mechanism while this piece fills in.
      </p>
      {outline && outline.length > 0 && (
        <div className="mt-4 border-t border-[var(--color-rule)] pt-3">
          <p className="font-[var(--font-archivo)] text-[0.625rem] font-semibold uppercase tracking-[0.08em] text-[var(--color-muted)]">
            What this teardown will cover
          </p>
          <ul className="mt-2 flex flex-col gap-1.5">
            {outline.map((line, i) => (
              <li
                key={i}
                className="flex gap-2 font-serif text-[0.95rem] leading-[1.5] text-[var(--color-ink)]"
              >
                <span aria-hidden="true" className="mt-[2px] font-[var(--font-mono)] text-[0.8em] text-[var(--color-muted)]">
                  ·
                </span>
                <BlogInline text={line} onPanel />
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
  block: BlogBlock;
  snippets: Map<string, { code: string; language: "bash" | "typescript" | "python" | "jsonc" | "text"; filename?: string; label?: string }>;
}) {
  switch (block.type) {
    case "heading":
      return <AnchorHeading id={block.id} text={block.text} level={block.level} />;
    case "prose":
      return (
        <p className="my-[var(--space-1)] font-serif text-[var(--text-body)] leading-[1.65] text-[var(--color-ink)]">
          <BlogInline text={block.md} />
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
    case "diagram":
      return <BlogDiagram diagramId={block.diagramId} caption={block.caption} />;
    case "quote":
      return <PullQuote text={block.text} attribution={block.attribution} />;
    case "table":
      return <TableBlock columns={block.columns} rows={block.rows} caption={block.caption} />;
    case "stub-notice":
      return <StubNotice outline={block.outline} />;
    default:
      return null;
  }
}

export function PostArticle({
  post,
  snippets,
}: {
  post: BlogPost;
  snippets: { id: string; code: string; language: "bash" | "typescript" | "python" | "jsonc" | "text"; filename?: string; label?: string }[];
}) {
  const snippetMap = React.useMemo(
    () => new Map(snippets.map((s) => [s.id, s])),
    [snippets],
  );
  return (
    // The measured reading column (~70ch). overflow-wrap:anywhere is a defensive
    // backstop so a long inline token or URL in prose wraps instead of forcing the
    // page to scroll at 375px; code blocks, tables, and figures carry their own
    // overflow-x-auto scroll containers.
    <div className="max-w-[70ch] [overflow-wrap:anywhere]">
      {post.body.map((block, i) => (
        <BlockRenderer key={i} block={block} snippets={snippetMap} />
      ))}
    </div>
  );
}
