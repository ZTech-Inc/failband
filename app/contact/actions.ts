"use server";

// Server action for the scoped engagement intake (briefs/contact.md sections 7,
// 8; state F/G/H). The multi-step form is a client controller that holds the
// whole record in state across steps; on the final "Submit request" it calls
// this action, which submits through the adapter (CLAUDE.md adapter rule), not a
// fake client-only toggle, so the submitting/success/error states have a real
// seam.
//
// This is a portfolio build: no real email is sent and no ticket is really
// opened. The mock adapter records the intake and returns a stable confirmation
// id; the success copy says honestly what happens next ("we will reply within
// two business days") and does NOT fake an email-sent receipt.
//
// On reject the action returns a typed failure (it does not throw across the
// boundary), so the client preserves the reader's answers and renders the
// "try again" + human-email fallback (state H), never dropping a hot lead.

import { getAdapter } from "@/lib/data";
import type { EngagementIntake } from "@/lib/data/types";

export type SubmitIntakeResult =
  | { ok: true; confirmationId: string }
  | { ok: false; error: "submit-failed" };

export async function submitIntake(
  record: EngagementIntake,
): Promise<SubmitIntakeResult> {
  try {
    const { confirmationId } = await getAdapter().submitEngagementIntake(record);
    return { ok: true, confirmationId };
  } catch {
    // Modeled transport / adapter failure. The record is held client-side, so
    // the caller re-submits the same record on "Try again".
    return { ok: false, error: "submit-failed" };
  }
}
