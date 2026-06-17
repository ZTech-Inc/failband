// components/library/highlight.tsx
//
// A tiny, deterministic, brand-tinted syntax highlighter for the library code
// surfaces. Deliberately NOT a rainbow theme: the field-manual palette only.
// Comments -> muted; strings -> signal-green (a real value); numbers/block
// heights -> ink-strong; the verbatim error string -> signal-red; keywords and
// the `failband` identifier -> ochre (brand). Everything else is ink. This keeps
// code reading as printed-manual code, never a neon devtool.
//
// It tokenizes line-by-line with a small ordered regex pass. It is presentation
// only; the raw source is always copied verbatim by CopyButton (never this
// markup), per motion-plan 5.1.

import * as React from "react";

export type HighlightLang = "bash" | "typescript" | "python";

const C = {
  comment: "var(--color-muted)",
  string: "var(--color-signal-green)",
  number: "var(--color-ink-strong)",
  keyword: "var(--color-brick)",
  error: "var(--color-signal-red)",
  ink: "var(--color-ink)",
} as const;

const KEYWORDS_TS = [
  "import", "from", "export", "const", "let", "var", "async", "await",
  "function", "return", "new", "class", "extends", "if", "else", "for",
  "while", "try", "catch", "throw", "type", "interface", "of", "in",
];
const KEYWORDS_PY = [
  "import", "from", "as", "def", "return", "async", "await", "class",
  "if", "else", "elif", "for", "while", "try", "except", "with", "in",
  "and", "or", "not", "True", "False", "None", "self",
];
const KEYWORDS_BASH = ["npm", "pip", "i", "install", "yarn", "pnpm", "add"];

// The verbatim error string the brand always renders exactly (highlight red).
const ERROR_STRINGS = ["more than 10000 results", "more than 10,000 logs"];

interface Tok {
  text: string;
  color: string;
}

function tokenizeLine(line: string, lang: HighlightLang): Tok[] {
  // Whole-line comment fast-paths.
  const trimmed = line.trimStart();
  if (
    (lang !== "bash" && trimmed.startsWith("//")) ||
    (lang === "python" && trimmed.startsWith("#")) ||
    (lang === "bash" && trimmed.startsWith("#"))
  ) {
    return [{ text: line, color: C.comment }];
  }

  const keywords =
    lang === "typescript"
      ? KEYWORDS_TS
      : lang === "python"
        ? KEYWORDS_PY
        : KEYWORDS_BASH;

  const toks: Tok[] = [];
  // Master tokenizer: strings, line-comment tails, numbers, words, other.
  // Order matters: strings first so keywords inside strings are not recolored.
  const re =
    /("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|(\/\/[^\n]*|#[^\n]*)|(\b\d[\d_,.]*\b)|([A-Za-z_$][A-Za-z0-9_$]*)|(\s+)|([^\sA-Za-z0-9_$"'`]+)/g;

  let match: RegExpExecArray | null;
  while ((match = re.exec(line)) !== null) {
    const [whole, str, comment, num, word, ws, other] = match;
    if (str !== undefined) {
      const isError = ERROR_STRINGS.some((e) => str.includes(e));
      toks.push({ text: str, color: isError ? C.error : C.string });
    } else if (comment !== undefined) {
      // Inline comment only valid for the right language.
      const ok =
        (lang !== "bash" && comment.startsWith("//")) ||
        (lang === "python" && comment.startsWith("#")) ||
        (lang === "bash" && comment.startsWith("#"));
      toks.push({ text: comment, color: ok ? C.comment : C.ink });
    } else if (num !== undefined) {
      toks.push({ text: num, color: C.number });
    } else if (word !== undefined) {
      if (word === "failband") toks.push({ text: word, color: C.keyword });
      else if (keywords.includes(word)) toks.push({ text: word, color: C.keyword });
      else toks.push({ text: word, color: C.ink });
    } else if (ws !== undefined) {
      toks.push({ text: ws, color: C.ink });
    } else if (other !== undefined) {
      toks.push({ text: other, color: C.ink });
    } else {
      toks.push({ text: whole, color: C.ink });
    }
  }
  return toks;
}

export function Highlight({
  code,
  lang,
}: {
  code: string;
  lang: HighlightLang;
}) {
  const lines = code.replace(/\n$/, "").split("\n");
  return (
    <>
      {lines.map((line, i) => {
        const toks = tokenizeLine(line, lang);
        return (
          <span key={i} className="block">
            {line.length === 0 ? (
              " "
            ) : (
              toks.map((t, j) => (
                <span key={j} style={{ color: t.color }}>
                  {t.text}
                </span>
              ))
            )}
          </span>
        );
      })}
    </>
  );
}
