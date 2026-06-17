# Failband bug-hunt (Phase 8 wave A)

P0 = 0. (The 3 code-review P1s, backfill stale range / gateway slug / provider-table ARIA, are already fixed and not re-reported.)

## P1
- **P1-1 contact retry flow** (components/contact/intake-form.tsx:291): `NetworkErrorPanel` is always passed `retrying={false}`, and the panel only renders when `status === "error"`, so on Try Again the error panel vanishes and the in-flight state never shows. FIX: track a `retrying` boolean (or pass `status === "submitting"`) and keep the error panel mounted through the retry.
- **P1-2 FailoverSimulator render-phase mutation** (components/playground/failover-simulator.tsx:67 + lib/playground/failover-machine.ts:581,664): `registerSeed(seedProviders)` runs in the render body, mutating a module-level `SEED_BY_ID` map during render; the reducer RESET reads `SEED_BY_ID[p.id]!` (non-null assertion) and can throw under React 19 Strict/concurrent render. SIGNATURE surface. FIX: move `registerSeed` into useMemo/useEffect keyed on seedProviders, or pass the seed lookup into `initFailoverState`.

## P2
- **P2-1 backfill re-run during transient phase** (components/playground/backfill-walker.tsx:80): `canRun` allows RUN during `cap-hit`/`checkpointing`, discarding the in-progress walk. FIX: exclude those phases too.
- **P2-2 status composite RPS drift** (components/status/status-console.tsx:89,130): `liveHealth` (ambient-nudged) feeds CompositeRow while raw `providers` feed ProviderTable, so composite RPS stops matching the per-provider sum after the first tick (breaks the honest-numbers thesis). FIX: drop the ambient nudge on the composite, or nudge each provider proportionally.
- **P2-3 spend-calculator band count-up** (components/pricing/spend-calculator.tsx:150): the count-up regex replaces only the first `$` token, so a two-ended band shows a briefly-wrong mid-tween value. FIX: tween both endpoints, or skip count-up for bands.
- **P2-4 duplicated EMAIL_RE** (components/gateway/signup-panel.tsx:28 + app/gateway/actions.ts:26): two copies risk client-passes/server-rejects desync. FIX: export one, import in both.

## P3
- **P3-1** lib/data/mock/mock-adapter.ts:75 console.log leaks intake data to server stdout. FIX: remove or gate on NODE_ENV==="development".
- **P3-2** components/docs/docs-shell.tsx:352 mobile drawer role="dialog" missing aria-labelledby.
- **P3-3** components/docs/docs-shell.tsx:686 "Edit this page on GitHub" link targets a fictional 404 repo path. FIX: drop or gate behind an env.
