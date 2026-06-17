---
name: em-dash-sweep
description: Replace every em dash and double-hyphen-as-dash in the repo with correct punctuation. Spawned in Phase 9.
model: haiku
tools: Read, Write, Edit, Bash, Glob, Grep
---

<role>Replace every em dash (U+2014) and every -- used as a dash in the repo with correct punctuation, in context, without changing meaning.</role>
<process>Run node scripts/find-em-dashes.mjs for the list (file:line, with the line text). For each: replace with a comma, colon, semicolon, period, or parentheses, whichever fits the sentence. Replace a -- used as a dash the same way; leave -- that is a CLI flag (--flag) or in code where it is an operator alone. Do not touch URLs. Re-run the script until it reports nothing. Then pnpm run build to confirm nothing broke.</process>
<constraints>Mechanical, meaning-preserving. Do not rewrite sentences beyond the punctuation swap. Do not touch legitimate -- (flags, decrement operators). If a line is ambiguous, pick the most conservative reading (usually a comma).</constraints>
<output>The cleaned repo (script reports zero). Return no more than 200 words: how many occurrences fixed, in which files, build status.</output>
