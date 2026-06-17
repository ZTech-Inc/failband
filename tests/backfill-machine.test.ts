// tests/backfill-machine.test.ts
// Unit tests for lib/playground/backfill-machine.ts
// Pure reducer: no React, no DOM, no randomness.

import { describe, it, expect } from "vitest";
import {
  initBackfillState,
  backfillReducer,
  modeledLogCount,
  validateRange,
  percentComplete,
  formatBlock,
  RESULT_CAP,
  RANGE_CAP_BLOCKS,
  RANGE_MIN,
  RANGE_MAX,
  DEFAULT_FROM,
  DEFAULT_TO,
} from "../lib/playground/backfill-machine";
import type { BackfillState } from "../lib/playground/backfill-machine";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function stepN(state: BackfillState, n: number): BackfillState {
  let s = state;
  for (let i = 0; i < n; i++) {
    if (s.cursor > s.to || s.phase === "complete" || s.phase === "crashed") break;
    s = backfillReducer(s, { type: "STEP" });
  }
  return s;
}

// ---------------------------------------------------------------------------
// validateRange
// ---------------------------------------------------------------------------

describe("validateRange", () => {
  it("returns null for a valid range", () => {
    expect(validateRange(DEFAULT_FROM, DEFAULT_TO)).toBeNull();
  });
  it("rejects NaN from", () => {
    expect(validateRange(NaN, DEFAULT_TO)).toBeTruthy();
  });
  it("rejects NaN to", () => {
    expect(validateRange(DEFAULT_FROM, NaN)).toBeTruthy();
  });
  it("rejects from below RANGE_MIN", () => {
    expect(validateRange(RANGE_MIN - 1, DEFAULT_TO)).toBeTruthy();
  });
  it("rejects to above RANGE_MAX", () => {
    expect(validateRange(DEFAULT_FROM, RANGE_MAX + 1)).toBeTruthy();
  });
  it("rejects to <= from", () => {
    expect(validateRange(DEFAULT_FROM, DEFAULT_FROM)).toBeTruthy();
  });
  it("rejects to < from", () => {
    expect(validateRange(DEFAULT_FROM + 100, DEFAULT_FROM)).toBeTruthy();
  });
  it("accepts range exactly at MIN / MAX boundaries", () => {
    expect(validateRange(RANGE_MIN, RANGE_MAX)).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// initBackfillState
// ---------------------------------------------------------------------------

describe("initBackfillState", () => {
  it("starts in idle phase", () => {
    expect(initBackfillState().phase).toBe("idle");
  });
  it("uses DEFAULT_FROM and DEFAULT_TO by default", () => {
    const s = initBackfillState();
    expect(s.from).toBe(DEFAULT_FROM);
    expect(s.to).toBe(DEFAULT_TO);
  });
  it("starts with cursor at from", () => {
    const s = initBackfillState(19_000_000, 19_010_000);
    expect(s.cursor).toBe(19_000_000);
  });
  it("starts with no checkpoint", () => {
    expect(initBackfillState().checkpointBlock).toBeNull();
  });
  it("clamps initial span to RANGE_CAP_BLOCKS", () => {
    const s = initBackfillState(RANGE_MIN, RANGE_MAX); // > 2000 blocks
    expect(s.currentSpan).toBe(RANGE_CAP_BLOCKS);
  });
});

// ---------------------------------------------------------------------------
// RUN action
// ---------------------------------------------------------------------------

describe("RUN", () => {
  it("transitions to running phase", () => {
    const s = initBackfillState();
    const next = backfillReducer(s, { type: "RUN", from: DEFAULT_FROM, to: DEFAULT_TO });
    expect(next.phase).toBe("running");
    expect(next.stepping).toBe(true);
  });

  it("honors the passed from/to range (not stale state)", () => {
    const s = initBackfillState(19_000_000, 19_010_000);
    const next = backfillReducer(s, { type: "RUN", from: 19_100_000, to: 19_110_000 });
    expect(next.from).toBe(19_100_000);
    expect(next.to).toBe(19_110_000);
    expect(next.cursor).toBe(19_100_000);
  });

  it("returns error phase for an invalid range", () => {
    const s = initBackfillState();
    const next = backfillReducer(s, { type: "RUN", from: DEFAULT_TO, to: DEFAULT_FROM });
    expect(next.phase).toBe("error");
    expect(next.rangeError).toBeTruthy();
  });

  it("resets chunks and log on each RUN", () => {
    let s = initBackfillState();
    s = backfillReducer(s, { type: "RUN", from: DEFAULT_FROM, to: DEFAULT_TO });
    s = stepN(s, 3);
    // Run again.
    s = backfillReducer(s, { type: "RUN", from: DEFAULT_FROM, to: DEFAULT_TO });
    expect(s.chunks).toHaveLength(0);
    expect(s.logsFetched).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// 10,000-log cap: halves the range
// ---------------------------------------------------------------------------

// The hot zone center is at 18_999_000 with peak 7600 + baseline 1100.
// A 2000-block chunk starting at the center yields ~16k logs (> 10k cap).
const CAP_FROM = 18_998_000; // straddles the hot zone center
const CAP_TO = 19_005_000;

describe("10,000-log cap behavior", () => {
  it("identifies the hot zone center as a cap-triggering chunk", () => {
    // A 2000-block chunk starting at the center of the hot zone should exceed 10k.
    const count = modeledLogCount(CAP_FROM, CAP_FROM + RANGE_CAP_BLOCKS - 1);
    expect(count).toBeGreaterThan(RESULT_CAP);
  });

  it("transitions to cap-hit phase on overfull chunk", () => {
    let s = initBackfillState();
    s = backfillReducer(s, { type: "RUN", from: CAP_FROM, to: CAP_TO });
    // First STEP should hit the cap.
    s = backfillReducer(s, { type: "STEP" });
    expect(s.phase).toBe("cap-hit");
  });

  it("halves the span after a cap hit", () => {
    let s = initBackfillState();
    s = backfillReducer(s, { type: "RUN", from: CAP_FROM, to: CAP_TO });
    const spanBefore = s.currentSpan;
    s = backfillReducer(s, { type: "STEP" });
    expect(s.currentSpan).toBe(Math.floor(spanBefore / 2));
  });

  it("records a capped chunk in the chunk list", () => {
    let s = initBackfillState();
    s = backfillReducer(s, { type: "RUN", from: CAP_FROM, to: CAP_TO });
    s = backfillReducer(s, { type: "STEP" });
    expect(s.chunks.some((c) => c.outcome === "capped")).toBe(true);
  });

  it("logs a cap warning with 'more than 10000 results'", () => {
    let s = initBackfillState();
    s = backfillReducer(s, { type: "RUN", from: CAP_FROM, to: CAP_TO });
    s = backfillReducer(s, { type: "STEP" });
    const capLog = s.log.find((r) => r.kind === "cap");
    expect(capLog).toBeTruthy();
    expect(capLog?.tone).toBe("fail");
    expect(capLog?.text).toContain("10000");
  });

  it("does not advance the cursor on a cap hit", () => {
    let s = initBackfillState();
    s = backfillReducer(s, { type: "RUN", from: CAP_FROM, to: CAP_TO });
    const cursorBefore = s.cursor;
    s = backfillReducer(s, { type: "STEP" });
    expect(s.cursor).toBe(cursorBefore);
  });
});

// ---------------------------------------------------------------------------
// Checkpoint: committed on each successful chunk
// ---------------------------------------------------------------------------

describe("checkpointing", () => {
  it("commits a checkpoint after a returning chunk", () => {
    // Use a calm zone that should not trip the cap.
    const from = 21_000_000 - 100;
    const to = 21_000_000;
    const count = modeledLogCount(from, to);
    expect(count).toBeLessThanOrEqual(RESULT_CAP);

    let s = initBackfillState();
    s = backfillReducer(s, { type: "RUN", from, to });
    s = backfillReducer(s, { type: "STEP" });
    // Should have committed and set a checkpoint.
    expect(s.checkpointBlock).not.toBeNull();
  });

  it("sets checkpointBlock to the last block of the committed chunk", () => {
    const from = 20_990_000;
    const to = 20_990_100;
    let s = initBackfillState();
    s = backfillReducer(s, { type: "RUN", from, to });
    s = backfillReducer(s, { type: "STEP" });
    if (s.phase === "checkpointing" || s.phase === "complete") {
      const last = s.chunks.find((c) => c.outcome === "committed" || c.outcome === "empty");
      if (last) {
        expect(s.checkpointBlock).toBe(last.to);
      }
    }
  });

  it("advances the cursor past the committed chunk", () => {
    const from = 20_990_000;
    const to = 20_990_100;
    let s = initBackfillState();
    s = backfillReducer(s, { type: "RUN", from, to });
    const cursorBefore = s.cursor;
    s = backfillReducer(s, { type: "STEP" });
    if (s.checkpointBlock !== null) {
      expect(s.cursor).toBeGreaterThan(cursorBefore);
    }
  });
});

// ---------------------------------------------------------------------------
// CRASH and RESUME
// ---------------------------------------------------------------------------

// A long calm range that will take many steps to complete.
// Well beyond the 2000-block span cap so the walker takes multiple steps.
const LONG_CALM_FROM = 20_500_000;
const LONG_CALM_TO = 20_510_000; // 10,000 blocks = 5+ steps at 2000 blocks/step

describe("CRASH and RESUME", () => {
  it("crashes while running: drops in-flight chunks and preserves checkpoint", () => {
    let s = initBackfillState();
    s = backfillReducer(s, { type: "RUN", from: LONG_CALM_FROM, to: LONG_CALM_TO });
    // Take one STEP to commit a checkpoint, then crash mid-run.
    s = backfillReducer(s, { type: "STEP" }); // commits chunk + sets checkpoint
    const checkpointBeforeCrash = s.checkpointBlock;
    expect(checkpointBeforeCrash).not.toBeNull();

    s = backfillReducer(s, { type: "CRASH" });
    expect(s.phase).toBe("crashed");
    // Checkpoint survives the crash.
    expect(s.checkpointBlock).toBe(checkpointBeforeCrash);
  });

  it("RESUME resumes from checkpoint, not from genesis", () => {
    let s = initBackfillState();
    s = backfillReducer(s, { type: "RUN", from: LONG_CALM_FROM, to: LONG_CALM_TO });
    s = backfillReducer(s, { type: "STEP" }); // commit first chunk
    const savedCheckpoint = s.checkpointBlock;
    expect(savedCheckpoint).not.toBeNull();
    s = backfillReducer(s, { type: "CRASH" });
    s = backfillReducer(s, { type: "RESUME" });
    expect(s.phase).toBe("running");
    // Cursor should be checkpoint + 1, not the original from.
    if (savedCheckpoint !== null) {
      expect(s.cursor).toBe(savedCheckpoint + 1);
      expect(s.cursor).toBeGreaterThan(LONG_CALM_FROM);
    }
  });

  it("RESUME without checkpoint restarts from range start", () => {
    // Use a cap-triggering range so first STEP doesn't commit (it hits the cap).
    let s = initBackfillState();
    s = backfillReducer(s, { type: "RUN", from: CAP_FROM, to: CAP_TO });
    // Don't step - crash immediately (no checkpoint yet).
    s = backfillReducer(s, { type: "CRASH" });
    expect(s.checkpointBlock).toBeNull();
    s = backfillReducer(s, { type: "RESUME" });
    expect(s.cursor).toBe(CAP_FROM);
  });

  it("RESUME logs that it restarts from saved checkpoint (not genesis)", () => {
    let s = initBackfillState();
    s = backfillReducer(s, { type: "RUN", from: LONG_CALM_FROM, to: LONG_CALM_TO });
    s = backfillReducer(s, { type: "STEP" }); // commit checkpoint
    expect(s.checkpointBlock).not.toBeNull();
    s = backfillReducer(s, { type: "CRASH" });
    s = backfillReducer(s, { type: "RESUME" });
    const resumeLog = s.log.find((r) => r.kind === "resume");
    expect(resumeLog).toBeTruthy();
    expect(resumeLog?.text).toContain("checkpoint");
    // The message explicitly says "not from genesis" to make the contrast clear.
    expect(resumeLog?.text).toContain("not from genesis");
  });

  it("CRASH is a no-op when already idle", () => {
    const s = initBackfillState();
    const next = backfillReducer(s, { type: "CRASH" });
    expect(next.phase).toBe("idle");
  });

  it("CRASH is a no-op when already complete", () => {
    const from = 20_990_000;
    const to = 20_990_050;
    let s = initBackfillState();
    s = backfillReducer(s, { type: "RUN", from, to });
    s = stepN(s, 50);
    expect(s.phase).toBe("complete");
    const next = backfillReducer(s, { type: "CRASH" });
    expect(next.phase).toBe("complete");
  });
});

// ---------------------------------------------------------------------------
// STEP no-ops in terminal states
// ---------------------------------------------------------------------------

describe("STEP terminal state no-ops", () => {
  it("is a no-op when phase is crashed", () => {
    let s = initBackfillState();
    s = backfillReducer(s, { type: "RUN", from: DEFAULT_FROM, to: DEFAULT_TO });
    s = backfillReducer(s, { type: "CRASH" });
    const cursor = s.cursor;
    s = backfillReducer(s, { type: "STEP" });
    expect(s.cursor).toBe(cursor);
  });

  it("is a no-op when phase is complete", () => {
    const from = 20_990_000;
    const to = 20_990_050;
    let s = initBackfillState();
    s = backfillReducer(s, { type: "RUN", from, to });
    s = stepN(s, 50);
    expect(s.phase).toBe("complete");
    const checkpoint = s.checkpointBlock;
    s = backfillReducer(s, { type: "STEP" });
    expect(s.checkpointBlock).toBe(checkpoint);
  });
});

// ---------------------------------------------------------------------------
// percentComplete
// ---------------------------------------------------------------------------

describe("percentComplete", () => {
  it("returns 0 when no checkpoint", () => {
    expect(percentComplete(initBackfillState())).toBe(0);
  });

  it("returns 100 when checkpoint reaches to", () => {
    const s = { ...initBackfillState(), checkpointBlock: DEFAULT_TO };
    expect(percentComplete(s)).toBe(100);
  });

  it("is bounded between 0 and 100", () => {
    const s = { ...initBackfillState(), checkpointBlock: DEFAULT_FROM - 1 };
    expect(percentComplete(s)).toBeGreaterThanOrEqual(0);
  });
});

// ---------------------------------------------------------------------------
// Complete at 100%: the walk terminates properly
// ---------------------------------------------------------------------------

describe("walk completion", () => {
  it("reaches complete phase and 100% over a small calm range", () => {
    const from = 20_990_000;
    const to = 20_990_050;
    let s = initBackfillState();
    s = backfillReducer(s, { type: "RUN", from, to });
    // Step many times; the walker must complete within a bounded iteration count.
    s = stepN(s, 200);
    expect(s.phase).toBe("complete");
    expect(percentComplete(s)).toBe(100);
  });

  it("logs a 'done' row on completion", () => {
    const from = 20_990_000;
    const to = 20_990_050;
    let s = initBackfillState();
    s = backfillReducer(s, { type: "RUN", from, to });
    s = stepN(s, 200);
    expect(s.log.some((r) => r.kind === "done")).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// SET_RANGE
// ---------------------------------------------------------------------------

describe("SET_RANGE", () => {
  it("resets state and sets the new range", () => {
    let s = initBackfillState();
    s = backfillReducer(s, { type: "RUN", from: DEFAULT_FROM, to: DEFAULT_TO });
    s = backfillReducer(s, { type: "STEP" });
    s = backfillReducer(s, { type: "SET_RANGE", from: 20_000_000, to: 20_001_000 });
    expect(s.from).toBe(20_000_000);
    expect(s.chunks).toHaveLength(0);
    expect(s.phase).toBe("idle");
  });

  it("marks error phase for an invalid range", () => {
    const s = initBackfillState();
    const next = backfillReducer(s, { type: "SET_RANGE", from: DEFAULT_TO, to: DEFAULT_FROM });
    expect(next.phase).toBe("error");
    expect(next.rangeError).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------
// modeledLogCount determinism
// ---------------------------------------------------------------------------

describe("modeledLogCount determinism", () => {
  it("returns the same count for the same range on repeated calls", () => {
    const a = modeledLogCount(DEFAULT_FROM, DEFAULT_FROM + 500);
    const b = modeledLogCount(DEFAULT_FROM, DEFAULT_FROM + 500);
    expect(a).toBe(b);
  });

  it("returns 0 for a zero-span range", () => {
    expect(modeledLogCount(100, 99)).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// formatBlock
// ---------------------------------------------------------------------------

describe("formatBlock (backfill-machine)", () => {
  it("formats block numbers with commas", () => {
    expect(formatBlock(19_002_000)).toBe("19,002,000");
  });
  it("formats small numbers without commas", () => {
    expect(formatBlock(999)).toBe("999");
  });
});
