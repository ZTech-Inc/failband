// components/contact/intake-config.ts
//
// The single source of truth for the engagement-intake form: the canon option
// sets (typed against lib/data/types.ts), the per-step validity predicates, and
// every in-voice copy string (briefs/contact.md sections 6, 7, 8). No `"use
// client"`: this is a plain data module so both the client controller and the
// server action can read the labels (the success echo restates the reader's
// answers, so it needs the human label for each enum value).
//
// Voice discipline (briefs/contact.md 8 + PRODUCT.md Brand voice): operational,
// plainspoken, honest about failure, no hype, no urgency, no em dashes. Mono is
// reserved for provider names, prices, chain names, library names; never the
// body voice or a field label's running text.

import type {
  EngagementIntake,
  IntakeTier,
  IntakeProvider,
  IntakeSpendBand,
  IntakeChain,
  IntakeLibrary,
  IntakeWorkload,
} from "@/lib/data/types";

// ---------------------------------------------------------------------------
// Option sets (each value is a real canon enum from types.ts)
// ---------------------------------------------------------------------------

/** A single-select option row (tier, spend). `mono` marks the price string. */
export interface OptionRow<T extends string> {
  value: T;
  /** The stamped row title (Archivo, not mono). */
  label: string;
  /** The one-line "who it is for / what it is" differentiator. */
  detail: string;
  /** The canon price range, rendered in mono. Omitted for the non-priced rows. */
  price?: string;
}

/** A multi-select chip option (providers, chains). Some labels are mono (product/chain names). */
export interface ChipOption<T extends string> {
  value: T;
  label: string;
  /** When true, the label is a product / chain name and is set in mono. */
  mono?: boolean;
}

// Step 1: Tier. The first three ids match the /pricing deep-link param exactly
// (cross-checked against briefs/pricing.md); `gateway` and `not-sure` are the
// two extra step-1 options. Prices are the fixed canon (client-decisions §37).
export const TIER_OPTIONS: ReadonlyArray<OptionRow<IntakeTier>> = [
  {
    value: "hardening",
    label: "RPC Resilience Hardening",
    detail:
      "A tested failover band deployed into your existing backend, not a box that boots.",
    price: "$1,500 to $3,500",
  },
  {
    value: "audit",
    label: "Self-Hosted Node + Cost Audit",
    detail:
      "A dedicated node plus a CU-spend audit that benchmarks your current bill against flat-rate.",
    price: "$2,500 to $5,000",
  },
  {
    value: "retainer",
    label: "Reliability on Call",
    detail:
      "An engineer who already knows your band when a provider changes its limits or shuts down.",
    price: "$500 to $1,500 / month",
  },
  {
    value: "gateway",
    label: "Just the Gateway",
    detail:
      "Point one URL at the managed band: failover, rotation, caching, and adaptive getLogs.",
    price: "$5 / 1M requests",
  },
  {
    value: "not-sure",
    label: "Not sure yet, help me scope it",
    detail:
      "Tell us what is breaking and we will place you. Not knowing the tier is a real answer.",
  },
] as const;

// Step 2: Providers. The canon provider set (BRIEF + client-decisions). Product
// names render in mono; "self-hosted" and "other" are plain words.
export const PROVIDER_OPTIONS: ReadonlyArray<ChipOption<IntakeProvider>> = [
  { value: "alchemy", label: "Alchemy", mono: true },
  { value: "drpc", label: "dRPC", mono: true },
  { value: "grove", label: "Grove", mono: true },
  { value: "quicknode", label: "QuickNode", mono: true },
  { value: "chainstack", label: "Chainstack", mono: true },
  { value: "goldsky", label: "Goldsky", mono: true },
  { value: "self-hosted", label: "self-hosted", mono: true },
  { value: "other", label: "other" },
] as const;

// Step 3: Spend bands. Chosen to straddle the canon ROI line ("$80 to $150").
export const SPEND_OPTIONS: ReadonlyArray<OptionRow<IntakeSpendBand>> = [
  {
    value: "under-80",
    label: "Under $80 / mo",
    detail: "Likely below the line where a node pays off; pay-as-you-go is often fine here.",
  },
  {
    value: "80-150",
    label: "$80 to $150 / mo",
    detail: "Right around the crossover where self-hosting starts to make sense.",
  },
  {
    value: "150-500",
    label: "$150 to $500 / mo",
    detail: "Usually past the crossover; a node or a flat rate tends to win.",
  },
  {
    value: "500-plus",
    label: "$500+ / mo",
    detail: "Well past the line; the audit usually finds real savings here.",
  },
  {
    value: "not-sure",
    label: "Not sure",
    detail: "Common and fine. We can read your usage with you during the audit.",
  },
] as const;

// Step 4 structured: chains (multi), library (single), workload (single).
export const CHAIN_OPTIONS: ReadonlyArray<ChipOption<IntakeChain>> = [
  { value: "ethereum", label: "Ethereum", mono: true },
  { value: "base", label: "Base", mono: true },
  { value: "arbitrum", label: "Arbitrum", mono: true },
  { value: "solana", label: "Solana", mono: true },
  { value: "other", label: "other" },
] as const;

export const LIBRARY_OPTIONS: ReadonlyArray<ChipOption<IntakeLibrary>> = [
  { value: "ethers", label: "ethers.js", mono: true },
  { value: "viem", label: "viem", mono: true },
  { value: "web3py", label: "web3.py", mono: true },
  { value: "other", label: "other" },
  { value: "not-sure", label: "not sure" },
] as const;

export const WORKLOAD_OPTIONS: ReadonlyArray<ChipOption<IntakeWorkload>> = [
  { value: "dapp", label: "dApp" },
  { value: "indexer", label: "indexer" },
  { value: "bot", label: "bot" },
  { value: "other", label: "other" },
] as const;

// ---------------------------------------------------------------------------
// Label lookups (used by the success echo and the review summary)
// ---------------------------------------------------------------------------

function toLabelMap<T extends string>(
  rows: ReadonlyArray<{ value: T; label: string }>,
): Record<T, string> {
  return rows.reduce(
    (acc, r) => {
      acc[r.value] = r.label;
      return acc;
    },
    {} as Record<T, string>,
  );
}

export const TIER_LABEL = toLabelMap(TIER_OPTIONS);
export const PROVIDER_LABEL = toLabelMap(PROVIDER_OPTIONS);
export const SPEND_LABEL = toLabelMap(SPEND_OPTIONS);
export const CHAIN_LABEL = toLabelMap(CHAIN_OPTIONS);
export const LIBRARY_LABEL = toLabelMap(LIBRARY_OPTIONS);
export const WORKLOAD_LABEL = toLabelMap(WORKLOAD_OPTIONS);

// ---------------------------------------------------------------------------
// Deep-link param (?tier=) -> IntakeTier
// ---------------------------------------------------------------------------

/**
 * Maps a `?tier=` query param to a canon tier, or null if absent/unknown.
 * Accepts the three /pricing deep-link values (hardening | audit | retainer)
 * plus the two extra step-1 ids (gateway | not-sure), and a couple of friendly
 * synonyms a CTA might send.
 */
export function tierFromParam(raw: string | null | undefined): IntakeTier | null {
  if (!raw) return null;
  const v = raw.trim().toLowerCase();
  switch (v) {
    case "hardening":
      return "hardening";
    case "audit":
    case "node":
    case "self-hosted-node":
      return "audit";
    case "retainer":
    case "reliability":
      return "retainer";
    case "gateway":
      return "gateway";
    case "not-sure":
    case "unsure":
    case "notsure":
      return "not-sure";
    default:
      return null;
  }
}

// ---------------------------------------------------------------------------
// The form's working draft (the controller's state shape)
// ---------------------------------------------------------------------------

/**
 * The in-progress draft the stepper holds. `tier` and `spendBand` are nullable
 * while unanswered so the validity gate can require a real selection (the canon
 * enums have no empty member). On submit the draft is narrowed to a full
 * EngagementIntake (every required field present).
 */
export interface IntakeDraft {
  tier: IntakeTier | null;
  providers: IntakeProvider[];
  providerOther: string;
  spendBand: IntakeSpendBand | null;
  chains: IntakeChain[];
  library: IntakeLibrary;
  workload: IntakeWorkload | null;
  description: string;
}

export function emptyDraft(): IntakeDraft {
  return {
    tier: null,
    providers: [],
    providerOther: "",
    spendBand: null,
    chains: [],
    library: "not-sure",
    workload: null,
    description: "",
  };
}

/** The minimum real description length (briefs/contact.md 6.D: "a few chars"). */
export const DESCRIPTION_MIN = 12;

// ---------------------------------------------------------------------------
// Per-step validity predicates (briefs/contact.md 7: the disabled-until-valid gate)
// ---------------------------------------------------------------------------
//
// Open-question rulings (briefs/contact.md 10), decided here per the leans:
//  - Step 2: require at least one provider chip, OR "other" selected with its
//    free-text filled (a hardening/audit lead with zero named providers is
//    barely qualified). [lean: require at least one]
//  - Step 4: free-text required and validated; chains/workload encouraged but
//    NOT blocking; library optional (defaults to "not sure"). The hard rule is
//    only that the free text is required. [lean]

export function isStep1Valid(d: IntakeDraft): boolean {
  return d.tier !== null;
}

export function isStep2Valid(d: IntakeDraft): boolean {
  const hasOther = d.providers.includes("other");
  if (hasOther) {
    // "other" must be backed by a real provider name.
    const otherFilled = d.providerOther.trim().length > 0;
    // Either another concrete provider is picked, or the other-text is filled.
    const hasConcrete = d.providers.some((p) => p !== "other");
    return hasConcrete || otherFilled;
  }
  return d.providers.length > 0;
}

export function isStep3Valid(d: IntakeDraft): boolean {
  return d.spendBand !== null;
}

export function isStep4Valid(d: IntakeDraft): boolean {
  return d.description.trim().length >= DESCRIPTION_MIN;
}

export const STEP_VALIDATORS: ReadonlyArray<(d: IntakeDraft) => boolean> = [
  isStep1Valid,
  isStep2Valid,
  isStep3Valid,
  isStep4Valid,
] as const;

/** Narrows a validated draft to a submittable EngagementIntake record. */
export function toIntake(d: IntakeDraft): EngagementIntake {
  if (d.tier === null || d.spendBand === null) {
    // Guarded by the step gates; this is a defensive narrow, never hit in flow.
    throw new Error("intake draft is incomplete");
  }
  const includesOther = d.providers.includes("other");
  return {
    tier: d.tier,
    providers: d.providers,
    ...(includesOther && d.providerOther.trim()
      ? { providerOther: d.providerOther.trim() }
      : {}),
    spendBand: d.spendBand,
    chains: d.chains,
    library: d.library,
    workload: d.workload ?? "other",
    description: d.description.trim(),
  };
}

// ---------------------------------------------------------------------------
// Steps metadata (the stepper markers + panel titles + instructions)
// ---------------------------------------------------------------------------

export interface StepMeta {
  /** 1-based step number. */
  n: number;
  /** The stamped progress marker label, e.g. "TIER". */
  marker: string;
  /** The panel's stamped title, e.g. "WHICH SERVICE". */
  title: string;
  /** The one-line procedural instruction under the panel title. */
  instruction: string;
}

export const STEPS: ReadonlyArray<StepMeta> = [
  {
    n: 1,
    marker: "TIER",
    title: "Which service",
    instruction:
      "Pick the closest fit. Not sure is a real answer; we will help you place it.",
  },
  {
    n: 2,
    marker: "PROVIDERS",
    title: "Current providers",
    instruction: "Which providers are you on today? Pick all that apply.",
  },
  {
    n: 3,
    marker: "SPEND",
    title: "Monthly spend",
    instruction:
      "Roughly what are you spending on RPC each month? This tells us whether a node pays off.",
  },
  {
    n: 4,
    marker: "STACK",
    title: "Your stack and the pain",
    instruction:
      "Describe what is breaking and what you are running. The more concrete, the better the first reply.",
  },
] as const;

// ---------------------------------------------------------------------------
// Copy (every user-facing string, in voice; briefs/contact.md 8)
// ---------------------------------------------------------------------------

export const COPY = {
  header: {
    eyebrow: "Start an engagement",
    headline: "Tell us what is failing. We will scope it before we reply.",
    subhead:
      "Four short steps so the first reply is useful: which service, your current providers, your monthly spend, and the stack that is hurting.",
    honesty:
      "A real engineer reads every request. We reply within two business days; there is no bot and no sales sequence.",
  },

  step1: {
    notSureNote:
      "Both paid tiers and the Gateway are on the table; we will recommend the one that fits what you describe.",
  },
  step2: {
    otherLabel: "Which provider?",
    otherPlaceholder: "e.g. BlockPI, Ankr, your own pool",
  },
  step3: {
    note:
      "Self-hosting usually starts paying off past about $80 to $150 a month. If you are under that, we will say so.",
  },
  step4: {
    descriptionLabel: "What is failing?",
    descriptionPlaceholder:
      "e.g. single provider on Base, getting silent 429s during mints, and the overage invoice doubled last month.",
    descriptionHint: "A sentence or two is plenty.",
    chainsLabel: "Chains",
    libraryLabel: "Client library",
    workloadLabel: "Workload",
    structuredHint: "Optional, but they make the first reply sharper.",
  },

  buttons: {
    back: "Back",
    next: "Next",
    submit: "Submit request",
    submitting: "Filing request...",
    tryAgain: "Try again",
  },

  // Validation errors: Signal-Red, diagnostic, in-voice (what happened + what to do).
  errors: {
    tier:
      "Pick a service to continue, or choose Not sure yet and we will scope it with you.",
    providers:
      "Name at least one provider you are on today, or pick other and tell us which.",
    providerOther: "Add the provider name so we know your current band.",
    spend: "Choose a spend band, or pick Not sure; either is fine.",
    description:
      "Tell us what is failing in a sentence or two so the first reply is useful.",
  },

  submitting: {
    status: "Filing your request...",
  },

  success: {
    stampLabel: "RECEIVED",
    headline: "Request received. We are on it.",
    timeline:
      "We will reply within two business days, from a real engineer who has read your request.",
    honesty: "Nothing was emailed to a list. This went straight to the team.",
    refLabel: "Reference",
    echoLabel: "What you sent",
    whileYouWait: "While you wait",
  },

  networkError: {
    stampLabel: "NOT FILED",
    headline: "We could not file your request just then.",
    body: "Your answers are saved on this page, so nothing is lost. Try again, or email us directly.",
    fallbackEmail: "founders@failband.dev",
  },
} as const;

/** "While you wait" onward links shown in the success confirmation. */
export const WHILE_YOU_WAIT_LINKS: ReadonlyArray<{ label: string; href: string }> = [
  { label: "Read the docs", href: "/docs" },
  { label: "Try the failover simulator", href: "/playground" },
  { label: "See the live status", href: "/status" },
] as const;
