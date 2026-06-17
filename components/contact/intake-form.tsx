"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { m, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { Stepper } from "./stepper";
import { Step1Tier, Step2Providers, Step3Spend, Step4Stack } from "./steps";
import { SuccessConfirmation, NetworkErrorPanel } from "./resolved";
import { RingGlyph } from "./glyphs";
import { submitIntake } from "@/app/contact/actions";
import {
  STEPS,
  STEP_VALIDATORS,
  emptyDraft,
  tierFromParam,
  toIntake,
  COPY,
  type IntakeDraft,
} from "./intake-config";

// Motion tokens (mirrors globals.css :root).
const FLIP_DURATION = 0.2;
const FLIP_EASE: [number, number, number, number] = [0.2, 0, 0, 1];
// Step slide distance (tiny, instrument-like).
const STEP_SLIDE_PX = 8;

// components/contact/intake-form.tsx
//
// The multi-step engagement-intake controller (briefs/contact.md 6, 7). One
// panel visible at a time on the warm paper ground; the controller holds the
// whole record in state across steps (Back never re-asks). It is a PAGE flow,
// not a modal: no backdrop, no focus trap; the page nav and footer stay.
//
// States built here: each step (A to D), per-step validation gate (E),
// submitting (F), success (G), network error (H). Reduced motion is honored: the
// panel simply swaps (no slide); Phase 4.5 adds the AnimatePresence step
// transition on top of this structure (the active panel is wrapped so 4.5 can
// attach motion without a rewrite).
//
// The Next / Submit button is genuinely DISABLED (a real `disabled` attribute,
// not a click that pops an error) until the current step validates, using the
// toolbox disabled treatment (.btn-press disabled => flat neutral-3 fill + ink
// label, cursor-not-allowed, AA, never a faded ochre). On an attempted Next that
// is blocked, the diagnostic error surfaces; the gate is belt-and-suspenders.

type SubmitStatus = "idle" | "submitting" | "success" | "error";

const LAST_STEP = STEPS.length - 1;

export function IntakeForm() {
  const searchParams = useSearchParams();

  // Deep link: preselect step 1 from ?tier= on first render (do NOT auto-advance;
  // the reader still sees and can change the choice). Reading the param in the
  // state initializer preselects without a render flash or a setState-in-effect.
  const [draft, setDraft] = React.useState<IntakeDraft>(() => {
    const base = emptyDraft();
    const t = tierFromParam(searchParams.get("tier"));
    return t ? { ...base, tier: t } : base;
  });
  const [stepIndex, setStepIndex] = React.useState(0);
  const [furthestReached, setFurthestReached] = React.useState(0);
  // Steps whose Next was attempted while invalid: gates the diagnostic display so
  // an untouched step never nags before the reader acts.
  const [attempted, setAttempted] = React.useState<Set<number>>(() => new Set());
  const [status, setStatus] = React.useState<SubmitStatus>("idle");
  const [confirmationId, setConfirmationId] = React.useState<string | null>(null);
  // True after the first error so the NetworkErrorPanel stays mounted through a retry.
  const [hadError, setHadError] = React.useState(false);

  // Track direction for the step slide (1 = forward, -1 = back).
  // Kept in state so JSX can read it during render without the refs lint rule.
  const [direction, setDirection] = React.useState<1 | -1>(1);
  const headingRef = React.useRef<HTMLHeadingElement | null>(null);
  // Skip the focus-move on the very first mount (do not steal focus on load).
  const mounted = React.useRef(false);

  // --- Move focus to the panel heading on step change (orient SR users). ---
  React.useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    headingRef.current?.focus();
  }, [stepIndex]);

  const currentValid = STEP_VALIDATORS[stepIndex](draft);
  const showError = attempted.has(stepIndex) && !currentValid;

  function update(patch: Partial<IntakeDraft>) {
    setDraft((d) => ({ ...d, ...patch }));
  }

  function goNext() {
    if (!currentValid) {
      setAttempted((s) => new Set(s).add(stepIndex));
      return;
    }
    if (stepIndex < LAST_STEP) {
      setDirection(1);
      const next = stepIndex + 1;
      setStepIndex(next);
      setFurthestReached((f) => Math.max(f, next));
    }
  }

  function goBack() {
    if (stepIndex > 0) {
      setDirection(-1);
      setStepIndex(stepIndex - 1);
    }
  }

  function jumpTo(index: number) {
    // Only ever called for completed (already-reached) steps by the stepper.
    if (index <= furthestReached) {
      setDirection(index > stepIndex ? 1 : -1);
      setStepIndex(index);
    }
  }

  async function doSubmit() {
    if (!STEP_VALIDATORS[LAST_STEP](draft)) {
      setAttempted((s) => new Set(s).add(LAST_STEP));
      return;
    }
    setStatus("submitting");
    const result = await submitIntake(toIntake(draft));
    if (result.ok) {
      setConfirmationId(result.confirmationId);
      setStatus("success");
    } else {
      setHadError(true);
      setStatus("error");
    }
  }

  // ----- Resolved states replace the whole flow in place. -----
  if (status === "success" && confirmationId) {
    return <SuccessConfirmation draft={draft} confirmationId={confirmationId} />;
  }

  const submitting = status === "submitting";
  const isLastStep = stepIndex === LAST_STEP;
  const primaryDisabled = submitting || !currentValid;

  const stepMeta = STEPS[stepIndex];
  const panelErrorId = `step-${stepMeta.n}-error`;

  return (
    <div className="flex flex-col gap-[var(--space-2)]">
      {/* The persistent progress indicator. */}
      <Stepper current={stepIndex} furthestReached={furthestReached} onJump={jumpTo} />

      {/* The active step panel: a card-grade ruled surface on the paper ground. */}
      <div
        className={cn(
          "rounded-[4px] border border-[var(--color-rule)] bg-[var(--color-paper-0)]",
          "p-[clamp(1.25rem,4vw,2rem)]",
          "overflow-hidden",
        )}
      >
        {/* AnimatePresence step crossfade/slide. The key is stepIndex so each
            step triggers an exit + enter transition. direction drives a short
            transform slide so the motion communicates forward vs back. */}
        <AnimatePresence
          mode="wait"
          initial={false}
          custom={direction}
        >
          <m.div
            key={stepIndex}
            data-motion="step-panel"
            className="flex flex-col gap-[var(--space-1)]"
            custom={direction}
            variants={{
              enter: (dir: number) => ({
                opacity: 0,
                x: dir * STEP_SLIDE_PX,
              }),
              center: { opacity: 1, x: 0 },
              exit: (dir: number) => ({
                opacity: 0,
                x: dir * -STEP_SLIDE_PX,
              }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: FLIP_DURATION, ease: FLIP_EASE }}
          >
            <div className="flex flex-col gap-1.5">
              <h2
                ref={headingRef}
                tabIndex={-1}
                className="font-archivo text-[var(--text-title)] font-semibold uppercase tracking-[0.04em] leading-tight text-[var(--color-ink-strong)] outline-none"
              >
                {stepMeta.title}
              </h2>
              <p className="max-w-[56ch] font-archivo text-[0.875rem] leading-snug text-[var(--color-muted)]">
                {stepMeta.instruction}
              </p>
            </div>

            {/* The step's controls. The whole control region is disabled (inert)
                during the in-flight submit so a double-submit is impossible. */}
            {/* A disabled <fieldset> natively disables every nested control
                (buttons, inputs, textarea), which is the double-submit guard while
                the request is in flight. */}
            <fieldset
              disabled={submitting}
              className="m-0 border-0 p-0 disabled:opacity-60"
            >
              {stepIndex === 0 && (
                <Step1Tier draft={draft} update={update} errorId={panelErrorId} showError={showError} />
              )}
              {stepIndex === 1 && (
                <Step2Providers draft={draft} update={update} errorId={panelErrorId} showError={showError} />
              )}
              {stepIndex === 2 && (
                <Step3Spend draft={draft} update={update} errorId={panelErrorId} showError={showError} />
              )}
              {stepIndex === 3 && (
                <Step4Stack draft={draft} update={update} errorId={panelErrorId} showError={showError} />
              )}
            </fieldset>
          </m.div>
        </AnimatePresence>

        {/* The ruled footer: Back (left) + Next / Submit (right). It wraps at
            narrow widths (the Info-Slate submitting status always sits on its own
            full-width line below the button row, so the buttons never crowd). */}
        <div className="mt-[var(--space-1)] flex flex-wrap items-center justify-between gap-x-3 gap-y-3 border-t border-[var(--color-rule)] pt-[var(--space-1)]">
          {/* Back is absent on step 1 (a spacer keeps Next right-aligned). */}
          {stepIndex > 0 ? (
            <button
              type="button"
              onClick={goBack}
              disabled={submitting}
              className="btn-press btn-press-secondary"
              data-variant="secondary"
            >
              {COPY.buttons.back}
            </button>
          ) : (
            <span aria-hidden="true" />
          )}

          {isLastStep ? (
            <button
              type="button"
              onClick={doSubmit}
              disabled={primaryDisabled}
              aria-disabled={primaryDisabled || undefined}
              className="btn-press btn-press-primary"
              data-variant="primary"
            >
              {submitting ? COPY.buttons.submitting : COPY.buttons.submit}
            </button>
          ) : (
            <button
              type="button"
              onClick={goNext}
              disabled={primaryDisabled}
              aria-disabled={primaryDisabled || undefined}
              className="btn-press btn-press-primary"
              data-variant="primary"
            >
              {COPY.buttons.next}
            </button>
          )}

          {/* Submitting status (F): Info-Slate, calm "probing/working" grammar,
              ring glyph, never error-red. Full-width row so it reads at 375px. */}
          {submitting && (
            <span
              role="status"
              aria-live="polite"
              className="inline-flex basis-full items-center gap-2 font-archivo text-[0.8125rem] leading-none text-[var(--color-signal-info)]"
            >
              <span data-motion="needle-settle" className="inline-flex motion-safe:animate-spin">
                <RingGlyph className="size-3" />
              </span>
              {COPY.submitting.status}
            </span>
          )}
        </div>
      </div>

      {/* Network / server error (H): the record is preserved (the draft state is
          untouched); Try again re-submits the same record, plus an email fallback.
          Keep the panel mounted through the retry (hadError stays true) so the
          in-flight state is visible; on success the whole form gives way to
          SuccessConfirmation above. */}
      {hadError && (
        <NetworkErrorPanel onRetry={doSubmit} retrying={status === "submitting"} />
      )}
    </div>
  );
}
