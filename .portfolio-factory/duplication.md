# Failband duplication scan (Phase 8 wave A)

Phase 5 `extract` already consolidated the scroll-reveal wrappers (components/ui/reveal.tsx). Remaining genuine 3+-same-intent clusters:

1. **`fmtBlock` / `fmt` (n.toLocaleString("en-US"))** -- 7 private copies: components/schematics/failover-band.tsx:62, components/schematics/getlogs-walker.tsx:33, components/docs/doc-diagrams.tsx:114, components/blog/blog-diagrams.tsx:44, components/library/repo-stats.tsx:28, lib/playground/failover-machine.ts:652, lib/playground/backfill-machine.ts:199. Suggested home: a `fmtBlock` export in lib/utils.ts.
2. **Copy-confirm hook (useState + setTimeout ref + clipboard.writeText + 1500ms reset)** -- 3 sites: components/library/copy-button.tsx:38, components/about/copy-chip.tsx:29, components/gateway/endpoint-url.tsx:20. Suggested home: lib/use-copy.ts.
3. **SVG mono font-stack constant** -- 3 sites: components/home/adopt-schematics.tsx:22, components/library/schematics.tsx:33, components/about/schematics.tsx:35. Suggested home: an exported constant.

Decision (orchestrator): these are benign maintainability items, not defects. Deferred to a future cleanup to avoid Wave-B file-ownership conflicts; recorded here and in README known-limitations. Not blocking the walk-away contract.
