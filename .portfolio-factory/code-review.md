# Code review, Failband (Phase 5, Consolidate)

Reviewer: code-reviewer (opus). Scope: correctness, security, React/Next pitfalls, a11y basics (code-level), dead patterns, types. Review-only; nothing fixed. P0/P1 feed the Phase 7 fix plan.

Gate state at review time: `npx tsc --noEmit` clean (exit 0); `npm run build` clean (exit 0), all 29 routes generate. The build catches nothing; every finding below is something the compiler and bundler pass.

Counts: P0 = 0 · P1 = 3 · P2 = 8 · P3 = 6.

Security verdict: PASS. There is no `dangerouslySetInnerHTML` anywhere in `app/`, `components/`, or `lib/` (the blog and docs prose render through hand-written ordered tokenizers, `components/blog/blog-prose.tsx` and `components/docs/doc-inline.tsx`, that emit real React nodes only). No unsanitized data reaches the DOM. No secrets or keys live in client code (the `process.env.ALCHEMY_KEY*` occurrences in `components/library/snippets.ts` and `lib/data/mock/data.ts` are text INSIDE displayed code-sample string literals, not real env reads). Server actions validate at the boundary. `next.config.ts` `images.remotePatterns` is scoped to two known hosts. One forward-looking note (P2-SEC) below for the future api/db swap.

---

## P1 (real defect, fix)

### P1-1. Backfill "Run backfill" runs on the STALE committed range, not the just-typed one
`components/playground/backfill-walker.tsx:172-180` (the Run onClick) and `lib/data/../backfill-machine.ts:234-244` (the `RUN` case).
Problem: the Run handler dispatches `commitRange(...)` (which sends `SET_RANGE`) and then, in the SAME handler, dispatches `RUN`. Both dispatches batch against the CURRENT state. The `RUN` reducer case reads `state.from` / `state.to`, which have NOT yet been updated by the just-queued `SET_RANGE`. So if the reader edits a range field and clicks Run without first blurring the input, the walk runs on the PREVIOUS committed range while the inputs show the new one. The local `validateRange(Number(fromStr...), ...)` guard in the handler validates the new strings, but `RUN` then re-initialises from stale `state.from/to`. Repro: load page, change "To block" to a different valid value, click Run without tabbing out, watch the console range bar walk the old range.
Fix: make `SET_RANGE` + run atomic. Either add a `RUN_WITH_RANGE`/`SET_AND_RUN` action that sets the range and starts in one reducer pass, or in the handler compute the parsed numbers once and dispatch a single action carrying them (and have `RUN` accept an optional `{from,to}` override). Do not rely on two sequential dispatches reading each other's result.

### P1-2. `provider-table.tsx` ARIA grid double-counts rows; `aria-rowcount` is wrong
`components/status/provider-table.tsx:380-401` (plus `WideRow` 184 and `NarrowCard` 253).
Problem: the table is a hand-built `role="table"`. For EVERY provider it renders BOTH a `WideRow` (`role="row"`, hidden below `md` via `hidden md:grid`) AND a `NarrowCard` (`role="row"`, hidden at/above `md` via `md:hidden`). CSS `display:none` removes a node from the accessibility tree, so at any one viewport only one set is exposed, which is fine for SR users at a fixed width. But `aria-rowcount={ordered.length + 1}` is computed as if there were one row per provider, while the DOM contains `2 * ordered.length + 1` rows with `role="row"`. A screen reader that surfaces row positions ("row 5 of 8") will report inconsistent / out-of-range positions because the rowcount does not match the live (single-track) row set, and the relationship breaks if a future change ever shows both tracks. This is a genuine ARIA-grid correctness defect, not a nit.
Fix: drop `aria-rowcount` (simplest, the grid is not virtualized so the count carries little value), OR give the responsive tracks honest counts, OR collapse to a single row component that reflows with CSS rather than two parallel `role="row"` trees. A dedicated accessibility-tester runs Phase 8; this one is concrete enough to fix now.

### P1-3. Gateway endpoint slug is a constant mangled word ("ateway"), not per-request
`app/gateway/actions.ts:62-63`.
Problem: `const slug = confirmationId.toLowerCase().replace(/[^a-z0-9]/g, "").slice(-6) || "newteam";`. The mock confirmationId is `FB-${Date.now()}-${tier.toUpperCase()}` with `tier:"gateway"`, so after lowercasing and stripping non-alphanumerics the string ends in `...gateway`, and `.slice(-6)` returns the last six characters of "gateway", which is `"ateway"` on every single submission. The success panel then shows `https://gateway.failband.dev/v1/eth/ateway` for everyone. The intent (a plausible per-request endpoint slug) is not met, and "ateway" reads as a visible truncation bug to anyone who notices. The comment on line 61 ("A plausible per-request endpoint slug") is now false.
Fix: derive the slug from the unique part of the id, e.g. take the digits of the timestamp (`confirmationId.match(/\d+/)?.[0].slice(-6)`), or base36-encode `Date.now()`, so it varies per request and does not spell a sliced word. Keep it deterministic if reproducibility matters.

---

## P2 (should fix)

### P2-SEC. The prose tokenizers are safe today but trust `href` verbatim for the future real-data swap
`components/blog/blog-prose.tsx:22-45`, `components/docs/doc-inline.tsx:22-51`.
The renderers emit React nodes (no raw HTML), so there is no XSS today and the content is trusted mock data. But the link branch passes the captured `href` straight into `<Link href>` / `<a href>` with no scheme allowlist. Today every link target is hand-authored canon, so this is not exploitable. The moment `getDocPage` / `getBlogPost` is wired to a real api/db source (the whole point of the adapter layer), a `[text](javascript:alert(1))` in stored prose would render a clickable `javascript:` URL. The spec explicitly flags this matters "for the future api/db swap, not just the mock."
Fix: in `renderLink`, treat as a real link only when `href` is internal (`/` or `#`) or matches `^https?:`/`^mailto:`; otherwise render the text as plain (or strip the scheme). One guard, shared by both renderers if they ever get consolidated.

### P2-1. `FailoverSimulator` mutates module-global seed state during render
`components/playground/failover-simulator.tsx:67` (`registerSeed(seedProviders)` in the component body) and `failover-machine.ts:664-670` (`SEED_BY_ID` module map, mutated by `registerSeed`).
Problem: `registerSeed` writes to a module-level object as a side effect during the render phase. React 19 may invoke render multiple times (concurrent features, StrictMode double-render); a render-phase write to shared module state is exactly what the rules of React forbid. It is idempotent so it does not currently corrupt anything, but it is fragile and will surprise the next maintainer (e.g. two simulator instances, or a future RSC boundary). The `SEED_BY_ID` global also means the pure reducer is not actually pure with respect to module state.
Fix: move `registerSeed(seedProviders)` into a `useEffect`/`useMemo` (it only needs to run when `seedProviders` changes), or pass the seed map into the reducer via `initFailoverState` / action payloads so the reducer does not reach into module globals at all.

### P2-2. Docs mobile drawer is `role="dialog" aria-modal="true"` with NO focus trap
`components/docs/docs-shell.tsx:304-351` (panel) and `133-153` (the open effect).
Problem: the open effect moves focus into the panel, handles Escape, locks body scroll, and restores focus on close, all good. But Tab is not trapped: keyboard focus can leave the sheet and land on the page content behind the backdrop while `aria-modal="true"` claims the rest of the page is inert. The spec calls out "focus management on the docs mobile drawer" specifically. (The site's OTHER modal, `nav-bar.tsx`, uses Base UI `Dialog` which traps focus correctly, so this hand-rolled one is the outlier.)
Fix: trap Tab within `panelRef` (cycle first/last focusable on Tab/Shift+Tab), or reuse the Base UI `Dialog` primitive here as the nav bar does. Phase 8 has an accessibility-tester; noting once per the spec.

### P2-3. `app/error.tsx` and `app/not-found.tsx` are off-design scaffold placeholders
`app/error.tsx:18-31`, `app/not-found.tsx:11-21`.
Problem: both use raw Tailwind palette classes (`text-gray-500`, `text-gray-600`, `text-2xl`, `font-bold`) instead of the design tokens, render with NO NavBar/Footer chrome, and use off-system type. Every other route's error/not-found state is carefully in-voice (`app/docs/not-found.tsx`, `components/blog/blog-not-found.tsx`, `app/gateway/error.tsx`, `components/status/console-states.tsx`). These two root files read as un-migrated create-next-app boilerplate and violate the no-gray-palette / hairline-not-shadow / in-voice-copy rules in CLAUDE.md.
Fix: restyle both to the paper/ink tokens with NavBar + Footer and field-manual copy, matching the established not-found/error voice. (Also `app/error.tsx:21` renders `error.message` directly; in Next prod the server message is redacted to a digest so this does not leak server internals, but a client-thrown error shows its raw message; pair the restyle with a generic in-voice line and keep the detail to `console.error`.)

### P2-4. `useAmbientHealth` perturbs band RPS/429 but the provider table shows static per-provider numbers
`components/status/status-console.tsx:47-73, 89, 122-130`.
Problem: `liveHealth` (ambient-nudged) feeds the `CompositeRow`, but `ProviderTable` receives the raw `providers` (line 130), whose per-provider `rpsCurrent` values sum to exactly the UN-nudged band RPS (verified: 62+8+38+0+45+29+53 = 235 = `bandHealth.rpsCurrent`). Once the ambient tick fires, the composite RPS readout drifts a few percent while the per-provider rows stay fixed, so the displayed composite no longer equals the sum of the visible rows. On a console whose entire thesis is "honest numbers," a top-line that does not reconcile with its own rows is a credibility nick a sharp viewer will catch.
Fix: either nudge the per-provider rows from the same seed so they continue to sum to the composite, or leave the composite static too (the needle-settle on window-toggle already supplies liveness). Keep one source of truth for "RPS now."

### P2-5. `spend-calculator.tsx` mid-tween shows a half-updated dollar band
`components/pricing/spend-calculator.tsx:142-163` (`useAnimatedBand` tick), formatter at 150-154.
Problem: the count-up rebuilds the string with `target.replace(/\$([\d,]+(?:\.\d+)?)/, ...)`, which replaces only the FIRST dollar figure. For a two-ended band like `"$148 to $236 / mo"` the low number animates while the high number stays frozen at its final value, so mid-animation the row reads e.g. `"$192 to $236 / mo"` before snapping to the correct full band on completion. Self-corrects, so it is cosmetic, but it is a visibly wrong intermediate number on the pricing page's centerpiece.
Fix: interpolate both endpoints (parse lo and hi, tween each, reformat the whole band each frame), or skip the count-up for multi-value bands and only animate single-figure results.

### P2-6. Gateway sign-up has TWO email regexes that can disagree
`components/gateway/signup-panel.tsx:28` (client `EMAIL_RE`) and `app/gateway/actions.ts:26` (server `EMAIL_RE`).
Problem: the same pattern is duplicated in the client panel and the server action. They happen to be identical character-for-character today, so behavior is consistent, but a future edit to one and not the other yields a client/server validation mismatch (the field passes the inline check, then the action rejects it, or vice versa) with confusing UX. This is a maintainability defect, not a live bug.
Fix: export one `EMAIL_RE` (e.g. from a shared `lib/` validator or from the action module) and import it in both places.

### P2-7. `EditLine` "Edit this page on GitHub" points at a non-existent repo path
`components/docs/docs-shell.tsx:686-699`.
Problem: the link is `https://github.com/failband/failband/edit/main/docs/${path}.md`. This is a fictional repo (the whole product is a portfolio mock) AND the docs content does not live in `docs/*.md` files in this project, so the link 404s if clicked. For a surface whose craft goal is "reads like a real repo," a dead "edit on GitHub" is a small honesty crack.
Fix: drop the line, or point it at a real target, or gate it behind a real `GITHUB_DOCS_BASE` env that is unset here so the line does not render. Low effort.

---

## P3 (nit)

### P3-1. Known Base UI `nativeButton` warning on `/`, `/library`, `/gateway`
Per the spec this is already deferred to Phase 8 (the `Button render={<Link/>}` / `<a>` composition emits Base UI's nativeButton console warning). Noted once, not belaboring. No action here.

### P3-2. `app/contact/actions.ts` swallows the failure with a bare `catch {}`
`app/contact/actions.ts:32-36`. The action correctly returns a typed `{ ok:false }` instead of throwing across the boundary (good), but the caught error is discarded entirely; even a `console.error` would help diagnose a real adapter failure once api/db is wired. Trivial.

### P3-3. `lib/data/mock/mock-adapter.ts` returns shared mutable references
`mock-adapter.ts:35-65`. `listProviders`, `getBandHealth`, etc. return the imported seed arrays/objects by reference (only `listBlogPosts` copies, to sort). A client that mutates a returned array would corrupt the seed for the next reader in the same server process. Not exploited today (callers treat data as read-only), but a real adapter would return fresh objects; consider returning shallow copies for parity. Minor.

### P3-4. `provider-table.tsx` sparkline `key` includes `window` to force remount-on-toggle
`provider-table.tsx:89, 290, 315`. Keying the `Sparkline` on `${provider.id}-${metric}-${window}` deliberately remounts it to replay the draw-in each time the window changes. This is intentional (documented at line 88) and correct, but it is a remount-per-interaction pattern; if the draw-in is ever deemed too much on toggle, this is where to switch to a keyed value transition instead. No defect; noting the pattern.

### P3-5. `useCountUp` deps lint-suppressed; `from` excluded intentionally
`components/status/use-count-up.ts:48-49`. The `eslint-disable-next-line react-hooks/exhaustive-deps` omits `durationMs`, `startValue`/`from` from the effect deps on purpose (run once per `target`/`enabled`). Correct for the intended one-shot behavior, but the suppression hides that changing `durationMs` at runtime would not take effect. Fine as-is; flagging the suppression exists.

### P3-6. `app/blog/page.tsx:75` casts `t as BlogTag` when filtering present tags
`app/blog/page.tsx:75`. `present` is a `Set<string>` filtered against `TAG_ORDER.includes(t as BlogTag)`. The cast is to satisfy `.includes` typing on a literal-union array; it is sound because `t` originates from real `BlogTag[]` data, but `TAG_ORDER.includes(t)` could be typed without the cast via an `as readonly string[]` on `TAG_ORDER`. Cosmetic type tidy.

---

## What was checked and is clean (no findings)

- Adapter layer: the `DataAdapter` contract (`lib/data/adapter.ts`) is fully and exactly implemented by `mock-adapter.ts`; `getAdapter()` (`lib/data/index.ts`) switches on `DATA_SOURCE` with `mock` as the safe default; `api/api-adapter.ts` and `db/db-adapter.ts` implement every method as a `NotImplemented` throw with a helpful message. No data access bypasses the adapter (every `page.tsx` calls `getAdapter()`; client components receive data via props; forms go through server actions). Types in `types.ts` carry no `any`.
- Server actions: `submitIntake` (`app/contact/actions.ts`) and `createEndpoint` (`app/gateway/actions.ts`) are `"use server"`, validate input at the boundary (gateway checks email, builds a typed `EngagementIntake`), return typed results instead of throwing across the boundary, and route through `getAdapter().submitEngagementIntake`. The contact form's `<fieldset disabled={submitting}>` is a correct double-submit guard.
- Deterministic state machines: `failover-machine.ts` and `backfill-machine.ts` are pure `(state, action)` reducers with no `Math.random` and no wall clock (the only clock is an explicit `TICK`/`STEP` the UI dispatches on a fixed interval). The eject/reroute/probe lifecycle, the `rankActive` canon rule (block height, then latency, then cost), the `LOG_BUFFER_CAP` trim, and the crash/resume-from-checkpoint path all read correctly. The `densityAt` / `modeledLogCount` log-density model is deterministic and the default range trips the 10k cap as documented. (Caveat: the `RUN` wiring bug is P1-1 above; the machine itself is sound.)
- Pricing math: `components/pricing/calc.ts` matches the documented canon. `cuPerReq(g) = 5 + 70g` (`CU_BASE + CU_GETLOGS_PREMIUM*g`); payg = `R*cu*P_cu`, flat = `R*rate`, selfhost = `node_mo + audit/12`; `cheapest` is chosen by midpoint; crossover A (getLogs-share, R cancels) and crossover B (volume ~90 to 100M) hold. Ranges are honest (single figure only when lo and hi round equal). No false precision.
- Status data internal consistency (`lib/data/mock/data.ts`): per-provider `rpsCurrent` sums to `bandHealth.rpsCurrent` (235); composite uptime (99.94/99.96/99.93) sits inside the per-provider spread and is never 100; the ejected provider shows `rpsCurrent: 0`. (The runtime drift introduced by the ambient nudge is P2-4.)
- React/Next boundaries: `home-motion.tsx` is a thin `"use client"` GSAP wrapper around already-server-rendered children, so the LCP hero stays SSR (the prior SSR `"use client"` fix holds; no server-rendered Framer-motion tree remains, the shared `MotionProvider` is mounted once in `layout.tsx`). `lib/use-mounted.ts` uses `useSyncExternalStore` correctly (server snapshot false, client true) to gate the sparkline draw-in without a hydration mismatch. `useCountUp` / `useNeedleValue` render the settled value on server + first paint and drive animation only inside rAF, all reduced-motion-guarded. GSAP work is `useGSAP`-scoped with `gsap.matchMedia()` reduced-motion gates and `mm.revert()` cleanup; `ScrollTrigger` and plugins are registered once at module scope. `next/image` is only ever reached through the `ThemedImage` resolver (manifest is intentionally empty; `remotePatterns` scoped). Every route exports `metadata` or `generateMetadata` (including `docs/not-found.tsx` and the dynamic blog route); each page has exactly one `<h1>`; `not-found` handling is in-voice on docs/blog/status and present at root.
- a11y basics (positives): the `TimeWindowToggle` is a proper `radiogroup` with roving tabindex, arrow/Home/End keys, visible focus ring, and a non-color (underline-rule) active cue; status pills carry a distinct glyph PLUS a stamped label (never color alone) with accessible names; the `Sparkline` is keyboard-operable (`tabIndex=0`, arrow/Escape, `role="img"` + `aria-label`) with a >=44px hit target; the contact stepper moves focus to the panel heading on step change and skips it on first mount; form controls have associated `<label>`s and errors wired via `aria-describedby` + `role="alert"`; the dark-surface `text-brick` ochre was fixed via the `.dark --color-brick` override (line 184) and is NOT re-flagged. No NEW dark-surface contrast issue found (the dark dashboard/console deliberately use `dk-text` for small stamps and reserve ochre for >=3:1 affordances).
- Types: zero `any` in app/component/lib code (the one `// ...any chunk...` is a comment); zero `@ts-ignore`/`@ts-expect-error`/`@ts-nocheck`; the handful of `as` casts (`status as PillState` in `app/page.tsx`/`status-band.tsx`, `t as BlogTag` in `app/blog/page.tsx`, `{} as Record<T,string>` reducer seed in `intake-config.ts`, `as Element` for a GSAP trigger) are all narrowing-to-compatible or builder-seed casts, none unsafe. `tsc --noEmit` is clean and strict.

Build/typecheck at review close: `tsc --noEmit` exit 0; `npm run build` exit 0 (29/29 routes).
