// components/blog/blog-prose.tsx
//
// A tiny, safe inline renderer for the blog prose `md` strings. The blog content
// model (BlogBlock) carries lightweight inline markup only: bold (**...**),
// inline code (`...`), and links ([text](href)). There is no block-level Markdown
// in a single `md` string (blocks are modeled explicitly as BlogBlock types), so
// this is a small ordered tokenizer, not a Markdown engine: it splits on those
// three patterns and renders real React nodes (no dangerouslySetInnerHTML, no
// HTML injection). Inline code becomes a Paper-1 mono chip (DESIGN.md Code Chip /
// Mono-Is-Data); internal links are Next links carrying `.link-underline-draw`;
// external links open safely. An unmatched `*` or `[` renders literally rather
// than breaking. This is the blog's own copy of the idiom (the surface owns its
// renderer); it sets text in the reading body voice via its caller.

import * as React from "react";
import Link from "next/link";
import { safeHref } from "@/lib/safe-href";

// Ordered: links first, then bold, then inline code. A fresh stateful RegExp is
// constructed per call (no shared lastIndex).
const INLINE_PATTERN = "(\\[[^\\]]+\\]\\([^)]+\\))|(\\*\\*[^*]+\\*\\*)|(`[^`]+`)";

function renderLink(token: string, key: number): React.ReactNode {
  const m = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
  if (!m) return token;
  const [, text, href] = m;
  const safe = safeHref(href);
  // Reject disallowed schemes (javascript:, data:, etc.) by rendering plain text.
  if (safe === null) return text;
  const internal = safe.startsWith("/") || safe.startsWith("#");
  if (internal) {
    return (
      <Link key={key} href={safe} className="link-underline-draw">
        {text}
      </Link>
    );
  }
  return (
    <a
      key={key}
      href={safe}
      target="_blank"
      rel="noopener noreferrer"
      className="link-underline-draw"
    >
      {text}
    </a>
  );
}

/**
 * BlogInline: render lightweight inline markup as real React nodes.
 * `onPanel` switches the inline-code chip ground for use on a Paper-1 panel
 * (the stub orientation / pull-quote attribution), keeping the chip legible.
 */
export function BlogInline({
  text,
  onPanel = false,
}: {
  text: string;
  onPanel?: boolean;
}): React.ReactElement {
  const out: React.ReactNode[] = [];
  let last = 0;
  let key = 0;
  let match: RegExpExecArray | null;
  const re = new RegExp(INLINE_PATTERN, "g");
  while ((match = re.exec(text)) !== null) {
    if (match.index > last) out.push(text.slice(last, match.index));
    const [, link, bold, code] = match;
    if (link !== undefined) {
      out.push(renderLink(link, key++));
    } else if (bold !== undefined) {
      out.push(
        <strong key={key++} className="font-semibold text-[var(--color-ink-strong)]">
          {bold.slice(2, -2)}
        </strong>,
      );
    } else if (code !== undefined) {
      out.push(
        <code
          key={key++}
          className={
            onPanel
              ? "rounded-[2px] bg-[var(--color-paper-0)] px-[6px] py-[1px] font-[var(--font-mono)] text-[0.84em] text-[var(--color-ink)]"
              : "rounded-[2px] bg-[var(--color-paper-1)] px-[6px] py-[1px] font-[var(--font-mono)] text-[0.84em] text-[var(--color-ink)]"
          }
        >
          {code.slice(1, -1)}
        </code>,
      );
    }
    last = match.index + match[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return <>{out}</>;
}
