"use client";

import * as React from "react";
import { m, AnimatePresence } from "framer-motion";
import "./calculator.css";
import { CostCurve } from "./cost-curve";
import { SignalGlyph } from "./signal-glyph";
import {
  computeSpend,
  formatBand,
  CROSSOVER_GETLOGS,
  CROSSOVER_VOLUME,
  type OptionKey,
  type SpendResult,
} from "./calc";

// components/pricing/spend-calculator.tsx
//
// The interactive centerpiece (briefs/pricing.md sections 6, 7, 8). Pure
// client-side arithmetic through calc.ts, no fetch, no spinner, no navigation.
//
// Motion (Phase 4.5):
//   - result figures: needle-settle (useMotionValue + useSpring -> animate)
//   - CHEAPEST stamp: opacity crossfade when moving between rows
//   - verdict panel: AnimatePresence crossfade on phase/copy key change
//   - result table rows: layout animation (FLIP) so they never pop
//   - "How this is calculated" disclosure: CSS grid-template-rows (already wired
//     in globals.css via .disclosure-wrapper / .open; no JS needed here)

const R_MIN = 1;
const R_MAX = 1000; // millions; realistic ceiling per the brief
const R_SLIDER_MAX = 200; // the coarse slider tops out where the diagram does
const G_MIN = 0;
const G_MAX = 100; // percent

// Motion tokens (mirrors globals.css :root).
const NEEDLE_DURATION = 0.52;
const NEEDLE_EASE: [number, number, number, number] = [0.16, 0.84, 0.3, 1];
const VERDICT_DURATION = 0.2;
const VERDICT_EASE: [number, number, number, number] = [0.2, 0, 0, 1];

type FieldError = string | null;

interface ResultCopy {
  state: "C" | "D" | "E";
  winner: OptionKey;
  verdict: string;
  cta: { label: string; href: string } | null;
}

function deriveCopy(result: SpendResult, R: number, g: number): ResultCopy {
  const gPct = Math.round(g * 100);
  if (result.cheapest === "flat") {
    return {
      state: "C",
      winner: "flat",
      verdict: `At about ${R}M requests and a ${gPct}% getLogs share, a flat $5 / 1M endpoint like the Failband Gateway is the cheapest path. Pay-as-you-go costs more here because eth_getLogs bills around 75 CU against roughly 5 for a cheap read.`,
      cta: { label: "Get the Gateway", href: "/gateway" },
    };
  }
  if (result.cheapest === "selfhost") {
    return {
      state: "D",
      winner: "selfhost",
      verdict: `Past roughly ${CROSSOVER_VOLUME.lo} to ${CROSSOVER_VOLUME.hi}M requests a month, a dedicated node plus the Cost Audit is the cheapest path; that is where the Audit pays for itself. We benchmark your real bill before you commit.`,
      cta: { label: "Start the Cost Audit", href: "/contact?tier=audit" },
    };
  }
  // E: pay-as-you-go is genuinely cheapest. The tool says so and does not upsell.
  return {
    state: "E",
    winner: "payg",
    verdict: `At this size and getLogs share, staying on metered pay-as-you-go is fine; you have not hit the point where a flat rate or a node saves money. Come back when getLogs climbs past about ${CROSSOVER_GETLOGS.lo} to ${CROSSOVER_GETLOGS.hi}% or volume grows.`,
    cta: null,
  };
}

const OPTION_LABELS: Record<OptionKey, string> = {
  payg: "Pay-as-you-go",
  flat: "Flat-rate ($5/M, Gateway)",
  selfhost: "Self-hosted (node + audit)",
};

// A counter that animates from one number string to another via requestAnimationFrame.
// Keeps the DOM live and the value correct even under reduced motion (Framer will
// collapse the spring to instant). Returns the formatted string to render.
function useAnimatedBand(
  target: string,
  active: boolean,
): string {
  const [displayed, setDisplayed] = React.useState(target);
  const rafRef = React.useRef<number | null>(null);
  const startTimeRef = React.useRef<number | null>(null);
  const fromRef = React.useRef(target);
  const toRef = React.useRef(target);

  React.useEffect(() => {
    // Always update instantly for the inactive/placeholder state.
    if (!active) {
      fromRef.current = target;
      toRef.current = target;
      const rafId = requestAnimationFrame(() => setDisplayed(target));
      return () => cancelAnimationFrame(rafId);
    }

    // Check for reduced motion preference: snap immediately.
    const prefersReduced =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      fromRef.current = target;
      toRef.current = target;
      const rafId = requestAnimationFrame(() => setDisplayed(target));
      return () => cancelAnimationFrame(rafId);
    }

    fromRef.current = toRef.current;
    toRef.current = target;

    // Only animate if both are numeric dollar amounts we can interpolate.
    // Pattern: "$X / mo" or "$X to $Y / mo" where X, Y may be "1,234".
    const parseAmount = (s: string): number | null => {
      const m = s.replace(/,/g, "").match(/\$([\d.]+)/);
      return m ? Number(m[1]) : null;
    };

    // Skip count-up for two-ended bands (e.g. "$148 to $236 / mo") to avoid
    // showing a wrong high end mid-tween. Only single-figure strings count up.
    const isTwoEnded = (toRef.current.match(/\$/g) ?? []).length > 1;
    if (isTwoEnded) {
      const rafId = requestAnimationFrame(() => setDisplayed(target));
      return () => cancelAnimationFrame(rafId);
    }

    const fromVal = parseAmount(fromRef.current);
    const toVal = parseAmount(toRef.current);

    if (fromVal === null || toVal === null || fromVal === toVal) {
      const rafId = requestAnimationFrame(() => setDisplayed(target));
      return () => cancelAnimationFrame(rafId);
    }

    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    startTimeRef.current = null;

    const DURATION_MS = NEEDLE_DURATION * 1000;

    function tick(now: number) {
      if (startTimeRef.current === null) startTimeRef.current = now;
      const elapsed = now - (startTimeRef.current as number);
      const t = Math.min(elapsed / DURATION_MS, 1);
      // ease-out-expo approximation matching --ease-needle
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      const interpolated = (fromVal as number) + ((toVal as number) - (fromVal as number)) * eased;

      // Rebuild the string in the same format as the target.
      const newStr = target.replace(
        /\$([\d,]+(?:\.\d+)?)/,
        () => `$${Math.round(interpolated).toLocaleString()}`,
      );
      setDisplayed(newStr);

      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setDisplayed(target);
        rafRef.current = null;
      }
    }

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [target, active]);

  return displayed;
}

// A single result table row. The layout prop on the m.tr enables FLIP so rows
// never pop when the table reorders (though the rows are fixed here, the CHEAPEST
// stamp movement benefits from layout).
function ResultRow({
  optionKey,
  label,
  value,
  isWinner,
  active,
}: {
  optionKey: OptionKey;
  label: string;
  value: string;
  isWinner: boolean;
  active: boolean;
}) {
  const animatedValue = useAnimatedBand(value, active);

  return (
    <m.tr
      layout
      className="border-b border-[var(--color-rule)] last:border-b-0"
      transition={{ duration: NEEDLE_DURATION, ease: NEEDLE_EASE }}
    >
      <th
        scope="row"
        className="px-3 py-2.5 align-top font-archivo text-[0.8125rem] font-medium text-[var(--color-ink)]"
      >
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="min-w-0">{label}</span>
          <AnimatePresence mode="wait">
            {isWinner && (
              <m.span
                key={`winner-${optionKey}`}
                className="pill pill-healthy"
                style={{ color: "var(--color-signal-green)" }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: VERDICT_DURATION, ease: VERDICT_EASE }}
              >
                <SignalGlyph kind="check" />
                <span style={{ color: "var(--color-ink-strong)" }}>CHEAPEST</span>
              </m.span>
            )}
          </AnimatePresence>
        </span>
      </th>
      <td className="whitespace-nowrap px-3 py-2.5 text-right align-top">
        <span
          className={
            active
              ? "font-mono text-[0.875rem] text-[var(--color-ink-strong)]"
              : "font-mono text-[0.875rem] text-[var(--color-muted)]"
          }
        >
          {active ? animatedValue : "··· / mo"}
        </span>
      </td>
    </m.tr>
  );
}

export function SpendCalculator() {
  // Raw string state so the fields can be genuinely empty (no invented numbers).
  const [rRaw, setRRaw] = React.useState("");
  const [gRaw, setGRaw] = React.useState("");
  const [assumptionsOpen, setAssumptionsOpen] = React.useState(false);

  const rNum = rRaw.trim() === "" ? null : Number(rRaw);
  const gNum = gRaw.trim() === "" ? null : Number(gRaw);

  // Validation (in-voice, diagnostic).
  const rError: FieldError =
    rRaw.trim() === ""
      ? null
      : !Number.isFinite(rNum) || (rNum as number) < 0
        ? "Requests should be a number in millions per month. Try 20 for 20M."
        : (rNum as number) > R_MAX
          ? `That is a very large workload. Enter up to ${R_MAX}M, or talk to us directly.`
          : null;

  const gError: FieldError =
    gRaw.trim() === ""
      ? null
      : !Number.isFinite(gNum) || (gNum as number) < G_MIN || (gNum as number) > G_MAX
        ? "getLogs share is a percentage from 0 to 100."
        : null;

  const rValid = rNum !== null && rError === null;
  const gValid = gNum !== null && gError === null;
  const bothValid = rValid && gValid;

  const result = bothValid ? computeSpend(rNum as number, (gNum as number) / 100) : null;
  const copy = result ? deriveCopy(result, rNum as number, (gNum as number) / 100) : null;

  // What the result area should show.
  type Phase = "empty" | "partial" | "error" | "result";
  let phase: Phase = "empty";
  if (rError || gError) phase = "error";
  else if (rRaw.trim() === "" && gRaw.trim() === "") phase = "empty";
  else if (!bothValid) phase = "partial";
  else phase = "result";

  const missingField =
    rRaw.trim() === "" && gRaw.trim() !== ""
      ? "your monthly requests"
      : gRaw.trim() === "" && rRaw.trim() !== ""
        ? "your getLogs share"
        : "both fields";

  const rSlider = rValid ? Math.min(rNum as number, R_SLIDER_MAX) : 0;

  const active = phase === "result" && result !== null;

  return (
    <div className="grid gap-[clamp(1.5rem,4vw,2.5rem)] lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
      {/* ---------------- inputs (left / top) ---------------- */}
      <form
        className="flex flex-col gap-6"
        onSubmit={(e) => e.preventDefault()}
        aria-label="Spend calculator inputs"
      >
        {/* Monthly requests */}
        <div className="flex flex-col gap-2">
          <label
            htmlFor="calc-requests"
            className="font-archivo text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-[var(--color-ink-strong)]"
          >
            Monthly requests (M)
          </label>
          <input
            id="calc-requests"
            inputMode="decimal"
            type="text"
            autoComplete="off"
            placeholder="approx. millions / month"
            value={rRaw}
            onChange={(e) => setRRaw(e.target.value)}
            aria-invalid={rError ? true : undefined}
            aria-describedby={rError ? "calc-requests-error" : "calc-requests-hint"}
            className="field-affordance font-mono w-full"
          />
          <input
            type="range"
            min={R_MIN}
            max={R_SLIDER_MAX}
            step={1}
            value={rSlider}
            onChange={(e) => setRRaw(e.target.value)}
            aria-label="Monthly requests coarse slider, millions per month"
            className="calc-slider"
          />
          {rError ? (
            <p
              id="calc-requests-error"
              className="font-archivo text-[0.8125rem] leading-snug text-[var(--color-signal-red)]"
            >
              {rError}
            </p>
          ) : (
            <p
              id="calc-requests-hint"
              className="font-archivo text-[0.75rem] leading-snug text-[var(--color-muted)]"
            >
              Your approximate request volume across all providers.
            </p>
          )}
        </div>

        {/* getLogs share */}
        <div className="flex flex-col gap-2">
          <label
            htmlFor="calc-getlogs"
            className="font-archivo text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-[var(--color-ink-strong)]"
          >
            getLogs share (%)
          </label>
          <input
            id="calc-getlogs"
            inputMode="decimal"
            type="text"
            autoComplete="off"
            placeholder="% of requests that are eth_getLogs"
            value={gRaw}
            onChange={(e) => setGRaw(e.target.value)}
            aria-invalid={gError ? true : undefined}
            aria-describedby={gError ? "calc-getlogs-error" : "calc-getlogs-hint"}
            className="field-affordance font-mono w-full"
          />
          <input
            type="range"
            min={G_MIN}
            max={G_MAX}
            step={1}
            value={gValid ? (gNum as number) : 0}
            onChange={(e) => setGRaw(e.target.value)}
            aria-label="getLogs share coarse slider, percent"
            className="calc-slider"
          />
          {gError ? (
            <p
              id="calc-getlogs-error"
              className="font-archivo text-[0.8125rem] leading-snug text-[var(--color-signal-red)]"
            >
              {gError}
            </p>
          ) : (
            <p
              id="calc-getlogs-hint"
              className="font-archivo text-[0.75rem] leading-snug text-[var(--color-muted)]"
            >
              <code className="font-mono text-[0.6875rem]">eth_getLogs</code> bills around 75 CU; a cheap read is roughly 5.
            </p>
          )}
        </div>

        {/* Assumptions disclosure (visible from the first frame, collapsed is fine) */}
        <div className="border-t border-[var(--color-rule)] pt-4">
          <button
            type="button"
            onClick={() => setAssumptionsOpen((v) => !v)}
            aria-expanded={assumptionsOpen}
            aria-controls="calc-assumptions"
            className="copy-press !px-0 !min-h-0 !py-1 !text-[var(--color-ink)]"
          >
            <span className="font-archivo text-[0.6875rem] font-semibold uppercase tracking-[0.06em]">
              How this is calculated
            </span>
            <span aria-hidden="true" className="font-mono text-[0.75rem]">
              {assumptionsOpen ? "[ - ]" : "[ + ]"}
            </span>
          </button>
          {/* CSS grid-template-rows disclosure (motion-plan 5.4) */}
          <div className={`disclosure-wrapper mt-2 ${assumptionsOpen ? "open" : ""}`}>
            <div className="disclosure-inner">
              <p
                id="calc-assumptions"
                className="font-archivo text-[0.8125rem] leading-relaxed text-[var(--color-muted)]"
              >
                We model <code className="font-mono text-[0.6875rem]">eth_getLogs</code>{" "}
                at about 75 CU and a typical cheap read at about 5 CU (the canon
                contrast: <code className="font-mono text-[0.6875rem]">dRPC</code> bills
                a flat 20 CU per request). Pay-as-you-go uses around{" "}
                <code className="font-mono text-[0.6875rem]">$0.30 / 1M CU</code>,
                derived from <code className="font-mono text-[0.6875rem]">dRPC</code>&apos;s{" "}
                <code className="font-mono text-[0.6875rem]">$6/M</code> at 20 CU/req,
                shown as a <code className="font-mono text-[0.6875rem]">$0.25 to $0.40</code>{" "}
                range. Self-hosted is a{" "}
                <code className="font-mono text-[0.6875rem]">$50 to $300/mo</code> node
                plus the <code className="font-mono text-[0.6875rem]">$2,500 to $5,000</code>{" "}
                Audit spread over a year. These are honest estimates, not a quote; we
                benchmark your real bill in the Audit.
              </p>
            </div>
          </div>
        </div>
      </form>

      {/* ---------------- result (right / bottom) ---------------- */}
      <div className="flex flex-col gap-5">
        {/* The three estimated ranges: FLIP layout on rows, needle-settle on values */}
        <div
          data-motion="needle-settle"
          className="overflow-hidden rounded-[4px] border border-[var(--color-rule)]"
          aria-live="polite"
        >
          <table className="w-full border-collapse text-left">
            <caption className="sr-only">Estimated monthly spend by option</caption>
            <thead>
              <tr className="border-b border-[var(--color-rule)] bg-[var(--color-paper-1)]">
                <th
                  scope="col"
                  className="px-3 py-2 font-archivo text-[0.6875rem] font-semibold uppercase tracking-[0.06em] text-[var(--color-muted)]"
                >
                  Option
                </th>
                <th
                  scope="col"
                  className="px-3 py-2 text-right font-archivo text-[0.6875rem] font-semibold uppercase tracking-[0.06em] text-[var(--color-muted)]"
                >
                  Est. monthly
                </th>
              </tr>
            </thead>
            <tbody>
              {(["payg", "flat", "selfhost"] as OptionKey[]).map((key) => {
                const isWinner = active && result?.cheapest === key;
                const value = active && result ? formatBand(result[key]) : "··· / mo";
                return (
                  <ResultRow
                    key={key}
                    optionKey={key}
                    label={OPTION_LABELS[key]}
                    value={value}
                    isWinner={isWinner}
                    active={active}
                  />
                );
              })}
            </tbody>
          </table>
        </div>

        {/* The verdict / state panel: AnimatePresence crossfade on state change */}
        <AnimatePresence mode="wait">
          <m.div
            key={phase === "result" && copy ? copy.state : phase}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: VERDICT_DURATION, ease: VERDICT_EASE }}
          >
            <ResultPanel
              phase={phase}
              missingField={missingField}
              copy={copy}
            />
          </m.div>
        </AnimatePresence>

        {/* The cost-curve diagram (always visible; empty grid before input) */}
        <CostCurve
          R={rValid ? (rNum as number) : 0}
          g={gValid ? (gNum as number) / 100 : 0.2}
          cheapest={result?.cheapest ?? "flat"}
          active={phase === "result"}
        />
      </div>
    </div>
  );
}

function ResultPanel({
  phase,
  missingField,
  copy,
}: {
  phase: "empty" | "partial" | "error" | "result";
  missingField: string;
  copy: ResultCopy | null;
}) {
  // Empty / partial / error all read as the calm informational prompt (Info-Slate,
  // ring glyph), NEVER error-red for the result area itself (field errors are red,
  // inline, on the field). This is the honesty-from-the-first-frame state.
  if (phase !== "result" || !copy) {
    const label =
      phase === "empty"
        ? "Enter your numbers"
        : phase === "error"
          ? "Fix the highlighted field"
          : "Almost there";
    const message =
      phase === "empty"
        ? "Enter your approximate monthly requests and your getLogs share to estimate spend."
        : phase === "error"
          ? "Adjust the field marked above and the estimate updates live."
          : `Add ${missingField} to finish the estimate.`;
    return (
      <div
        data-motion="needle-settle"
        className="flex items-start gap-3 rounded-[4px] border border-[var(--color-rule)] bg-[var(--color-paper-1)] px-4 py-4"
        aria-live="polite"
      >
        <span
          className="pill pill-probing mt-0.5 shrink-0"
          style={{ color: "var(--color-signal-info)" }}
        >
          <SignalGlyph kind="probing" />
          {label}
        </span>
        <p className="font-archivo text-[0.875rem] leading-relaxed text-[var(--color-ink)]">
          {message}
        </p>
      </div>
    );
  }

  // Result: the verdict sentence + the matching CTA (or no CTA for state E).
  return (
    <div
      data-motion="needle-settle"
      className="flex flex-col gap-3 rounded-[4px] border border-[var(--color-rule)] bg-[var(--color-paper-1)] px-4 py-4"
      aria-live="polite"
    >
      <p className="font-archivo text-[0.9375rem] leading-relaxed text-[var(--color-ink)]">
        {copy.verdict}
      </p>
      {copy.cta ? (
        <div>
          <a
            href={copy.cta.href}
            className="btn-press btn-press-primary"
            data-variant="primary"
          >
            {copy.cta.label}
          </a>
        </div>
      ) : (
        <p className="font-archivo text-[0.75rem] uppercase tracking-[0.06em] text-[var(--color-muted)]">
          No engagement needed yet. We will not sell you a tier the math does not support.
        </p>
      )}
    </div>
  );
}
