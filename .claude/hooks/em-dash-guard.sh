#!/usr/bin/env bash
# em-dash-guard.sh — PostToolUse hook (matcher: Edit|Write|MultiEdit).
# Blocks (exit 2) when the file that was just written/edited contains an em dash
# (—, U+2014). The portfolio-factory standard forbids em dashes; replace them
# with a comma, colon, semicolon, period, or parentheses.
#
# Receives the tool-call JSON on stdin. We pull tool_input.file_path from it.

set -uo pipefail

input="$(cat)"

extract_path() {
  # Prefer python3 (reliable JSON parse). Fall back to a crude grep if absent.
  if command -v python3 >/dev/null 2>&1; then
    printf '%s' "$input" | python3 -c 'import json,sys
try:
    d = json.load(sys.stdin)
except Exception:
    sys.exit(0)
ti = d.get("tool_input", {}) or {}
print(ti.get("file_path") or ti.get("path") or "")' 2>/dev/null
  else
    printf '%s' "$input" | grep -oE '"file_path"[[:space:]]*:[[:space:]]*"[^"]+"' | head -n1 | sed -E 's/.*"file_path"[[:space:]]*:[[:space:]]*"([^"]+)".*/\1/'
  fi
}

file_path="$(extract_path)"
[ -z "${file_path:-}" ] && exit 0
[ -f "$file_path" ] || exit 0

case "$file_path" in
  */node_modules/*|*/.next/*|*/.git/*|*/.portfolio-factory/*|*/.impeccable/*) exit 0 ;;
esac

# Skip markdown — briefs, DESIGN.md, README, and similar author-facing docs are
# not rendered website content, so the em-dash rule does not apply to them.
case "$file_path" in
  *.md|*.mdx|*.markdown) exit 0 ;;
esac

if grep -nF '—' "$file_path" >/dev/null 2>&1; then
  {
    echo "Blocked: $file_path contains an em dash (—)."
    echo "The portfolio-factory standard forbids em dashes. Replace each one with a comma, colon, semicolon, period, or parentheses, without changing the meaning. Offending lines:"
    grep -nF '—' "$file_path" || true
  } >&2
  exit 2
fi

exit 0
