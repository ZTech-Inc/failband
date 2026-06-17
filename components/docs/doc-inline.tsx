// components/docs/doc-inline.tsx
//
// A tiny, safe inline renderer for the docs prose `md` strings. The doc content
// model carries lightweight inline markup only (bold **...**, inline code `...`,
// and links [text](href)); there is no block-level Markdown in a single `md`
// string (blocks are modeled explicitly as DocBlock types). So this is a small
// tokenizer, not a Markdown engine: it splits on those three patterns and renders
// real React nodes (no dangerouslySetInnerHTML, no HTML injection). Inline code
// becomes a Paper-1 code chip in JetBrains Mono (DESIGN.md Code Chip); links to
// internal routes are Next links carrying `.link-underline-draw`; external links
// open safely. Everything else is plain text, so an unmatched `*` or `[` renders
// literally rather than breaking.

import * as React from "react";
import Link from "next/link";
import { safeHref } from "@/lib/safe-href";

// Ordered: links first (so a `[a](b)` with code inside is handled), then bold,
// then inline code. Each capture group is rendered as its kind. The pattern is a
// string so a fresh stateful RegExp is constructed per call (no shared lastIndex).
const INLINE_PATTERN = "(\\[[^\\]]+\\]\\([^)]+\\))|(\\*\\*[^*]+\\*\\*)|(`[^`]+`)";

function renderLink(token: string, key: number, onPanel: boolean): React.ReactNode {
  const m = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
  if (!m) return token;
  const [, text, href] = m;
  const safe = safeHref(href);
  // Reject disallowed schemes (javascript:, data:, etc.) by rendering plain text.
  if (safe === null) return text;
  const internal = safe.startsWith("/") || safe.startsWith("#");
  // On a Paper-1 ground (callouts, checklists, the in-progress block), the lighter
  // ochre falls just under AA (4.21:1), so links there use the darker brick-pressed
  // ochre (4.94:1 on Paper-1, AA pass). The .link-underline-draw underline animates
  // on currentColor, so the override flows through cleanly.
  const style = onPanel ? { color: "var(--color-brick-pressed)" } : undefined;
  if (internal) {
    return (
      <Link key={key} href={safe} className="link-underline-draw" style={style}>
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
      style={style}
    >
      {text}
    </a>
  );
}

export function Inline({
  text,
  onPanel = false,
}: {
  text: string;
  /** True when the text renders on a Paper-1 panel (callout/checklist/in-progress). */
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
      out.push(renderLink(link, key++, onPanel));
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
          className="rounded-[2px] bg-[var(--color-paper-1)] px-[6px] py-[1px] font-[var(--font-mono)] text-[0.85em] text-[var(--color-ink)]"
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
