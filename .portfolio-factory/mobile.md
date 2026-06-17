# Failband Mobile Responsiveness Report
Phase 8 Wave A | Widths: 375 / 834 / 1440 | Generated 2026-06-14
Playwright Chromium headless, READ-ONLY pass.

## Summary

Total verified findings: 2 (0 P0, 0 P1, 1 P2, 1 P3-class group)

No horizontal overflow found at any width on any route.

---

## Phase 4/7 Fix Verification

| Check | Result |
|---|---|
| Home 429-log + install panel fit at 375 | PASS: scrollWidth <= innerWidth on all 3 widths |
| Library install panel fits at 375 | PASS |
| Docs mobile nav opens and closes at 375 | PASS: "Open site menu" button present, drawer renders |
| About founders 1-col at 375 | PARTIAL FAIL: see P2 below |
| Gateway-375 table is now cards | PASS: no table overflow detected |
| Pricing table scrolls in-bounds at 375 | PASS |

---

## P2 Findings

### /about @375px: Founders grid is 2-col, not 1-col

The founders section uses `grid grid-cols-2 gap-x-8 gap-y-10 md:grid-cols-4`. At 375px the
computed `gridTemplateColumns` is `152.75px 152.75px` (two columns, each ~153px). The Phase 7
fix brief specified 1-col at 375. Two founder cards side-by-side at 153px each may clip names
or images depending on card content. No overflow of the page itself, but the intra-grid
presentation does not match the 1-col spec.

File: `components/about/` (wherever the founders grid is rendered)

---

## P3 Findings (tap-target group)

The following interactive elements measure under 44px in at least one dimension at 375px.
These are systemic issues with the nav link text size and some inline text links, not layout
breaks. None block use; all are reachable.

**Nav logo link "Failband"**: 80x15px across all routes. The wordmark anchor is the most
pervasive small target.

**Docs sidebar nav links at 375**: `<a>` elements inside the mobile-collapsed sidebar measure
304x29px (width OK, height under 44px). The slide-in panel lists navigation items at 29px
line-height; needs 44px min-height per item to meet WCAG 2.5.5.

**Selected instances by route:**

- `/` @375: "Playground" nav link (57x12px), "Watch it reroute" CTA inline link (112x20px)
- `/library` @375: "View on GitHub" badge (118x36px), footer text links (~14px tall)
- `/playground` @375: footer breadcrumb "Library" (39x14px)
- `/gateway` @375: "Create an endpoint" CTA button (296x41px, 3px under 44px height)
- `/contact` @375: "Next" step button (76x41px, 3px under 44px)
- `/this-route-does-not-exist` @375: "Back to home" and "Read the docs" links (338x42px, 2px under)

---

## Console Errors Per Route

Only `/this-route-does-not-exist` generates console errors: `[error] Failed to load resource:
the server responded with a status of 404 (Not Found)` at all three widths. This is the page
intentionally testing the not-found route and is expected behavior.

No console errors on any other route at any width.

---

## Route-Walk Status (all widths)

Every route rendered without a runtime error at 375, 834, and 1440. Dark routes (/status,
/gateway) render correctly at all widths. No route produced a blank screen or uncaught
exception.
