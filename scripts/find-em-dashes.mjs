#!/usr/bin/env node
// find-em-dashes.mjs — list every em dash (—, U+2014) and every "--" used as a dash
// in a project's source files. Exit 0 if clean, 1 if anything found.
//
// Usage:  node find-em-dashes.mjs [dir]    (defaults to cwd)
//
// "--" is only flagged when it looks like a dash (whitespace or a word character
// on at least one side, not "--flag", not "a--b" decrement, not inside a URL).
// The em dash is always flagged. The check is deliberately conservative on "--"
// and strict on "—".

import { readdir, readFile } from "node:fs/promises";
import { join, extname, basename } from "node:path";

const ROOT = process.argv[2] || process.cwd();

const SKIP_DIRS = new Set([
  "node_modules", ".next", ".git", "dist", "build", "out", "coverage",
  ".turbo", ".vercel", ".portfolio-factory", ".impeccable",
]);

// Only scan website source files. Markdown (briefs, DESIGN.md, README, etc.) is
// intentionally excluded: those are author-facing docs, not rendered website
// content, and the em-dash rule applies to the shipped product, not the briefs.
const TEXT_EXT = new Set([
  ".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs",
  ".css", ".scss", ".json", ".html",
]);

const EM_DASH = /—/;                 // —
// "--" with a space or word char adjacent, but not "--word" (CLI flag) and not in a URL.
const DASH_DASHES = /(?<![\w/-])--(?=\s)|(?<=\s)--(?![\w-])|(?<=\w)\s--\s(?=\w)/;

const hits = [];

async function walk(dir) {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const e of entries) {
    if (e.name.startsWith(".") && e.name !== ".env.example") {
      if (SKIP_DIRS.has(e.name)) continue;
    }
    if (SKIP_DIRS.has(e.name)) continue;
    const full = join(dir, e.name);
    if (e.isDirectory()) {
      await walk(full);
    } else if (e.isFile()) {
      const ext = extname(e.name);
      if (!TEXT_EXT.has(ext)) continue;
      if (basename(e.name) === "find-em-dashes.mjs") continue;
      await scan(full);
    }
  }
}

async function scan(file) {
  let content;
  try {
    content = await readFile(file, "utf8");
  } catch {
    return;
  }
  const lines = content.split(/\r?\n/);
  lines.forEach((line, i) => {
    if (EM_DASH.test(line)) {
      hits.push({ file, line: i + 1, text: line.trim(), kind: "em-dash" });
      return;
    }
    // "--" detection: skip lines that contain a URL with "--", an HTML comment
    // marker (<!-- -->), or YAML front-matter fences ("---") at column 0.
    const looksLikeNonDash =
      /https?:\/\/\S*--/.test(line) ||
      /<!--|-->/.test(line) ||
      /^---\s*$/.test(line);
    if (!looksLikeNonDash && DASH_DASHES.test(line)) {
      hits.push({ file, line: i + 1, text: line.trim(), kind: "double-hyphen-as-dash" });
    }
  });
}

await walk(ROOT);

if (hits.length === 0) {
  console.log("OK: no em dashes (—) or double-hyphen dashes (--) found.");
  process.exit(0);
}

console.log(`Found ${hits.length} occurrence(s) to fix (replace with commas, colons, semicolons, periods, or parentheses; never change meaning):\n`);
for (const h of hits) {
  const rel = h.file.startsWith(ROOT) ? h.file.slice(ROOT.length).replace(/^\/+/, "") : h.file;
  console.log(`  ${rel}:${h.line}  [${h.kind}]  ${h.text}`);
}
process.exit(1);
