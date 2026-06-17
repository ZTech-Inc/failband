"use server";

// Server action for the Gateway "create an endpoint" sign-up (briefs/gateway.md
// section 7). The form submits through the adapter (CLAUDE.md adapter rule), not a
// fake client-only toggle, so the idle/submitting/success/error states have a real
// seam. This is a portfolio build: no real email is sent and no endpoint is really
// provisioned. The adapter records the request and returns a stable confirmation
// id, and the success copy says honestly what happens next.
//
// It is wired through the existing `submitEngagementIntake` adapter method with
// `tier: "gateway"` (IntakeTier already includes "gateway"), which is the honest
// modeled write the adapter exposes today. A dedicated `requestGatewayEndpoint`
// method would be a slightly cleaner seam; that is a Phase 5 (extract) call, not a
// blocker, and the contract here resolves honestly either way.

import { getAdapter } from "@/lib/data";
import type { EngagementIntake } from "@/lib/data/types";
import { EMAIL_RE } from "@/components/gateway/format";

export type CreateEndpointResult =
  | { ok: true; endpointUrl: string; confirmationId: string }
  | { ok: false; error: "invalid-email" | "submit-failed" };

/** The endpoint host string, consistent with components/gateway/format.ts. */
const ENDPOINT_HOST = "gateway.failband.dev";

export async function createEndpoint(
  _prev: CreateEndpointResult | null,
  formData: FormData,
): Promise<CreateEndpointResult> {
  const email = String(formData.get("email") ?? "").trim();
  const approxRaw = String(formData.get("approxMonthlyRequestsM") ?? "").trim();

  if (!EMAIL_RE.test(email)) {
    return { ok: false, error: "invalid-email" };
  }

  // Build the modeled intake. The primary ask is the email; the optional coarse
  // qualifier is recorded if present. No other fields are required from the reader.
  const approx = approxRaw ? Number(approxRaw) : undefined;
  const intake: EngagementIntake = {
    tier: "gateway",
    providers: [],
    spendBand: "not-sure",
    chains: [],
    library: "not-sure",
    workload: "other",
    description:
      `Gateway endpoint request from ${email}` +
      (approx && Number.isFinite(approx)
        ? `. Approx monthly requests: ${approx}M.`
        : "."),
  };

  try {
    const { confirmationId } = await getAdapter().submitEngagementIntake(intake);
    // Derive a short per-request slug from the numeric timestamp embedded in the
    // confirmationId (format: FB-<ms>-GATEWAY). Convert the last 6 decimal digits
    // of the timestamp to a base-36 string so each submission gets a distinct,
    // URL-safe slug that varies per call. Falls back to a 6-char hex of the full
    // id string if the timestamp is absent.
    const tsMatch = confirmationId.match(/(\d{8,})/);
    const slug = tsMatch
      ? Number(tsMatch[1]).toString(36).slice(-6).padStart(6, "0")
      : confirmationId.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 6) || "fbteam";
    const endpointUrl = `https://${ENDPOINT_HOST}/v1/eth/${slug}`;
    return { ok: true, endpointUrl, confirmationId };
  } catch {
    return { ok: false, error: "submit-failed" };
  }
}
