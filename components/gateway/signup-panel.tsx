"use client";

import * as React from "react";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";
import { m, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { createEndpoint, type CreateEndpointResult } from "@/app/gateway/actions";
import { EMAIL_RE } from "@/components/gateway/format";

// GatewaySignUpPanel: the conversion centerpiece (briefs/gateway.md sections 5, 6,
// 7). An INLINE panel, NOT a modal: there is no focus-demanding "do this to
// continue" gate here, so the modal-as-first-thought ban applies and an inline
// email-capture / "create an endpoint" form is the correct affordance.
//
// States (all required): idle, submitting, success, error (validation + submit
// failure). Submit goes through a server action that calls the adapter (no real
// email; resolves to a modeled success). Validation is on blur/submit, not every
// keystroke. The submitting button is genuinely disabled (not a washed-out ochre
// that still looks clickable). Success states the next step honestly and links to
// the quickstart and the live status console; it is calm and operational, never
// "Woohoo!" or confetti.
//
// The success stamp carries data-motion="checkpoint-stamp" so Phase 4.5 can land
// the small relay-click micro-confirm (motion-plan 6.3); reduced-motion shows it
// instantly.
//
// EMAIL_RE is imported from app/gateway/actions.ts so client and server validation
// share the exact same regex and cannot desync.

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      // Genuinely disabled while in flight: .btn-press handles the disabled
      // styling (neutral-3 fill, muted label, not-allowed), so it never reads as a
      // clickable washed-out ochre.
      disabled={pending}
      aria-disabled={pending}
      className="btn-press btn-press-primary w-full sm:w-auto"
      data-variant="primary"
    >
      {pending ? (
        <span className="inline-flex items-center gap-2">
          {/* Static label under reduced motion; the optional spinner is a 4.5 hook */}
          <span
            aria-hidden
            data-motion="needle-settle"
            className="inline-block size-2 rounded-full border border-current border-t-transparent motion-safe:animate-spin"
          />
          Creating...
        </span>
      ) : (
        "Create an endpoint"
      )}
    </button>
  );
}

function SuccessConfirmation({
  result,
}: {
  result: Extract<CreateEndpointResult, { ok: true }>;
}) {
  return (
    // Relay-click micro-confirm on success (motion-plan 6.3): the confirmation
    // stamp lands with a single firm relay-click settle. opacity 0 to 1 + a tiny
    // y-settle (8px), ease-relay (fast-out, hard-stop), 200ms. Never confetti.
    // Reduced-motion: Framer MotionConfig reducedMotion="user" makes this instant.
    <m.div
      data-motion="checkpoint-stamp"
      className="flex flex-col gap-4 rounded-[4px] border border-[var(--color-signal-green)] bg-[var(--color-paper-1)] p-[clamp(1.25rem,3vw,1.75rem)]"
      role="status"
      aria-live="polite"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.2,
        ease: [0.2, 0, 0, 1], // --ease-relay: firm relay-click stamp
      }}
    >
      <div className="flex items-center gap-2">
        <span className="pill pill-healthy text-[0.6875rem]">
          <CheckGlyph />
          ENDPOINT REQUESTED
        </span>
      </div>
      <p className="max-w-[58ch] font-archivo text-[var(--text-body-ui)] leading-relaxed text-[var(--color-ink)]">
        We will email your endpoint URL and your first key within one business day.
        In the meantime, the quickstart shows how to point your existing client at
        it.
      </p>

      {/* The modeled endpoint, shown in mono so "one URL" is concrete */}
      <div className="flex flex-col gap-1.5">
        <span className="font-archivo text-[0.625rem] font-semibold uppercase tracking-[0.1em] leading-none text-[var(--color-muted)]">
          Your endpoint (provisioning)
        </span>
        <code className="block overflow-x-auto rounded-[2px] border border-[var(--color-rule)] bg-[var(--color-paper-0)] px-3 py-2 font-mono text-[0.8125rem] leading-none text-[var(--color-ink-strong)]">
          {result.endpointUrl}
        </code>
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1">
        <Link href="/docs/quickstart" className="link-underline-draw font-archivo text-[0.8125rem] font-semibold">
          Read the quickstart
        </Link>
        <Link href="/status" className="link-underline-draw font-archivo text-[0.8125rem] font-semibold">
          See the live status
        </Link>
      </div>
    </m.div>
  );
}

export function GatewaySignUpPanel() {
  const [state, formAction] = useActionState<CreateEndpointResult | null, FormData>(
    createEndpoint,
    null,
  );

  // Client-side hint: surface an inline validation message on blur, before the
  // reader submits, without validating on every keystroke. The server action is
  // still authoritative (state.error === "invalid-email").
  const [touched, setTouched] = React.useState(false);
  const [emailValue, setEmailValue] = React.useState("");
  const clientInvalid = touched && emailValue.length > 0 && !EMAIL_RE.test(emailValue);

  const serverInvalid = state?.ok === false && state.error === "invalid-email";
  const submitFailed = state?.ok === false && state.error === "submit-failed";
  const showEmailError = clientInvalid || serverInvalid;
  const errorId = "create-endpoint-email-error";

  if (state?.ok) {
    return (
      <AnimatePresence mode="wait">
        <SuccessConfirmation key="success" result={state} />
      </AnimatePresence>
    );
  }

  return (
    <div className="rounded-[4px] border border-[var(--color-rule)] bg-[var(--color-paper-1)] p-[clamp(1.25rem,3vw,1.75rem)]">
      <form action={formAction} noValidate className="flex flex-col gap-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
          {/* Primary control: the email field */}
          <div className="flex flex-1 flex-col gap-1.5">
            <label
              htmlFor="create-endpoint-email"
              className="font-archivo text-[0.625rem] font-semibold uppercase tracking-[0.1em] leading-none text-[var(--color-muted)]"
            >
              Work email
            </label>
            <input
              id="create-endpoint-email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              required
              placeholder="you@yourteam.dev"
              value={emailValue}
              onChange={(e) => setEmailValue(e.target.value)}
              onBlur={() => setTouched(true)}
              aria-invalid={showEmailError || undefined}
              aria-describedby={showEmailError ? errorId : undefined}
              className={cn("field-affordance w-full", showEmailError && "error")}
            />
          </div>

          {/* Optional coarse qualifier, kept minimal so the email stays the ask */}
          <div className="flex w-full flex-col gap-1.5 sm:w-[12rem]">
            <label
              htmlFor="create-endpoint-approx"
              className="font-archivo text-[0.625rem] font-semibold uppercase tracking-[0.1em] leading-none text-[var(--color-muted)]"
            >
              Approx. monthly req (M)
              <span className="ml-1 font-normal lowercase tracking-normal text-[var(--color-neutral-3)]">
                optional
              </span>
            </label>
            <input
              id="create-endpoint-approx"
              name="approxMonthlyRequestsM"
              type="number"
              inputMode="decimal"
              min={0}
              step="any"
              placeholder="42"
              className="field-affordance w-full"
            />
          </div>

          <SubmitButton />
        </div>

        {/* Inline validation diagnostic (Signal-Red), in voice, via aria-describedby */}
        {showEmailError && (
          <p
            id={errorId}
            role="alert"
            className="font-archivo text-[0.8125rem] leading-snug text-[var(--color-signal-red)]"
          >
            That does not look like an email. Use the address we should send your
            endpoint and key to.
          </p>
        )}

        {/* Submit-failure diagnostic (network/server) with a human fallback */}
        {submitFailed && (
          <p
            role="alert"
            className="font-archivo text-[0.8125rem] leading-snug text-[var(--color-signal-red)]"
          >
            We could not create the endpoint just now. Retry, or email{" "}
            <a
              href="mailto:founders@failband.dev"
              className="link-underline-draw font-semibold"
            >
              founders@failband.dev
            </a>{" "}
            and we will set it up by hand.
          </p>
        )}

        {/* Idle helper line: low-friction framing, one field and a button */}
        {!showEmailError && !submitFailed && (
          <p className="font-archivo text-[0.8125rem] leading-snug text-[var(--color-muted)]">
            One field and a button. No card, no call. We email your endpoint URL and
            first key, and you point your client at it.
          </p>
        )}
      </form>
    </div>
  );
}

function CheckGlyph() {
  return (
    <svg viewBox="0 0 12 12" width={10} height={10} aria-hidden focusable={false} className="shrink-0">
      <path d="M2.5 6.2 L5 8.6 L9.5 3.6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="butt" strokeLinejoin="miter" />
    </svg>
  );
}
