# Shape Brief: Contact / Start an engagement (`/contact`)

**Status: CONFIRMED**
Command: `impeccable shape contact` · Surface: `/contact` · Phase 2 · Register: brand · Theme: LIGHT (warm-paper brand)

Discovery note: every shape dimension was resolved from on-disk context (PRODUCT.md, DESIGN.md, `.portfolio-factory/client-decisions.md`, the Surfaces / Must-have-features sections of BRIEF.md) plus the explicit Phase-2 assignment for this surface. Sources are quoted inline so the audit trail is clear. The tier deep-link convention (`/contact?tier=hardening|audit|retainer`) was cross-checked against the already-CONFIRMED sibling briefs (pricing.md, home.md) so the intake honors the param those surfaces send. No Client round-trip was required; no delegation request.

Preflight at run time: `context=pass product=pass command_reference=pass shape=this-is-the-shape-run image_gate=skipped:no-built-in-image-generation mutation=open`.

---

## 1. Feature Summary

The contact surface is the consulting front door: a scoped, multi-step engagement intake that qualifies a lead before it reaches a human, so a Hardening or Cost-Audit conversation starts with the tier, the current providers, the spend band, and the stack already on the table. It is the lead the consulting business runs on (BRIEF Must-have-features: "Scoped engagement intake... This is the lead the consulting business runs on"). It reads like an incident-report intake, not a generic contact form (client-decisions §9: "Reads like an incident-report intake, not a generic contact form"), validates in the brand's diagnostic procedural voice, and resolves honestly to a "we will reply within two business days" confirmation. It serves all three personas at the moment they decide to pay: Dana booking Hardening, Sang-woo booking the Cost Audit, Eli taking the Reliability on Call retainer. It is a real form submitted through a Next.js server action that calls the adapter; no real email is sent, and the success state says so honestly rather than faking a delivery receipt.

## 2. Primary User Action

**Complete a short, qualified engagement request: pick the tier, name the current providers, choose the monthly-spend band, describe the stack and the pain, submit, and land on a clear confirmation that Failband will reply within two business days.** The whole surface exists to make that submission qualified (BRIEF Surfaces: "so a Hardening or Audit lead arrives qualified"), so each step removes guesswork from the eventual reply. Success is a four-step form that an engineer with a backend on fire can finish in under two minutes without friction, abandonment, or a single dead-end error.

Secondary actions: arrive pre-qualified via a deep link (`/contact?tier=hardening|audit|retainer`) from `/pricing` or a CTA elsewhere, with step 1 preselected; step back to revise an earlier answer without losing later input; pick "not sure yet" honestly when the reader does not know their tier (the intake must not force a false choice).

## 3. Design Direction

Inherits DESIGN.md wholesale. No per-surface override of palette, type, radius, or motion. (Assignment: "Design Direction inherits DESIGN.md; NO neon. No em dashes.")

- **Color strategy: Committed.** The warm paper ground (`paper-0` `#F4F1EA`, panel `paper-1` `#ECE7DC`) plus deep ink-blue (`ink` `#1B2A33`) carry the surface; the single warm **ochre** (`brick` `#C0532B`, hover/pressed `brick-pressed` `#A5441F`) carries the brand mark, the active progress step, and every primary action (the next / submit button) and focus ring. The green / amber / red / info-slate signal palette appears **only** where it is genuinely operational: the inline validation errors use the Signal-Red input-error treatment (diagnostic, procedural), the in-progress / submitting state uses Info-Slate (the calm "probing" informational grammar), and the success confirmation uses Signal-Green (`HEALTHY`-style: the request was accepted, the system is handling it). This is Committed, not Restrained (the paper does real work and the signal system is load-bearing on the form states), and not Drenched (no second brand hue, no color flooding the page). Per the Two-Ambers Rule, brand-ochre is for action only and never collides with signal-amber; no validation is rendered in ochre and no action is rendered in signal-amber.
- **Theme scene sentence (forces LIGHT):** "A solo dApp developer with a 429 storm still scrolling in another tab sits at a daylight desk and fills out a short, calm engagement form the way an SRE files a post-incident ticket, reading a printed intake sheet under office light, not squinting at a dark operator console." Daylight, a printed-handbook intake sheet, a procedural ticket: this is the warm light brand, not an operator surface. Dark appears nowhere on this page (client-decisions §4 lists `/contact` under the LIGHT surfaces; dark is reserved for `/status` and the Gateway dashboard preview only).
- **Named anchor references:** (1) an **aviation / incident post-mortem intake form**, the ruled paper kind a duty engineer fills in field by field, with a stamped section number per field group; (2) a **multi-step shipping or customs declaration**, where a clear progress indicator and a disabled "next" until the current panel validates keep a procedural flow honest; (3) a **printed engineering work-order / RMA form**, monospace where the technical specifics (providers, chains, spend) are captured, stamped-caps labels, near-square form fields. None of these is a SaaS "Contact us" page or a marketing lead-gen modal, which is the category reflex this surface must dodge.
- **Anti-references binding here:** NOT a modal (assignment + DESIGN.md: this is a focused page, a centered flow, not a dialog; the "modal as first thought" ban applies, and a multi-step page is the correct pattern); no neon, no glassmorphism, no gradient-mesh, no dark-violet category palette; no "contact us" wall hiding the process behind a single email field; no hype, no urgency, no countdown, no "let's chat" mascot tone; no em dashes; disabled controls are visibly disabled (a muted neutral fill, `cursor: not-allowed`), never a washed-out ochre that still looks clickable. (DESIGN.md Do's/Don'ts + Reject-on-sight + a11y commitments §8.)

## 4. Scope

- **Fidelity:** production-ready. This is a real conversion surface that ships and is the lead the consulting business runs on.
- **Breadth:** one page (`/contact`), a single focused multi-step flow: a stamped intake header, a progress indicator, four sequential step panels, a final review/submit affordance, and the resolved success confirmation. Not a modal, not a multi-page wizard with separate routes; one centered page whose body swaps step panels.
- **Interactivity:** shipped-quality. The form is real and interactive: client-side step state and per-step validation, back/next navigation, full keyboard operability, and a **server action** that calls `getAdapter().submitEngagementIntake(record)` and resolves to an honest success state (no real email sent; the success copy is honest about that). The multi-step controller and validation are the interactive centerpiece.
- **Time intent:** polish until it ships. (Scope answers are task-scoped; they do not persist to PRODUCT.md / DESIGN.md.)

## 5. Layout Strategy

A centered, focused, single-column intake on the warm paper ground, read top to bottom, structural-but-breathing (the form is a reading-and-deciding surface, not a packed data table, so it sits on the breathing track of the two-track density from client-decisions §5). The flow is a page, not a dialog: no backdrop dim, no focus trap that locks the page, the site nav and footer remain present above and below; the form itself is the centered focus.

Vertical composition, a single measured column (comfortably narrower than the docs reading column, roughly 560 to 640px max so the form feels like a focused sheet) centered in the viewport with generous vertical rhythm:

1. **Intake header (breathing).** A stamped section eyebrow (`label` caps, e.g. `START AN ENGAGEMENT`), a plain operational headline naming what this is and what happens next, one short subhead setting the honest expectation (a real human replies, scoped so the first reply is useful), and an honesty line about response time. No hero-metric template, no marketing chrome. This sits above the stepper and does not change between steps.
2. **Progress indicator (persistent, ruled).** A horizontal four-step progress row directly under the header: four stamped step markers (number + short label: `1 TIER`, `2 PROVIDERS`, `3 SPEND`, `4 STACK`), with the current step in ochre, completed steps marked with a check glyph, and upcoming steps in muted neutral. A 1px rule connects them like a checklist spine. It is a status display first (it tells the reader where they are and how much is left), and completed steps are clickable to jump back. It must read in grayscale (glyph + position + label, never color alone), per a11y.
3. **The active step panel (the focus).** One panel at a time, inside a ruled boundary on the paper ground (a `card`-grade surface, 4px radius, 1px Rule border, no shadow at rest). Each panel has its own stamped title and a one-line procedural instruction, then the step's controls:
   - **Step 1, Tier (single-select).** A vertical set of five selectable option rows (stamped radio-card rows, not a dropdown, so the choice is scannable and the differentiator copy is visible): Hardening, Self-Hosted Node + Cost Audit, Reliability on Call, just the Gateway, not sure yet. The incoming `?tier=` param preselects the matching row. Each row shows the tier name, a one-line "who it is for / what it is," and (for the three paid tiers) the canon price range in mono. "Not sure yet" is a first-class, non-penalized choice.
   - **Step 2, Current providers (multi-select).** A set of selectable stamped chips / checkboxes from the canon provider set (Alchemy, dRPC, Grove, QuickNode, Chainstack, Goldsky, self-hosted, other), multiple allowed; "other" reveals a short free-text field. This is the band the reader is on today, which is exactly what a hardening or audit conversation needs first.
   - **Step 3, Monthly-spend band (single-select).** Five spend-band option rows (under $80, $80 to 150, $150 to 500, $500+, not sure). The bands are chosen to straddle the canon ROI line ("clear ROI once monthly spend crosses roughly $80 to $150"), so the answer immediately tells Failband whether self-hosting is even in play. A quiet inline note may state that honest framing without pushing a tier.
   - **Step 4, Stack + pain (free text + structured fields).** A required free-text area ("describe your stack and the pain") plus a few structured fields: chains (multi-select or tag input: Ethereum, Base, Arbitrum, Solana, other), the client library (single-select: ethers, viem, web3.py, other / not sure), and the workload type (single-select: dApp, indexer, bot, other). The free text is where the incident actually gets described; the structured fields make the lead routable.
4. **Step controls (ruled footer of the panel).** A `Back` secondary button (hidden / disabled on step 1) on the left and a `Next` primary (ochre) button on the right; on step 4 the primary becomes `Submit request`. The `Next` / `Submit` button is **disabled until the current step validates**, and the disabled state is visibly disabled (muted neutral fill, reduced-contrast label, `cursor: not-allowed`), never a faded ochre that still looks pressable. An optional one-line review summary above the submit on step 4 restates the four answers so the reader submits with eyes open.
5. **Success confirmation (replaces the form in place).** On a successful server action, the whole step flow is replaced by a calm confirmation panel: a green `RECEIVED`-style stamp (glyph + label), the headline confirmation, the "we will reply within two business days" line, a short honest echo of what they sent (tier, providers, spend band) so it reads like a filed ticket with a reference, and a couple of "while you wait" links (read the docs, play the Playground, see the live status). This is a page state, not a toast.

Emphasis order: the active step panel and its controls get the focus; the progress indicator orients; the header frames once and recedes. Spacing is generous between the header, stepper, and panel; tighter inside a panel's control group; never uniform padding (the deliberate rhythm from the shared laws). The form is centered and focused, but the surrounding page (nav, footer) stays, because this is a page and not a modal.

## 6. Key States

The interactive surface is the multi-step form. Every state below is required and must be built. (Assignment: "Specify... every Key State (each step, validation error, submitting, success confirmation, a network/error state).")

**A. Step 1 active, Tier (default entry, or deep-link preselected).** The header, the four-step progress row (step 1 ochre, 2 to 4 muted), and the tier panel with its five option rows. On a cold visit no row is selected and `Next` is **disabled** (visibly disabled: muted `neutral-3` fill, `cursor: not-allowed`). On a `?tier=hardening|audit|retainer` deep link the matching row is preselected and `Next` is enabled immediately. `Back` is absent on step 1. What the reader sees and feels: a short, calm, scoped start; an honest "not sure yet" escape hatch so they are never forced to misclassify themselves.

**B. Step 2 active, Current providers (multi-select).** Progress shows step 1 completed (check glyph), step 2 ochre. The provider chips are unselected by default; selecting one or more enables `Next` (this step accepts zero providers only if "not sure" is not offered here, so the validation rule is: at least one provider chip, or the "other" free-text filled; pick the minimal honest requirement during craft, see Open Questions). "Other" selected reveals its text field inline. `Back` returns to step 1 with the tier selection intact. What the reader feels: they are naming their real band, which is what the eventual reply needs.

**C. Step 3 active, Monthly-spend band (single-select).** Progress shows steps 1 to 2 completed, step 3 ochre. One of the five bands must be chosen to enable `Next`; "not sure" is a valid selection (it enables `Next`, because not knowing spend is honest and common). `Back` returns to step 2 with provider selections intact. What the reader feels: a quick honest self-placement against the spend line, with no pressure.

**D. Step 4 active, Stack + pain (free text + structured).** Progress shows steps 1 to 3 completed, step 4 ochre. The free-text area is required (a minimum of a few characters of real description); the structured fields (chains, library, workload) are present and may be required or optional per the minimal-honest rule (lean: chains and workload encouraged, library optional, free-text required). The primary button now reads `Submit request` and is **disabled until the free-text minimum is met**. An optional review summary restates the prior answers. `Back` returns to step 3. What the reader feels: this is where they describe the incident; the structured fields are quick, the free text is the substance.

**E. Validation error (per-field, in-voice, diagnostic).** When a field fails (empty required free text, a malformed "other" provider, an out-of-bounds entry), the field shows the DESIGN.md input **error** treatment: a 1px Signal-Red border plus a diagnostic, procedural, in-voice message below, never a bare "invalid input" or a generic "this field is required." The message says what happened and what to do, in the brand voice. Errors surface on blur and on an attempted `Next` / `Submit`, are announced to assistive tech (`aria-invalid`, `aria-describedby`), and clear the moment the field becomes valid. The step's `Next` / `Submit` stays disabled while any visible error or unmet requirement remains. What the reader feels: guided, told exactly what to fix, in the same calm operational voice as the rest of the site.

**F. Submitting (in-progress).** On `Submit request`, the button enters a submitting state: it becomes disabled (and visibly so), its label switches to a procedural present-tense (`Filing request...` / `Submitting...`), and an Info-Slate inline status (ring glyph, the calm "probing/working" grammar, never error-red) acknowledges the request is being filed. The form controls are non-interactive during the in-flight call so a double-submit is impossible. The server action runs (`getAdapter().submitEngagementIntake(record)`). What the reader feels: the system took it and is handling it, stated plainly, with no spinner theater.

**G. Success confirmation (the resolved state).** The server action resolves successfully and the whole flow is replaced in place by the confirmation panel (state described in §5.5): the green `RECEIVED` stamp (glyph + label), the headline, the honest "we will reply within two business days" line, a short echo of the submitted tier / providers / spend band so it reads like a filed ticket, and "while you wait" links. The copy is honest that this is a received request, not a promise of instant contact, and does not fake an email-sent receipt. What the reader feels: closure and trust; the request is genuinely logged and a real reply is coming on a stated timeline.

**H. Network / server error (submission failed).** If the server action throws or the adapter rejects (a modeled failure, a transient error), the form is **not** lost: the entered values remain, and a diagnostic in-voice error banner appears at the submit affordance explaining what happened and what to do, with a `Try again` affordance that re-submits the same record. The message is procedural and honest ("We could not file your request just then. Your answers are saved here; try again, or email us directly at the address below."), never a raw stack trace or a generic "Something went wrong," and offers a fallback (a direct email address) so a hot lead is never dropped. This is the brand's "honest about failure" principle applied to its own form. What the reader feels: nothing was wasted; the failure is named and there is a clear next step.

**I. Reduced-motion.** Per a11y commitments: step transitions and any progress-marker movement are instantaneous under `prefers-reduced-motion: reduce` (no slide between panels, no animated check); the form stays fully usable and every state is reachable without motion. (Built in Phase 4.5; the craft pass keeps motion light.)

(There is no "loading" fetch state on entry: the form's option sets are static canon enums rendered server-side, so the page is interactive immediately. The only async is the submission, covered by states F / G / H.)

## 7. Interaction Model

**Multi-step controller (the core flow).**
- **Progress + navigation.** Four steps, one panel visible at a time. `Next` advances only when the current step validates; `Back` returns to the previous step with all prior input preserved (the controller holds the full record in state across steps, never re-asking). Completed step markers in the progress row are clickable to jump back to an answered step; upcoming steps are not clickable (you cannot skip ahead past an unvalidated step). The current step is reflected in the progress row (ochre + position) and announced to assistive tech.
- **Per-step validation gate.** Each step has an explicit validity predicate; the `Next` / `Submit` button's `disabled` is bound to it. Disabled is a real `disabled` attribute (not a click that pops an error), and it is **visibly** disabled per DESIGN.md (muted `neutral-3` fill, reduced-contrast label, `cursor: not-allowed`), so an AA contrast check applies to the disabled state and it must pass, and it must not look like a faded brand-ochre that still reads as clickable (assignment: "AA contrast on every control state including DISABLED... visibly disabled not just faded ochre").
- **Keyboard model (full operability, a11y §8).** Tab order follows the visible reading order within the active panel, then to `Back` / `Next`. Option rows (tier, spend) behave as a radio group: arrow keys move selection, Space/Enter selects, the group is one tab stop. Provider chips behave as a checkbox group: each is focusable, Space toggles. `Enter` inside a text field does not submit mid-flow on steps 1 to 3 (it advances only if the step is valid, or does nothing); on step 4 `Enter` in the free-text inserts a newline and does not submit (submission is the explicit button). Focus moves to the new panel's heading on step change so screen-reader users are oriented. Every control is a 44x44px minimum hit target. The visible focus ring is the 2px brand-ochre ring at 2px offset; `outline:none` is never left without a replacement.
- **Entry / deep link.** On mount, read `?tier=`; if it matches `hardening | audit | retainer`, preselect step 1 and enable `Next` (do not auto-advance, the reader still sees the choice). An unknown or absent param starts clean on step 1 with nothing selected.

**Controls (DESIGN.md component grammar).**
- **Tier and spend options:** stamped radio-card rows (2px radius, paper-0, 1px ink-tinted border; selected state shifts the border to ochre and adds a stamped selected affordance, never relying on color alone, a check glyph + a filled marker). Single-select per group.
- **Provider and chains:** stamped multi-select chips / checkboxes (2px radius); selected chips carry a check glyph + filled state, not color alone. "Other" reveals a DESIGN.md text input inline.
- **Library and workload:** single-select (radio-card rows or a stamped segmented control); keyboard as a radio group.
- **Free text:** a DESIGN.md textarea (2px radius, paper-0, ink-tinted border, ochre focus, 10px 12px padding grammar), with a visible-but-not-nagging character minimum hint.
- **Buttons:** primary (ochre, steps to `brick-pressed` on hover, 140ms ease-out, 2px ochre focus ring) for `Next` / `Submit`; secondary (1px ink border, paper-0) for `Back`; disabled per the gate above. On submit, the primary enters the submitting state (F).

**Submission flow (server action through the adapter).**
- On `Submit request`: build the `EngagementIntake` record from the controller state, transition to the submitting state (F), and call the server action, which calls `getAdapter().submitEngagementIntake(record)`. No data is read or written outside the adapter (CLAUDE.md: "All data through the adapter"; forms submit through server actions that call the adapter).
- On resolve: render the success confirmation (G). On reject/throw: render the network/server error (H) with the record preserved and a `Try again` plus an email fallback. No real email is sent; the adapter's mock implementation resolves to success honestly (it persists/acknowledges the intake in the mock layer), and the success copy does not claim an email was delivered.

**The data model (specified for craft).**

The intake record, written through the adapter; enums are the canon option sets. To live in `lib/data/types.ts` (Phase 3.7) and be served/accepted by the mock adapter.

*`EngagementIntake`* (the submitted record):
| field | type | notes |
|---|---|---|
| `id` | `string` | assigned on submit (mock generates) |
| `tier` | `EngagementTier` | step 1, single, required |
| `providers` | `ProviderId[]` | step 2, multi, >= 1 (or `other` text) |
| `providersOther` | `string \| null` | free text when `providers` includes `other` |
| `spendBand` | `SpendBand` | step 3, single, required |
| `painText` | `string` | step 4 free text, required (min a few chars) |
| `chains` | `ChainId[]` | step 4, multi, structured |
| `library` | `ClientLibrary` | step 4, single, structured |
| `workload` | `WorkloadType` | step 4, single, structured |
| `submittedAt` | `string` (ISO) | assigned on submit |

*Enums (canon; the values the steps offer):*
- `EngagementTier` = `hardening` | `audit` | `retainer` | `gateway` | `unsure`. Labels: `RPC Resilience Hardening` (`$1,500 to $3,500`), `Self-Hosted Node + Cost Audit` (`$2,500 to $5,000`), `Reliability on Call` (`$500 to $1,500 / month`), `Just the Gateway` (`$5 / 1M requests`), `Not sure yet`. The first three ids match the `/pricing` deep-link param exactly (cross-checked against pricing.md); `gateway` and `unsure` are the two extra step-1 options the assignment adds.
- `ProviderId` = `alchemy` | `drpc` | `grove` | `quicknode` | `chainstack` | `goldsky` | `self-hosted` | `other`. (The canon provider set from BRIEF Content requirements + client-decisions; `other` reveals free text.)
- `SpendBand` = `under-80` | `80-150` | `150-500` | `500-plus` | `unsure`. Labels: `Under $80 / mo`, `$80 to $150 / mo`, `$150 to $500 / mo`, `$500+ / mo`, `Not sure`. (Bands straddle the canon ROI line "$80 to $150".)
- `ChainId` = `ethereum` | `base` | `arbitrum` | `solana` | `other`. (The chains named across the personas and product: EVM mainnets, Base, Arbitrum, Solana.)
- `ClientLibrary` = `ethers` | `viem` | `web3py` | `other` | `unsure`. (The three SDK adapters the library targets, plus escapes.)
- `WorkloadType` = `dapp` | `indexer` | `bot` | `other`. (The three personas' workloads: Dana's dApp, Sang-woo's indexer, Eli's bot.)

*Adapter contract addition:* `submitEngagementIntake(input: EngagementIntakeInput): Promise<EngagementIntakeResult>`, where `EngagementIntakeInput` is the record without server-assigned fields (`id`, `submittedAt`) and `EngagementIntakeResult` is `{ id, submittedAt }` (or a typed error). The mock adapter resolves it honestly (acknowledges + returns the id; sends no email). The api/db stubs throw `NotImplemented` as with every other adapter method.

## 8. Content Requirements

All copy in-voice (operational, plainspoken, honest about failure, no hype, no urgency, no em dashes). Mono is reserved for provider names, prices/rates, chain names, library names, and error strings; never the body voice or the field labels' running text. (BRIEF Brand voice; DESIGN.md Mono-Is-Data Rule.)

- **Intake header:** a stamped eyebrow `START AN ENGAGEMENT`; an operational headline naming the action and the honesty, e.g. "Tell us what is failing. We will scope it before we reply." Subhead, one line: "Four short steps so the first reply is useful: which service, your current providers, your monthly spend, and the stack that is hurting." Honesty line: "A real engineer reads every request. We reply within two business days; there is no bot and no sales sequence."
- **Progress markers:** stamped caps, `1 TIER`, `2 PROVIDERS`, `3 SPEND`, `4 STACK`.
- **Step 1 (Tier) panel:** title `WHICH SERVICE`, instruction "Pick the closest fit. Not sure is a real answer; we will help you place it." Option rows carry the canon tier names, a one-line "who it is for," and the mono price range. The `unsure` row reads e.g. "Not sure yet, help me scope it" with no price. Each paid row's one-liner is the differentiator (Hardening: "a tested failover band in your existing backend, not a box that boots").
- **Step 2 (Providers) panel:** title `CURRENT PROVIDERS`, instruction "Which providers are you on today? Pick all that apply." Chips labeled with the real provider names in mono where they are product names (`Alchemy`, `dRPC`, `Grove`, `QuickNode`, `Chainstack`, `Goldsky`, `self-hosted`, `other`). "Other" reveals a field labeled "Which provider?".
- **Step 3 (Spend) panel:** title `MONTHLY SPEND`, instruction "Roughly what are you spending on RPC each month? This tells us whether a node pays off." Bands as labeled rows in §7. An optional quiet note: "Self-hosting usually starts paying off past about `$80 to $150` a month; if you are under that, we will say so." (Honest, never pushy.)
- **Step 4 (Stack + pain) panel:** title `YOUR STACK AND THE PAIN`, instruction "Describe what is breaking and what you are running. The more concrete, the better the first reply." Free-text label "What is failing?" with a placeholder in-voice and concrete, e.g. "e.g. single provider on Base, getting silent 429s during mints, and the overage invoice doubled last month." Structured field labels: `CHAINS` (chips), `CLIENT LIBRARY` (`ethers` / `viem` / `web3.py` / other / not sure, mono where it is a library name), `WORKLOAD` (`dApp` / indexer / bot / other). A character-minimum hint: "A sentence or two is plenty."
- **Buttons:** `Back`, `Next`, and on step 4 `Submit request`; submitting label `Filing request...`.
- **Validation errors (Signal-Red, diagnostic, in-voice; what happened + what to do, never bare):**
  - Tier unselected on Next: "Pick a service to continue, or choose Not sure yet and we will scope it with you."
  - Providers none selected: "Name at least one provider you are on today, or pick Other and tell us which."
  - Other-provider empty: "Add the provider name so we know your current band."
  - Spend unselected: "Choose a spend band, or pick Not sure; either is fine."
  - Free-text empty/too short on Submit: "Tell us what is failing in a sentence or two so the first reply is useful."
- **Submitting status (Info-Slate, ring glyph):** "Filing your request..."
- **Success confirmation:** a green `RECEIVED` stamp (glyph + label); headline "Request received. We are on it."; the timeline line "We will reply within two business days, from a real engineer who has read your request." A short honest echo: "You asked about <tier>, on <providers>, around <spend band>." A note that keeps it honest: "Nothing was emailed to a list; this went straight to the team." "While you wait" links: "Read the docs" -> `/docs`, "Try the failover simulator" -> `/playground`, "See the live status" -> `/status`.
- **Network/server error (Signal-Red banner, diagnostic, with a fallback):** "We could not file your request just then. Your answers are saved on this page, so nothing is lost. Try again, or email us directly at `hello@failband.dev`." with a `Try again` button. (The fallback email is a plausible in-canon address; confirm the exact string during craft, but never leave the failure without a human fallback.)
- **Dynamic content / ranges:** the only dynamic content is the reader's own entries and the success echo of them; option sets are the fixed canon enums in §7. No invented numbers, no fake precision, no fabricated "ticket #1234 will be handled in 4 minutes" theater.

## 9. Recommended References

For the `craft contact` runner to load (always the first two, then the rest per this brief):

- **`spatial-design.md`** (required): the centered focused single-column flow, the breathing rhythm between header / stepper / panel, the ruled boundaries, varied spacing, avoiding the card-grid reflex and the modal reflex (this is a page).
- **`typography.md`** (required): the stamped-caps `label` microtype for step markers and field labels, the mono-is-data discipline for provider / chain / library names and prices, the Archivo UI body, hierarchy contrast.
- **`interaction-design.md`** (required, primary): this is a form-heavy, multi-step, stateful surface; it governs the step controller, the per-step validation gate, back/next, the disabled-until-valid button, the keyboard radio/checkbox group models, focus management on step change, and the submit flow.
- **`ux-writing.md`** (required): every instruction, label, hint, validation error, submitting label, success copy, and error-fallback copy must be in-voice diagnostic procedural copy (what happened + what to do); the honest, no-urgency framing is a copy discipline.
- **`color-and-contrast.md`** (required): AA on **every** control state including **disabled** (the assignment's hard requirement, the disabled `Next` must pass AA and read as genuinely disabled, not faded ochre); the Signal-Red error / Info-Slate submitting / Signal-Green success states are semantic and each must pass AA and carry a glyph + label, never color alone; the ochre action + focus-ring contrast.
- **`responsive-design.md`**: the centered form column stacks and stays comfortable at 375px (option rows full-width, chips wrap, the progress row stays legible or collapses to a compact "Step 2 of 4" with the spine intact); 44px hit targets preserved; the success panel reflows cleanly.
- **`motion-design.md`** (light pass only here; Phase 4.5 owns the real layer): step transitions and progress-marker changes are restrained, `transform` / `opacity` only, ease-out, and snap to final under reduced-motion.
- **`harden.md`** (consult): this surface is the production intake; the error / edge-case / network-failure discipline (state H, the email fallback, no-lost-input) is exactly harden's domain and worth a read during craft.

## 10. Open Questions

Resolved during build by the `craft` runner; none block confirmation:

1. **Step-2 minimum-providers rule:** require at least one provider chip (or "other" filled), or allow proceeding with none. Lean: require at least one (a hardening/audit lead with zero named providers is barely qualified), but accept "other + free text" as satisfying it. Either is within the confirmed direction; keep the error in-voice.
2. **Step-4 required vs optional structured fields:** which of chains / library / workload are required. Lean: free-text required; chains and workload encouraged but not blocking; library optional (offer "not sure"). The hard rule is only that the free text is required and validated in-voice.
3. **Review summary on step 4:** show an explicit "here is what you are sending" recap above Submit, or keep it lean. Lean: a compact recap (it reinforces the filed-ticket feel and lets the reader catch a wrong tier), but a clean single panel is also acceptable.
4. **Progress-row affordance at 375px:** full four-marker row vs a compact "Step 2 of 4" with a thin spine. Decide in the browser; the only hard constraint is that it stays legible and conveys position by more than color.
5. **Submit trigger detail:** whether `Enter` in the last structured field can submit, or submission is strictly the button. Lean: submission is strictly the explicit `Submit request` button (calmer, prevents accidental submit); `Enter` in free text inserts a newline.
6. **Fallback email string in state H:** the exact address (`hello@failband.dev` is the placeholder). Confirm a single consistent contact string during craft; the requirement is only that a human fallback is present so a hot lead is never dropped.

None of these are taste calls the Client must arbitrate; all are within the confirmed direction (honest, light, ochre action, a centered multi-step page not a modal, in-voice diagnostic validation, AA on every state including disabled, no urgency, no em dashes).

---

**CONFIRMED.** This brief is the confirmed shape contract for `/contact`. Discovery was satisfied from on-disk context (PRODUCT.md, DESIGN.md, client-decisions.md, the Surfaces / Must-have-features sections of BRIEF.md) plus the explicit Phase-2 assignment; sources are quoted throughout, and the tier deep-link enum was cross-checked against the already-CONFIRMED sibling briefs so the intake honors the param `/pricing` and Home send. No Client round-trip was needed and no delegation request is outstanding.
