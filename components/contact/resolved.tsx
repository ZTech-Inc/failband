"use client";

import * as React from "react";
import Link from "next/link";
import { m } from "framer-motion";
import { CheckGlyph, CrossGlyph } from "./glyphs";
import {
  TIER_LABEL,
  PROVIDER_LABEL,
  SPEND_LABEL,
  COPY,
  WHILE_YOU_WAIT_LINKS,
  type IntakeDraft,
} from "./intake-config";

// Motion tokens (mirrors globals.css :root).
// The relay-click settle on the success stamp (motion-plan 6.3).
const RELAY_DURATION = 0.26; // --dur-flip-slow
const RELAY_EASE: [number, number, number, number] = [0.2, 0, 0, 1]; // --ease-relay

// components/contact/resolved.tsx
//
// The two resolved page-states that replace the stepper in place
// (briefs/contact.md 5.5, 6.G, 6.H). Neither is a toast; both are page states.
//
//  - SuccessConfirmation (G): a green RECEIVED stamp (glyph + label), the
//    headline, the honest "two business days" timeline, the honest "nothing was
//    emailed to a list" line, a short echo of what was sent (tier / providers /
//    spend) so it reads like a filed ticket with a reference, and "while you
//    wait" links. It does NOT fake an email-sent receipt.
//  - NetworkError (H): a red NOT FILED stamp, the diagnostic in-voice body, a
//    "Try again" affordance that re-submits the same record, and a human-email
//    fallback so a hot lead is never dropped. The entered values are preserved
//    by the controller (this panel never clears them).
//
// The success stamp carries data-motion="checkpoint-stamp" so Phase 4.5 can land
// the relay-click micro-confirm (motion-plan 6.3); reduced motion shows it
// instantly.

export function SuccessConfirmation({
  draft,
  confirmationId,
}: {
  draft: IntakeDraft;
  confirmationId: string;
}) {
  const tierLabel = draft.tier ? TIER_LABEL[draft.tier] : "your engagement";
  const providerLabel =
    draft.providers.length > 0
      ? draft.providers
          .map((p) =>
            p === "other" && draft.providerOther.trim()
              ? draft.providerOther.trim()
              : PROVIDER_LABEL[p],
          )
          .join(", ")
      : "no provider named yet";
  const spendLabel = draft.spendBand ? SPEND_LABEL[draft.spendBand] : "an unstated spend";

  return (
    <m.div
      data-motion="checkpoint-stamp"
      role="status"
      aria-live="polite"
      className="flex flex-col gap-[var(--space-1)] rounded-[4px] border border-[var(--color-signal-green)] bg-[var(--color-paper-1)] p-[clamp(1.5rem,4vw,2.25rem)]"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: RELAY_DURATION, ease: RELAY_EASE }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="pill pill-healthy">
          <CheckGlyph className="pill-glyph" />
          {COPY.success.stampLabel}
        </span>
        <span className="font-archivo text-[0.6875rem] uppercase tracking-[0.08em] text-[var(--color-muted)]">
          {COPY.success.refLabel}{" "}
          <span className="font-mono normal-case tracking-normal text-[var(--color-ink)]">
            {confirmationId}
          </span>
        </span>
      </div>

      <div className="flex flex-col gap-2">
        <h2 className="font-archivo text-[var(--text-headline)] font-semibold leading-tight text-[var(--color-ink-strong)]">
          {COPY.success.headline}
        </h2>
        <p className="max-w-[56ch] font-archivo text-[var(--text-body-ui)] leading-relaxed text-[var(--color-ink)]">
          {COPY.success.timeline}
        </p>
      </div>

      {/* The honest echo: reads like a filed ticket. */}
      <div className="flex flex-col gap-1.5 border-y border-[var(--color-rule)] py-[var(--space-0)]">
        <span className="font-archivo text-[0.6875rem] font-semibold uppercase tracking-[0.1em] leading-none text-[var(--color-muted)]">
          {COPY.success.echoLabel}
        </span>
        <p className="font-archivo text-[0.875rem] leading-relaxed text-[var(--color-ink)] [overflow-wrap:anywhere]">
          You asked about{" "}
          <span className="font-semibold text-[var(--color-ink-strong)]">{tierLabel}</span>, on{" "}
          <span className="font-mono text-[0.8125rem] text-[var(--color-ink-strong)]">
            {providerLabel}
          </span>
          , around{" "}
          <span className="font-semibold text-[var(--color-ink-strong)]">{spendLabel}</span>.
        </p>
      </div>

      <p className="font-archivo text-[0.8125rem] leading-snug text-[var(--color-muted)]">
        {COPY.success.honesty}
      </p>

      {/* While you wait: onward links. */}
      <div className="flex flex-col gap-2">
        <span className="font-archivo text-[0.6875rem] font-semibold uppercase tracking-[0.1em] leading-none text-[var(--color-muted)]">
          {COPY.success.whileYouWait}
        </span>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          {WHILE_YOU_WAIT_LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="link-underline-draw font-archivo text-[0.8125rem] font-semibold"
            >
              {l.label}
            </Link>
          ))}
        </div>
      </div>
    </m.div>
  );
}

export function NetworkErrorPanel({
  onRetry,
  retrying,
}: {
  onRetry: () => void;
  retrying: boolean;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col gap-[var(--space-0)] rounded-[4px] border border-[var(--color-signal-red)] bg-[var(--color-paper-1)] p-[clamp(1.25rem,3vw,1.75rem)]"
    >
      <span className="pill pill-ejected w-fit">
        <CrossGlyph className="pill-glyph" />
        {COPY.networkError.stampLabel}
      </span>
      <h2 className="font-archivo text-[var(--text-title)] font-semibold leading-snug text-[var(--color-ink-strong)]">
        {COPY.networkError.headline}
      </h2>
      <p className="max-w-[56ch] font-archivo text-[var(--text-body-ui)] leading-relaxed text-[var(--color-ink)]">
        {COPY.networkError.body}
      </p>
      <div className="mt-1 flex flex-wrap items-center gap-x-5 gap-y-3">
        <button
          type="button"
          onClick={onRetry}
          disabled={retrying}
          aria-disabled={retrying || undefined}
          className="btn-press btn-press-primary"
          data-variant="primary"
        >
          {retrying ? COPY.buttons.submitting : COPY.buttons.tryAgain}
        </button>
        <a
          href={`mailto:${COPY.networkError.fallbackEmail}`}
          className="link-underline-draw font-archivo text-[0.8125rem] font-semibold"
        >
          {COPY.networkError.fallbackEmail}
        </a>
      </div>
    </div>
  );
}
