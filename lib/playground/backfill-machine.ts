// lib/playground/backfill-machine.ts
//
// The getLogs Backfill Walker state machine. A PURE, DETERMINISTIC reducer that
// models adaptive eth_getLogs chunking exactly as the brief specs
// (briefs/playground.md section 6, client-decisions section 3):
//   - issue eth_getLogs for the current chunk
//   - if the chunk's MODELED log count exceeds 10,000 (or the span exceeds the
//     2,000-block range cap), surface the verbatim "more than 10000 results"
//     error, HALVE the offending chunk, and retry down to a size that returns
//   - on a returning chunk, commit a CHECKPOINT at its last block
//   - survive a simulated crash (in-flight state dropped) and RESUME from the
//     saved checkpoint, NOT from genesis (the load-bearing proof)
//
// The log-density model is DETERMINISTIC: the same range always trips the cap at
// the same place. It is documented inline so it reads as honest, not magic.
// No randomness, no wall clock; the UI dispatches a STEP action on a fixed tick.

// ---------------------------------------------------------------------------
// Canon constants
// ---------------------------------------------------------------------------

/** The real eth_getLogs result cap (client-decisions section 3). */
export const RESULT_CAP = 10_000;

/** The real 2,000-block range cap. */
export const RANGE_CAP_BLOCKS = 2_000;

/** CU cost of one eth_getLogs attempt (75+; we model 78). */
export const GETLOGS_CU = 78;

/** The realistic Ethereum mainnet window the picker enforces. */
export const RANGE_MIN = 18_900_000;
export const RANGE_MAX = 21_000_000;

/** Default range on first load: a high-activity slice that trips the cap. */
export const DEFAULT_FROM = 18_996_000;
export const DEFAULT_TO = 19_002_000;

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type ChunkOutcome = "pending" | "capped" | "committed" | "empty" | "dropped";

/** One chunk in the range bar. */
export interface Chunk {
  id: number; // stable id for #chunk-<id>
  from: number;
  to: number; // inclusive
  outcome: ChunkOutcome;
  /** modeled log count returned (or that would have returned before the cap). */
  logCount: number;
  /** CU spent attempting this chunk. */
  cuSpent: number;
}

export interface WalkerLogRow {
  id: number;
  kind: "attempt" | "cap" | "checkpoint" | "crash" | "resume" | "empty" | "done" | "info";
  text: string;
  /** mono span for attempt/cap rows. */
  span?: string;
  tone: "ok" | "warn" | "fail" | "info";
}

export type WalkPhase =
  | "idle" // range chosen, not run
  | "running" // walking chunks forward
  | "cap-hit" // just halved a chunk (transient, for the range-split motion)
  | "checkpointing" // just committed a checkpoint (transient)
  | "crashed" // simulated crash; in-flight state dropped
  | "complete" // reached the end of the range
  | "empty" // a zero-result range returned cleanly
  | "error"; // invalid range

export interface BackfillState {
  phase: WalkPhase;
  from: number;
  to: number;
  /** the chunks committed/attempted so far, in block order. */
  chunks: Chunk[];
  /** the next block to attempt from (the walker frontier). */
  cursor: number;
  /** the current chunk span the walker will attempt next (adaptive). */
  currentSpan: number;
  /** the last durably-committed block (the checkpoint); null = none yet. */
  checkpointBlock: number | null;
  /** total logs fetched across all committed chunks. */
  logsFetched: number;
  /** total CU spent (every attempt, including capped retries). */
  cuSpent: number;
  log: WalkerLogRow[];
  nextChunkId: number;
  nextLogId: number;
  /** field validation error message for the range inputs. */
  rangeError: string | null;
  /** true while the deterministic clock should be stepping. */
  stepping: boolean;
}

export type BackfillAction =
  | { type: "SET_RANGE"; from: number; to: number }
  | { type: "RUN"; from?: number; to?: number }
  | { type: "STEP" }
  | { type: "CRASH" }
  | { type: "RESUME" }
  | { type: "RESET" }
  | { type: "PAUSE" };

// ---------------------------------------------------------------------------
// The deterministic log-density model (documented, honest, not magic)
// ---------------------------------------------------------------------------
//
// We model log density as a smooth, deterministic function of block height so
// the SAME range always returns the SAME modeled count. High-activity windows
// (a couple of seeded "hot zones" around mint/airdrop-like spikes) are denser,
// so a fixed-size chunk in a hot zone trips the 10,000 cap and a chunk in a calm
// zone returns. Density is "logs per 1,000 blocks". A chunk's modeled count is
// the average density across its span times its width in thousands of blocks.

/** Seeded hot zones (block height -> elevated logs/1k). Deterministic.
 *  A 2,000-block chunk centred in a hot zone models > 10,000 logs and trips the
 *  cap, so the default range visibly halves; calm zones return and commit. */
const HOT_ZONES: { center: number; width: number; peak: number }[] = [
  { center: 18_999_000, width: 3_400, peak: 7_600 }, // a dense mint window (default range sits here)
  { center: 19_400_000, width: 3_000, peak: 6_200 },
  { center: 20_250_000, width: 2_600, peak: 8_400 }, // the densest slice
];

/** Baseline logs per 1,000 blocks in a calm window. */
const BASELINE_DENSITY = 1_100;

/** Modeled logs per 1,000 blocks at a given block height (deterministic). */
function densityAt(block: number): number {
  let d = BASELINE_DENSITY;
  for (const z of HOT_ZONES) {
    const dist = Math.abs(block - z.center);
    if (dist < z.width) {
      // Triangular falloff from the peak at the center to 0 at the edge.
      const falloff = 1 - dist / z.width;
      d += z.peak * falloff;
    }
  }
  return d;
}

/** Modeled total logs a chunk [from, to] would return (deterministic). */
export function modeledLogCount(from: number, to: number): number {
  const span = to - from + 1;
  if (span <= 0) return 0;
  // Sample density at a few points across the span and average (cheap integral).
  const samples = 5;
  let sum = 0;
  for (let i = 0; i < samples; i++) {
    const b = from + Math.floor((span * (i + 0.5)) / samples);
    sum += densityAt(b);
  }
  const avgPer1k = sum / samples;
  return Math.round((avgPer1k * span) / 1000);
}

// ---------------------------------------------------------------------------
// Initial state
// ---------------------------------------------------------------------------

/** The starting chunk span: the full requested range, then halved as needed. */
function initialSpan(from: number, to: number): number {
  return Math.min(to - from + 1, RANGE_CAP_BLOCKS);
}

export function initBackfillState(from = DEFAULT_FROM, to = DEFAULT_TO): BackfillState {
  return {
    phase: "idle",
    from,
    to,
    chunks: [],
    cursor: from,
    currentSpan: initialSpan(from, to),
    checkpointBlock: null,
    logsFetched: 0,
    cuSpent: 0,
    log: [],
    nextChunkId: 1,
    nextLogId: 1,
    rangeError: null,
    stepping: false,
  };
}

// ---------------------------------------------------------------------------
// Reducer helpers
// ---------------------------------------------------------------------------

function pushLog(state: BackfillState, row: Omit<WalkerLogRow, "id">): BackfillState {
  const id = state.nextLogId;
  return { ...state, log: [...state.log, { ...row, id }], nextLogId: id + 1 };
}

export function formatBlock(n: number): string {
  return n.toLocaleString("en-US");
}

export function validateRange(from: number, to: number): string | null {
  if (!Number.isFinite(from) || !Number.isFinite(to)) {
    return "Enter a 'from' and 'to' block in the mainnet window.";
  }
  if (from < RANGE_MIN || to > RANGE_MAX) {
    return `Keep both blocks inside the realistic window, ${formatBlock(RANGE_MIN)} to ${formatBlock(RANGE_MAX)}.`;
  }
  if (to <= from) {
    return "Set a 'to' block above the 'from' block.";
  }
  return null;
}

// ---------------------------------------------------------------------------
// The reducer
// ---------------------------------------------------------------------------

export function backfillReducer(state: BackfillState, action: BackfillAction): BackfillState {
  switch (action.type) {
    // -------------------------------------------------------------------
    case "SET_RANGE": {
      const rangeError = validateRange(action.from, action.to);
      // Reset the walk whenever the range changes.
      return {
        ...initBackfillState(action.from, action.to),
        rangeError,
        phase: rangeError ? "error" : "idle",
      };
    }

    // -------------------------------------------------------------------
    case "RUN": {
      // Prefer the typed values passed directly from the UI; fall back to
      // whatever the machine currently holds. This ensures RUN always operates
      // on the range the user actually entered, not a potentially stale
      // committed range (avoids the two-dispatch ordering hazard).
      const runFrom = action.from !== undefined ? action.from : state.from;
      const runTo = action.to !== undefined ? action.to : state.to;
      const rangeError = validateRange(runFrom, runTo);
      if (rangeError) {
        return { ...state, rangeError, phase: "error" };
      }
      // Fresh run from the start of the range.
      let next: BackfillState = {
        ...initBackfillState(runFrom, runTo),
        phase: "running",
        stepping: true,
      };
      next = pushLog(next, {
        kind: "info",
        tone: "info",
        text: `Backfilling eth_getLogs over ${formatBlock(runFrom)} to ${formatBlock(runTo)}. Starting chunk size ${formatBlock(next.currentSpan)} blocks.`,
      });
      return next;
    }

    // -------------------------------------------------------------------
    case "STEP": {
      if (state.phase === "crashed" || state.phase === "complete" || state.phase === "error" || state.phase === "empty") {
        return state;
      }
      if (state.cursor > state.to) {
        // Reached the end: complete.
        const next = pushLog(
          { ...state, phase: "complete", stepping: false },
          {
            kind: "done",
            tone: "ok",
            text: `Backfill complete. ${formatBlock(state.logsFetched)} logs fetched across ${state.chunks.filter((c) => c.outcome === "committed" || c.outcome === "empty").length} committed chunks. Final checkpoint at block ${state.checkpointBlock !== null ? formatBlock(state.checkpointBlock) : formatBlock(state.to)}.`,
          }
        );
        return next;
      }

      // Attempt the current chunk [cursor, cursor + currentSpan - 1], clamped to `to`.
      const from = state.cursor;
      const to = Math.min(from + state.currentSpan - 1, state.to);
      const span = to - from + 1;
      const logCount = modeledLogCount(from, to);
      const cu = GETLOGS_CU;
      const spanLabel = `${formatBlock(from)} to ${formatBlock(to)}`;

      let next: BackfillState = {
        ...state,
        cuSpent: state.cuSpent + cu,
      };

      // Log the attempt.
      next = pushLog(next, {
        kind: "attempt",
        tone: "info",
        span: spanLabel,
        text: `eth_getLogs [${spanLabel}] (${formatBlock(span)} blocks)`,
      });

      // CAP CHECK: span over the 2,000-block cap, or modeled logs over 10,000.
      const overRange = span > RANGE_CAP_BLOCKS;
      const overResults = logCount > RESULT_CAP;
      if (overRange || overResults) {
        // Record the capped chunk in the bar (it will be visibly halved).
        const cappedChunk: Chunk = {
          id: next.nextChunkId,
          from,
          to,
          outcome: "capped",
          logCount,
          cuSpent: cu,
        };
        const reason = overResults
          ? `more than 10000 results`
          : `range exceeds the ${formatBlock(RANGE_CAP_BLOCKS)}-block cap`;
        const halvedSpan = Math.max(1, Math.floor(span / 2));
        next = {
          ...next,
          chunks: [...next.chunks, cappedChunk],
          nextChunkId: next.nextChunkId + 1,
          currentSpan: halvedSpan,
          phase: "cap-hit",
        };
        next = pushLog(next, {
          kind: "cap",
          tone: "fail",
          span: spanLabel,
          text: overResults
            ? `That block range returned ${formatBlock(logCount)} logs: "${reason}". Halving the range to ${formatBlock(halvedSpan)} blocks and retrying.`
            : `That range is ${formatBlock(span)} blocks: ${reason}. Halving to ${formatBlock(halvedSpan)} blocks and retrying.`,
        });
        return next;
      }

      // The chunk RETURNS. Commit it and checkpoint at its last block.
      const isEmpty = logCount === 0;
      const committedChunk: Chunk = {
        id: next.nextChunkId,
        from,
        to,
        outcome: isEmpty ? "empty" : "committed",
        logCount,
        cuSpent: cu,
      };
      next = {
        ...next,
        chunks: [...next.chunks, committedChunk],
        nextChunkId: next.nextChunkId + 1,
        logsFetched: next.logsFetched + logCount,
        checkpointBlock: to,
        cursor: to + 1,
        phase: "checkpointing",
      };
      if (isEmpty) {
        next = pushLog(next, {
          kind: "empty",
          tone: "ok",
          span: spanLabel,
          text: `0 logs in [${spanLabel}]. Checkpoint advanced to block ${formatBlock(to)}.`,
        });
      } else {
        next = pushLog(next, {
          kind: "checkpoint",
          tone: "ok",
          span: spanLabel,
          text: `${formatBlock(logCount)} logs committed. Your backfill checkpoint is saved at block ${formatBlock(to)}.`,
        });
      }

      // After a successful commit, gently grow the span back toward the cap
      // (adaptive: a calm zone can take a bigger next bite), capped at 2,000.
      const grown = Math.min(RANGE_CAP_BLOCKS, Math.round(next.currentSpan * 1.5) || next.currentSpan);
      next = { ...next, currentSpan: Math.max(next.currentSpan, grown) };

      // If we've now passed the end, mark complete on the next step naturally;
      // but if the committed chunk reached `to`, finish now.
      if (to >= state.to) {
        next = pushLog(
          { ...next, phase: "complete", stepping: false },
          {
            kind: "done",
            tone: "ok",
            text: `Backfill complete. ${formatBlock(next.logsFetched)} logs fetched. Final checkpoint at block ${formatBlock(to)}.`,
          }
        );
      }
      return next;
    }

    // -------------------------------------------------------------------
    case "CRASH": {
      if (state.phase === "idle" || state.phase === "complete" || state.phase === "error") {
        return state;
      }
      // Drop the in-flight chunk state: any chunk not yet committed is marked
      // dropped, the cursor rewinds to the checkpoint (or the range start).
      const chunks = state.chunks.map((c) =>
        c.outcome === "pending" || c.outcome === "capped"
          ? { ...c, outcome: "dropped" as ChunkOutcome }
          : c
      );
      const resumeFrom = state.checkpointBlock !== null ? state.checkpointBlock + 1 : state.from;
      let next: BackfillState = {
        ...state,
        chunks,
        phase: "crashed",
        stepping: false,
        cursor: resumeFrom,
        currentSpan: initialSpan(resumeFrom, state.to),
      };
      next = pushLog(next, {
        kind: "crash",
        tone: "fail",
        text:
          state.checkpointBlock !== null
            ? `Process crashed. In-flight chunk dropped. The durable checkpoint at block ${formatBlock(state.checkpointBlock)} survived.`
            : `Process crashed before the first checkpoint. Nothing was committed yet; a resume restarts from the range start.`,
      });
      return next;
    }

    // -------------------------------------------------------------------
    case "RESUME": {
      if (state.phase !== "crashed") return state;
      const resumeFrom = state.checkpointBlock !== null ? state.checkpointBlock + 1 : state.from;
      let next: BackfillState = {
        ...state,
        phase: "running",
        stepping: true,
        cursor: resumeFrom,
        currentSpan: initialSpan(resumeFrom, state.to),
      };
      next = pushLog(next, {
        kind: "resume",
        tone: "info",
        text:
          state.checkpointBlock !== null
            ? `Resuming from the saved checkpoint at block ${formatBlock(state.checkpointBlock)}, not from genesis. Continuing forward from ${formatBlock(resumeFrom)}.`
            : `Resuming from the range start, ${formatBlock(resumeFrom)}.`,
      });
      return next;
    }

    // -------------------------------------------------------------------
    case "PAUSE": {
      return { ...state, stepping: false };
    }

    // -------------------------------------------------------------------
    case "RESET": {
      return initBackfillState(state.from, state.to);
    }

    default:
      return state;
  }
}

// ---------------------------------------------------------------------------
// Derived selectors (for the readout)
// ---------------------------------------------------------------------------

/** Percent of the requested range that is durably committed (0 to 100). */
export function percentComplete(state: BackfillState): number {
  if (state.checkpointBlock === null) return 0;
  const total = state.to - state.from + 1;
  const done = state.checkpointBlock - state.from + 1;
  return Math.max(0, Math.min(100, Math.round((done / total) * 100)));
}
