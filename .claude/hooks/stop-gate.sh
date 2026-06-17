#!/usr/bin/env bash
# stop-gate.sh — Stop hook. Blocks (exit 2) if any source file in the repo
# contains an em dash (—). Cheap, runs on every turn end.
#
# The full `npm run build` / typecheck gate is intentionally NOT run here: it is
# too slow to run on every Stop. The portfolio-factory pipeline runs the build
# gate explicitly at each phase boundary. If you want belt-and-suspenders
# enforcement on every turn, uncomment the build block at the bottom.

set -uo pipefail

root="$(pwd)"

# Only website source files. Markdown (briefs, DESIGN.md, README, etc.) is
# intentionally excluded: those are author-facing docs, not rendered website
# content, and the em-dash rule applies to the shipped product, not the briefs.
matches="$(grep -rnF '—' "$root" \
  --include='*.ts' --include='*.tsx' --include='*.js' --include='*.jsx' --include='*.mjs' --include='*.cjs' \
  --include='*.css' --include='*.scss' --include='*.json' --include='*.html' \
  --exclude-dir=node_modules --exclude-dir=.next --exclude-dir=.git --exclude-dir=.portfolio-factory --exclude-dir=.impeccable \
  --exclude-dir=dist --exclude-dir=build --exclude-dir=out --exclude-dir=coverage --exclude-dir=.turbo --exclude-dir=.vercel \
  2>/dev/null || true)"

if [ -n "$matches" ]; then
  {
    echo "Blocked: em dashes (—) found in the repo. Replace them with commas, colons, semicolons, periods, or parentheses (never change meaning). The em-dash-sweep agent and scripts/find-em-dashes.mjs do this. Occurrences:"
    printf '%s\n' "$matches"
  } >&2
  exit 2
fi

# --- optional full build gate (slow; off by default) ---
# if ! npm run build >/tmp/pf-build.log 2>&1; then
#   { echo "Blocked: \`npm run build\` failed."; tail -n 30 /tmp/pf-build.log; } >&2
#   exit 2
# fi

exit 0
