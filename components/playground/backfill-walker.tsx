"use client";

// components/playground/backfill-walker.tsx
//
// Demo 02: the getLogs Backfill Walker. A real client-side DETERMINISTIC state
// machine (lib/playground/backfill-machine.ts):
//   - top: the light control rail (block-range picker + run / simulate-crash /
//     resume / reset)
//   - main: the dark instrument console (range bar that halves on the cap, the
//     checkpoint readout, the walker log)
// The walker steps on a fixed interval (STEP), hits the modeled "more than 10000
// results" cap, halves, retries, checkpoints, survives a simulated crash, and
// resumes FROM THE CHECKPOINT, not genesis. Phase 4.5 attaches the range-split /
// checkpoint-stamp motion to the markup this lays down.
//
// All Key States from briefs/playground.md section 6: idle/configuring, running,
// cap-hit, checkpointing, crash/resume, complete, empty, error (invalid range).

import * as React from "react";
import { PlayIcon, RotateCcwIcon, ZapOffIcon, SkipForwardIcon, AlertTriangleIcon } from "lucide-react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { NO_PREFERENCE } from "@/lib/motion";
import { buildRangeSplit, buildCheckpointStamp, buildCrashDrop, buildReadoutSettle } from "@/lib/playground/walker-motion";
import {
  backfillReducer,
  initBackfillState,
  validateRange,
  percentComplete,
  formatBlock,
  RESULT_CAP,
  RANGE_CAP_BLOCKS,
  RANGE_MIN,
  RANGE_MAX,
  DEFAULT_FROM,
  DEFAULT_TO,
  type BackfillState,
} from "@/lib/playground/backfill-machine";
import { GetLogsWalker } from "@/components/schematics/getlogs-walker";
import { WalkerLog } from "@/components/playground/walker-log";
import { cn } from "@/lib/utils";

const STEP_MS = 950; // legible cadence: read each halve/checkpoint as a distinct beat

const PHASE_LABEL: Record<BackfillState["phase"], { label: string; tone: "ok" | "warn" | "fail" | "info" | "idle" }> = {
  idle: { label: "IDLE", tone: "idle" },
  running: { label: "RUNNING", tone: "ok" },
  "cap-hit": { label: "CAP HIT", tone: "fail" },
  checkpointing: { label: "CHECKPOINTED", tone: "ok" },
  crashed: { label: "CRASHED", tone: "fail" },
  complete: { label: "COMPLETE", tone: "ok" },
  empty: { label: "EMPTY", tone: "info" },
  error: { label: "INVALID RANGE", tone: "fail" },
};

export function BackfillWalker() {
  const [state, dispatch] = React.useReducer(backfillReducer, undefined, () => initBackfillState(DEFAULT_FROM, DEFAULT_TO));
  // Local input strings so the reader can type freely; committed to the machine
  // on blur / run via SET_RANGE.
  const [fromStr, setFromStr] = React.useState(String(DEFAULT_FROM));
  const [toStr, setToStr] = React.useState(String(DEFAULT_TO));

  // The deterministic step clock.
  React.useEffect(() => {
    if (!state.stepping) return;
    const id = window.setInterval(() => dispatch({ type: "STEP" }), STEP_MS);
    return () => window.clearInterval(id);
  }, [state.stepping]);

  function commitRange(nextFrom: string, nextTo: string) {
    const f = Number(nextFrom.replace(/[,_\s]/g, ""));
    const t = Number(nextTo.replace(/[,_\s]/g, ""));
    dispatch({ type: "SET_RANGE", from: f, to: t });
  }

  const liveError = state.rangeError;
  const pct = percentComplete(state);
  const crashed = state.phase === "crashed";

  const canRun = !liveError && state.phase !== "running" && state.phase !== "cap-hit" && state.phase !== "checkpointing";
  const canCrash = state.phase === "running" || state.phase === "cap-hit" || state.phase === "checkpointing";
  const canResume = state.phase === "crashed";

  // ----------------------------------------------------------------------
  // SIGNATURE MOTION (GSAP). The reducer re-renders the range bar with the
  // correct end state on every STEP; this layer punctuates the transition edges
  // so each beat reads as a real instrument (motion-plan section 1). Keyed off
  // state.phase (the reducer sets cap-hit / checkpointing / crashed exactly when
  // each event fires) plus the newest capped chunk and the checkpoint value.
  // Gated on gsap.matchMedia(no-preference); reduced-motion shows the end state
  // with no tween. Scoped to the dark console for local ids + auto cleanup.
  // ----------------------------------------------------------------------
  const consoleRef = React.useRef<HTMLDivElement>(null);
  const lastCappedIdRef = React.useRef<number | null>(null);
  const lastCheckpointRef = React.useRef<number | null>(state.checkpointBlock);

  // The phase-driven beats: a halve (cap-hit), a checkpoint stamp (checkpointing),
  // a crash drop (crashed). Each fires once per entry into that phase.
  useGSAP(
    () => {
      const scope = consoleRef.current;
      if (!scope) return;
      const mm = gsap.matchMedia();
      mm.add(NO_PREFERENCE, () => {
        if (state.phase === "cap-hit") {
          // Punctuate the most-recent capped chunk halving.
          const capped = [...state.chunks].reverse().find((c) => c.outcome === "capped");
          const id = capped ? capped.id : null;
          if (id !== null && id !== lastCappedIdRef.current) {
            lastCappedIdRef.current = id;
            buildRangeSplit(scope, id).play(0);
          }
        } else if (state.phase === "checkpointing") {
          if (state.checkpointBlock !== lastCheckpointRef.current) {
            lastCheckpointRef.current = state.checkpointBlock;
            buildCheckpointStamp(scope).play(0);
          }
        } else if (state.phase === "crashed") {
          buildCrashDrop(scope).play(0);
        }
      });
      return () => mm.revert();
    },
    { scope: consoleRef, dependencies: [state.phase, state.chunks.length, state.checkpointBlock] }
  );

  // Needle-settle the readouts whenever their values advance (logs fetched,
  // percent complete, checkpoint, CU). Targets carry data-motion="needle-settle".
  useGSAP(
    () => {
      const scope = consoleRef.current;
      if (!scope) return;
      const mm = gsap.matchMedia();
      mm.add(NO_PREFERENCE, () => {
        const targets = Array.from(scope.querySelectorAll<HTMLElement>('[data-motion="needle-settle"]'));
        if (targets.length > 0) buildReadoutSettle(targets).play(0);
      });
      return () => mm.revert();
    },
    { scope: consoleRef, dependencies: [state.logsFetched, state.checkpointBlock, state.cuSpent] }
  );

  return (
    <div className="flex flex-col gap-[var(--space-1)]">
      {/* ---- TOP: the light control rail ---- */}
      <div className="flex flex-col gap-[var(--space-1)] rounded-[4px] border border-[var(--color-rule)] bg-[var(--color-paper-0)] p-[var(--space-1)] lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-wrap items-end gap-[var(--space-1)]">
          <RangeField
            id="bf-from"
            label="From block"
            value={fromStr}
            invalid={Boolean(liveError)}
            onChange={(v) => {
              setFromStr(v);
            }}
            onCommit={() => commitRange(fromStr, toStr)}
          />
          <span className="hidden pb-3 font-mono text-[var(--color-muted)] sm:block">to</span>
          <RangeField
            id="bf-to"
            label="To block"
            value={toStr}
            invalid={Boolean(liveError)}
            onChange={(v) => {
              setToStr(v);
            }}
            onCommit={() => commitRange(fromStr, toStr)}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={!canRun}
            onClick={() => {
              const f = Number(fromStr.replace(/[,_\s]/g, ""));
              const t = Number(toStr.replace(/[,_\s]/g, ""));
              // Commit the typed values into the machine so the display is
              // consistent, then pass those same values into RUN so it always
              // backfills the range the user actually entered, regardless of
              // React's reducer batching order.
              commitRange(fromStr, toStr);
              if (!validateRange(f, t)) {
                dispatch({ type: "RUN", from: f, to: t });
              }
            }}
            className="btn-press btn-press-primary disabled:opacity-100"
            data-variant="primary"
          >
            <PlayIcon className="size-3.5" />
            Run backfill
          </button>
          <button
            type="button"
            disabled={!canCrash}
            onClick={() => dispatch({ type: "CRASH" })}
            className="btn-press btn-press-secondary disabled:opacity-100"
            data-variant="secondary"
          >
            <ZapOffIcon className="size-3.5" />
            Simulate crash
          </button>
          <button
            type="button"
            disabled={!canResume}
            onClick={() => dispatch({ type: "RESUME" })}
            className="btn-press btn-press-secondary disabled:opacity-100"
            data-variant="secondary"
          >
            <SkipForwardIcon className="size-3.5" />
            Resume
          </button>
          <button
            type="button"
            onClick={() => dispatch({ type: "RESET" })}
            className="btn-press btn-press-secondary"
            data-variant="secondary"
          >
            <RotateCcwIcon className="size-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Range field error (what-why-fix) */}
      {liveError && (
        <div role="alert" className="flex items-start gap-2 rounded-[4px] border border-[var(--color-signal-red)] bg-[var(--color-paper-1)] px-3 py-2.5">
          <AlertTriangleIcon className="mt-px size-4 shrink-0 text-[var(--color-signal-red)]" aria-hidden="true" />
          <p className="font-[var(--font-archivo)] text-[0.8125rem] leading-snug text-[var(--color-ink)]">{liveError}</p>
        </div>
      )}

      {/* Helper: the modeled caps, stated honestly */}
      <p className="font-[var(--font-archivo)] text-[0.8125rem] leading-relaxed text-[var(--color-muted)]">
        The walker issues <code className="font-mono text-[var(--color-ink)]">eth_getLogs</code> per chunk. A chunk that models more than{" "}
        <code className="font-mono text-[var(--color-ink)]">{formatBlock(RESULT_CAP)}</code> logs (or a span over{" "}
        <code className="font-mono text-[var(--color-ink)]">{formatBlock(RANGE_CAP_BLOCKS)}</code> blocks) returns{" "}
        <code className="font-mono text-[var(--color-ink)]">more than 10000 results</code> and halves. Window:{" "}
        <code className="font-mono text-[var(--color-ink)]">{formatBlock(RANGE_MIN)}</code> to <code className="font-mono text-[var(--color-ink)]">{formatBlock(RANGE_MAX)}</code>.
      </p>

      {/* ---- MAIN: the dark instrument console ---- */}
      <div ref={consoleRef} data-theme="dark" className="dark flex flex-col overflow-hidden rounded-[6px] border border-[var(--color-dk-grid)] bg-[var(--color-dk-ground)] text-[var(--color-dk-text)]">
        {/* Console header: phase + checkpoint readout */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-dk-grid)] px-3 py-2.5">
          <div className="flex items-center gap-2">
            <span className="font-[var(--font-archivo)] text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-[var(--color-dk-muted)]">
              Backfill console
            </span>
            <WalkPhasePill phase={state.phase} />
          </div>
        </div>

        {/* The checkpoint readout */}
        <dl className="grid grid-cols-2 gap-px border-b border-[var(--color-dk-grid)] bg-[var(--color-dk-grid)] sm:grid-cols-4">
          <Readout label="Checkpoint" value={state.checkpointBlock !== null ? formatBlock(state.checkpointBlock) : "no checkpoint yet"} mono tone={crashed ? "fail" : "default"} />
          <Readout label="Logs fetched" value={formatBlock(state.logsFetched)} mono />
          <Readout label="Complete" value={`${pct}%`} mono />
          <Readout label="CU spent" value={formatBlock(state.cuSpent)} mono />
        </dl>

        {/* The range bar */}
        <div className="border-b border-[var(--color-dk-grid)] p-[var(--space-1)]">
          <GetLogsWalker from={state.from} to={state.to} chunks={state.chunks} checkpointBlock={state.checkpointBlock} variant="dark" crashed={crashed} />
          {crashed && (
            <div className="mt-2 flex items-center gap-2 rounded-[2px] border border-[var(--color-signal-red-dk)] bg-[var(--color-dk-panel)] px-3 py-2">
              <span className="font-[var(--font-archivo)] text-[0.625rem] font-semibold uppercase tracking-[0.08em] text-[var(--color-signal-red-dk)]" aria-hidden="true">
                ✕ crashed
              </span>
              <p className="font-[var(--font-archivo)] text-[0.8125rem] text-[var(--color-dk-text)]">
                In-flight chunk dropped. Press Resume to continue from the saved checkpoint, not from genesis.
              </p>
            </div>
          )}
        </div>

        {/* The walker log */}
        <WalkerLog rows={state.log} />
      </div>
    </div>
  );
}

function RangeField({
  id,
  label,
  value,
  invalid,
  onChange,
  onCommit,
}: {
  id: string;
  label: string;
  value: string;
  invalid: boolean;
  onChange: (v: string) => void;
  onCommit: () => void;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-[var(--font-archivo)] text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-[var(--color-muted)]">
        {label}
      </label>
      <input
        id={id}
        type="text"
        inputMode="numeric"
        value={value}
        aria-invalid={invalid}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onCommit}
        onKeyDown={(e) => {
          if (e.key === "Enter") onCommit();
        }}
        className="field-affordance w-[clamp(140px,40vw,168px)] font-mono"
      />
    </div>
  );
}

function Readout({
  label,
  value,
  mono,
  tone = "default",
}: {
  label: string;
  value: string;
  mono?: boolean;
  tone?: "default" | "fail";
}) {
  return (
    <div className="flex flex-col gap-0.5 bg-[var(--color-dk-ground)] px-3 py-2.5">
      <dt className="font-[var(--font-archivo)] text-[0.5625rem] font-semibold uppercase tracking-[0.08em] text-[var(--color-dk-muted)]">{label}</dt>
      <dd className={cn(mono && "font-mono", "text-[0.875rem]", tone === "fail" ? "text-[var(--color-signal-red-dk)]" : "text-[var(--color-dk-text)]")} data-motion="needle-settle">
        {value}
      </dd>
    </div>
  );
}

function WalkPhasePill({ phase }: { phase: BackfillState["phase"] }) {
  const info = PHASE_LABEL[phase];
  const toneClass: Record<string, string> = {
    ok: "text-[var(--color-signal-green-dk)] border-[var(--color-signal-green-dk)]",
    warn: "text-[var(--color-signal-amber-dk)] border-[var(--color-signal-amber-dk)]",
    fail: "text-[var(--color-signal-red-dk)] border-[var(--color-signal-red-dk)]",
    info: "text-[var(--color-signal-info-dk)] border-[var(--color-signal-info-dk)]",
    idle: "text-[var(--color-dk-muted)] border-[var(--color-dk-grid)]",
  };
  const glyph: Record<string, string> = { ok: "✓", warn: "△", fail: "✕", info: "○", idle: "·" };
  return (
    <span className={cn("pill", toneClass[info.tone])}>
      <span aria-hidden="true">{glyph[info.tone]}</span>
      {info.label}
    </span>
  );
}
