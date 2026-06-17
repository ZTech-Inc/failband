# Failband fix plan (Phase 6 -> Phase 7)

Sources: critique.md (8.5/10, 1 P1 caps the score), audit.md (19/20), code-review.md (P0=0, P1=3).
Baseline: P0 = none. App builds 29/29 routes, tsc + lint clean, security PASS (no dangerouslySetInnerHTML; tokenizers emit React nodes).

## P1 (must fix)
1. [a11y][harden] `.chip-select` selected label = brick 4.21:1 on paper-1 (small text, needs 4.5). Live on /library tabs (contact/blog already override locally). FIX: raise the SHARED `.chip-select` selected label to >=4.5 (brick-pressed #A5441F ~4.94, or ink-strong) in globals.css; then DROP the per-page local overrides in contact/blog/library so all chips use the corrected default. OWNER: fix-a11y-shared
2. [a11y][harden] Base UI nativeButton: button-as-link drops native semantics on 6 CTAs (hero.tsx:92,96; app/page.tsx:207,211; library/page.tsx:129,133,310,314; gateway/page.tsx:54,57,168,171). WCAG 4.1.2. FIX: a proper link-styled control (Button rendered as anchor with nativeButton handled, or a LinkButton) -> zero console warnings + correct anchor semantics. OWNER: fix-a11y-shared
3. [a11y] provider-table double role="row" per provider -> wrong aria-rowcount (status/provider-table.tsx:380). WCAG 1.3.1. FIX: one logical row per provider, correct aria-rowcount/rowindex. OWNER: fix-correctness
4. [correctness] Backfill "Run" uses the stale committed range, not the just-typed one (playground/backfill-walker.tsx:172 + backfill-machine RUN). SIGNATURE surface. FIX: RUN uses the current typed range. OWNER: fix-correctness
5. [correctness] Gateway endpoint slug = constant "ateway" every submit (gateway/actions.ts:62, bad slice). FIX: real per-request slug. OWNER: fix-correctness

## P2 (fix now, cheap)
6. [security] prose link href has no scheme allowlist -> latent stored XSS once adapter is real api/db (blog-prose.tsx, doc-inline.tsx). FIX: allowlist http/https/mailto + relative (/, #); drop javascript:/data:. OWNER: fix-prose-href-docs
7. [a11y] docs mobile drawer = focus move, not a true Tab-trap (docs-shell.tsx). FIX: trap Tab within the drawer + restore focus on close. OWNER: fix-prose-href-docs
8. [responsive][layout] gateway dashboard inner table dense at 375 (dashboard-preview.tsx) -> reflow to stacked cards at narrow (as status does). OWNER: fix-correctness
9. [polish] app/error.tsx + app/not-found.tsx off-design -> field-manual brand treatment (read like an honest operational message; use the toolbox + tokens + in-voice copy). OWNER: fix-error-pages
10. [doc-sync] mirror the .dark --color-brick override (oklch 70% 0.140 45) into .impeccable/design.json + DESIGN.md dark section. OWNER: fix-a11y-shared

## Execution
4 fixers in parallel (disjoint file ownership): fix-a11y-shared, fix-correctness, fix-prose-href-docs, fix-error-pages. Each runs tsc+lint (no dev server). THEN polish (Opus, last refine command). THEN one consolidated browser-verify (nativeButton gone, chip AA, backfill uses typed range, gateway slug varies, no regression). Cap: 2 refine loops. Residual P3 + the gateway-375 density (if not fully solved) -> README known-limitations / Phase 8.
```
