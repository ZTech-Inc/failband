"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { RadioCardGroup, ChipGroup } from "./groups";
import {
  TIER_OPTIONS,
  PROVIDER_OPTIONS,
  SPEND_OPTIONS,
  CHAIN_OPTIONS,
  LIBRARY_OPTIONS,
  WORKLOAD_OPTIONS,
  TIER_LABEL,
  PROVIDER_LABEL,
  SPEND_LABEL,
  COPY,
  DESCRIPTION_MIN,
  type IntakeDraft,
} from "./intake-config";
import type {
  IntakeProvider,
  IntakeChain,
  IntakeLibrary,
  IntakeWorkload,
} from "@/lib/data/types";

// components/contact/steps.tsx
//
// The four step-panel bodies (briefs/contact.md 5.3, 6, 8). Each receives the
// working draft, an `update` patch callback, and the per-step error wiring
// (`errorId`, `showError`). The panel chrome (stamped title + instruction +
// ruled boundary + the Back/Next footer) is owned by the controller; these
// render only the controls and the in-voice diagnostic error.
//
// Errors are Signal-Red, diagnostic, in-voice (what happened + what to do),
// surfaced on an attempted Next/Submit (the controller flips `showError`), wired
// to the inputs via aria-describedby / aria-invalid, and cleared the moment the
// step becomes valid.

type Update = (patch: Partial<IntakeDraft>) => void;

// A shared field label (stamped 11px caps, ink-on-paper).
function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="font-archivo text-[0.6875rem] font-semibold uppercase tracking-[0.1em] leading-none text-[var(--color-muted)]">
      {children}
    </span>
  );
}

// A shared in-voice diagnostic error (Signal-Red), announced to AT.
function FieldError({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <p
      id={id}
      role="alert"
      className="font-archivo text-[0.8125rem] leading-snug text-[var(--color-signal-red)]"
    >
      {children}
    </p>
  );
}

// ---------------------------------------------------------------------------
// Step 1: Tier (single-select radio-cards)
// ---------------------------------------------------------------------------

export function Step1Tier({
  draft,
  update,
  errorId,
  showError,
}: {
  draft: IntakeDraft;
  update: Update;
  errorId: string;
  showError: boolean;
}) {
  return (
    <div className="flex flex-col gap-4">
      <RadioCardGroup
        name="tier"
        legend="Which service do you want?"
        options={TIER_OPTIONS}
        value={draft.tier}
        onChange={(tier) => update({ tier })}
        describedById={errorId}
        invalid={showError}
      />
      {showError && <FieldError id={errorId}>{COPY.errors.tier}</FieldError>}
      {draft.tier === "not-sure" && (
        <p className="font-archivo text-[0.8125rem] leading-snug text-[var(--color-muted)]">
          {COPY.step1.notSureNote}
        </p>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Step 2: Current providers (multi-select chips + "other" reveal)
// ---------------------------------------------------------------------------

export function Step2Providers({
  draft,
  update,
  errorId,
  showError,
}: {
  draft: IntakeDraft;
  update: Update;
  errorId: string;
  showError: boolean;
}) {
  const otherOn = draft.providers.includes("other");
  const otherErrorId = `${errorId}-other`;
  // The specific "other empty" error only fires when other is the only thing
  // selected and its text is blank (the validity predicate's failing branch).
  const otherEmpty =
    showError &&
    otherOn &&
    draft.providerOther.trim().length === 0 &&
    !draft.providers.some((p) => p !== "other");

  function toggleProvider(v: IntakeProvider) {
    const has = draft.providers.includes(v);
    const next = has
      ? draft.providers.filter((p) => p !== v)
      : [...draft.providers, v];
    update({
      providers: next,
      // Clear the stray other-text if "other" was just removed.
      ...(v === "other" && has ? { providerOther: "" } : {}),
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <ChipGroup
        legend="Which providers are you on today?"
        options={PROVIDER_OPTIONS}
        selected={draft.providers}
        onToggle={toggleProvider}
        mode="multi"
        describedById={errorId}
        invalid={showError}
      />

      {/* "Other" reveals a labeled free-text field, via the grid-rows disclosure. */}
      <div className={cn("disclosure-wrapper", otherOn && "open")}>
        <div className="disclosure-inner">
          <div className="flex flex-col gap-1.5 pt-1">
            <label htmlFor="provider-other" className="flex flex-col gap-1.5">
              <FieldLabel>{COPY.step2.otherLabel}</FieldLabel>
            </label>
            <input
              id="provider-other"
              name="providerOther"
              type="text"
              autoComplete="off"
              placeholder={COPY.step2.otherPlaceholder}
              value={draft.providerOther}
              onChange={(e) => update({ providerOther: e.target.value })}
              aria-invalid={otherEmpty || undefined}
              aria-describedby={otherEmpty ? otherErrorId : undefined}
              // Only tabbable / meaningfully present while revealed.
              tabIndex={otherOn ? 0 : -1}
              className={cn("field-affordance w-full max-w-[24rem]", otherEmpty && "error")}
            />
            {otherEmpty && (
              <FieldError id={otherErrorId}>{COPY.errors.providerOther}</FieldError>
            )}
          </div>
        </div>
      </div>

      {showError && !otherEmpty && (
        <FieldError id={errorId}>{COPY.errors.providers}</FieldError>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Step 3: Monthly-spend band (single-select radio-cards)
// ---------------------------------------------------------------------------

export function Step3Spend({
  draft,
  update,
  errorId,
  showError,
}: {
  draft: IntakeDraft;
  update: Update;
  errorId: string;
  showError: boolean;
}) {
  return (
    <div className="flex flex-col gap-4">
      <RadioCardGroup
        name="spend"
        legend="Roughly what are you spending on RPC each month?"
        options={SPEND_OPTIONS}
        value={draft.spendBand}
        onChange={(spendBand) => update({ spendBand })}
        describedById={errorId}
        invalid={showError}
      />
      {showError && <FieldError id={errorId}>{COPY.errors.spend}</FieldError>}
      <p className="font-archivo text-[0.8125rem] leading-snug text-[var(--color-muted)]">
        {COPY.step3.note}
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Step 4: Stack + pain (required free text + structured fields + review summary)
// ---------------------------------------------------------------------------

export function Step4Stack({
  draft,
  update,
  errorId,
  showError,
}: {
  draft: IntakeDraft;
  update: Update;
  errorId: string;
  showError: boolean;
}) {
  const len = draft.description.trim().length;
  const descInvalid = showError && len < DESCRIPTION_MIN;

  function toggleChain(v: IntakeChain) {
    const has = draft.chains.includes(v);
    update({
      chains: has ? draft.chains.filter((c) => c !== v) : [...draft.chains, v],
    });
  }
  function setLibrary(v: IntakeLibrary) {
    // Single-select: re-selecting the current value is a no-op toggle-off guard;
    // a library should always have a value, so we just set it.
    update({ library: v });
  }
  function setWorkload(v: IntakeWorkload) {
    update({ workload: draft.workload === v ? null : v });
  }

  return (
    <div className="flex flex-col gap-[var(--space-1)]">
      {/* The free text: the substance, required. */}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="intake-description" className="flex flex-col gap-1.5">
          <FieldLabel>{COPY.step4.descriptionLabel}</FieldLabel>
        </label>
        <textarea
          id="intake-description"
          name="description"
          rows={4}
          placeholder={COPY.step4.descriptionPlaceholder}
          value={draft.description}
          onChange={(e) => update({ description: e.target.value })}
          aria-invalid={descInvalid || undefined}
          aria-describedby={descInvalid ? errorId : "intake-description-hint"}
          className={cn(
            "field-affordance w-full resize-y leading-relaxed",
            descInvalid && "error",
          )}
        />
        {descInvalid ? (
          <FieldError id={errorId}>{COPY.errors.description}</FieldError>
        ) : (
          <p
            id="intake-description-hint"
            className="font-archivo text-[0.75rem] leading-snug text-[var(--color-muted)]"
          >
            {COPY.step4.descriptionHint}
          </p>
        )}
      </div>

      {/* Structured fields: quick, routable, not blocking. */}
      <div className="flex flex-col gap-4 border-t border-[var(--color-rule)] pt-[var(--space-1)]">
        <p className="font-archivo text-[0.75rem] leading-snug text-[var(--color-muted)]">
          {COPY.step4.structuredHint}
        </p>

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1">
            <FieldLabel>{COPY.step4.chainsLabel}</FieldLabel>
          </legend>
          <ChipGroup
            legend="Which chains are you on?"
            options={CHAIN_OPTIONS}
            selected={draft.chains}
            onToggle={toggleChain}
            mode="multi"
          />
        </fieldset>

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1">
            <FieldLabel>{COPY.step4.libraryLabel}</FieldLabel>
          </legend>
          <ChipGroup
            legend="Which client library?"
            options={LIBRARY_OPTIONS}
            selected={[draft.library]}
            onToggle={setLibrary}
            mode="single"
          />
        </fieldset>

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1">
            <FieldLabel>{COPY.step4.workloadLabel}</FieldLabel>
          </legend>
          <ChipGroup
            legend="What workload are you running?"
            options={WORKLOAD_OPTIONS}
            selected={draft.workload ? [draft.workload] : []}
            onToggle={setWorkload}
            mode="single"
          />
        </fieldset>
      </div>

      {/* Compact review summary: restates the prior answers so the reader
          submits with eyes open (open-question 3 lean: a compact recap). */}
      <ReviewSummary draft={draft} />
    </div>
  );
}

function ReviewSummary({ draft }: { draft: IntakeDraft }) {
  const tierLabel = draft.tier ? TIER_LABEL[draft.tier] : "Not chosen";
  const providerLabels =
    draft.providers.length > 0
      ? draft.providers
          .map((p) =>
            p === "other" && draft.providerOther.trim()
              ? draft.providerOther.trim()
              : PROVIDER_LABEL[p],
          )
          .join(", ")
      : "None named";
  const spendLabel = draft.spendBand ? SPEND_LABEL[draft.spendBand] : "Not chosen";

  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 rounded-[2px] border border-[var(--color-rule)] bg-[var(--color-paper-1)] px-4 py-3">
      <dt className="font-archivo text-[0.6875rem] font-semibold uppercase tracking-[0.08em] leading-relaxed text-[var(--color-muted)]">
        Service
      </dt>
      <dd className="font-archivo text-[0.8125rem] leading-relaxed text-[var(--color-ink-strong)]">
        {tierLabel}
      </dd>
      <dt className="font-archivo text-[0.6875rem] font-semibold uppercase tracking-[0.08em] leading-relaxed text-[var(--color-muted)]">
        Providers
      </dt>
      <dd className="min-w-0 break-words font-mono text-[0.8125rem] leading-relaxed text-[var(--color-ink-strong)]">
        {providerLabels}
      </dd>
      <dt className="font-archivo text-[0.6875rem] font-semibold uppercase tracking-[0.08em] leading-relaxed text-[var(--color-muted)]">
        Spend
      </dt>
      <dd className="font-archivo text-[0.8125rem] leading-relaxed text-[var(--color-ink-strong)]">
        {spendLabel}
      </dd>
    </dl>
  );
}
