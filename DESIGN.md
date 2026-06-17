<!-- SEED: derived from BRIEF.md + .portfolio-factory/client-decisions.md (the confirmed design contract). Re-run `impeccable document` (scan mode) once pages are built to capture the real tokens and component snippets. The token values below are committed, not placeholders. -->
---
name: Failband, RPC Resilience Kit
description: Reliability tooling for EVM and Solana backends, an engineering field manual brought to the web.
colors:
  # Light brand base (marketing, library, pricing, docs, blog, about).
  # Hex is the Stitch-validated sRGB layer; canonical OKLCH lives in section 2 and the sidecar colorMeta.
  paper-0: "#F4F1EA"        # oklch(95.9% 0.010 87.5) warm manual-stock ground
  paper-1: "#ECE7DC"        # oklch(92.9% 0.016 86.4) panel / card ground
  rule: "#D9D2C4"           # oklch(86.6% 0.020 84.6) hairline rules, gridlines, dividers
  neutral-3: "#B7AE9D"      # oklch(75.4% 0.026 83.4) disabled fills, faint labels
  muted: "#6E6657"          # oklch(51.3% 0.025 83.2) secondary text (AA on paper-0)
  ink: "#1B2A33"            # oklch(27.6% 0.026 235.3) primary type, rule ink
  ink-strong: "#0F1A21"     # oklch(21.1% 0.021 237.0) headings, max contrast
  # Brand accent (warm ochre, carries identity + CTAs).
  brick: "#B74B22"          # oklch(55.0% 0.150 39.6) primary CTA, brand mark, action links (AA: white-on-fill 5.19, on paper-0 4.60)
  brick-pressed: "#A5441F"  # oklch(51.1% 0.138 39.9) pressed / hover step
  # Operational signal palette (strictly semantic; light surface values).
  signal-green: "#26764E"   # oklch(50.5% 0.100 157.8) healthy / passing / routed (AA on paper-1 4.53, paper-0 4.96)
  signal-amber: "#915B02"   # oklch(52.0% 0.112 70.0) degraded / rate-limited / warning (AA as text on paper-1 4.58, paper-0 5.01)
  signal-red: "#B23A2E"     # oklch(52.1% 0.158 29.2) ejected / failed / 429
  signal-info: "#3C6E78"    # oklch(50.7% 0.056 212.0) probing / informational (muted slate-teal)
  # Operational signal palette (dark operator surface variants).
  signal-green-dk: "#46C07E"  # oklch(72.3% 0.146 156.0)
  signal-amber-dk: "#E0A33A"  # oklch(75.6% 0.137 77.0)
  signal-red-dk: "#E8634F"    # oklch(66.3% 0.169 30.7)
  signal-info-dk: "#6FB0BB"   # oklch(71.8% 0.068 209.3)
  # Dark operator palette (Status console, Gateway dashboard preview, Playground instrument panel).
  dk-ground: "#141B21"      # oklch(21.8% 0.016 244.5) warm charcoal-blue ground
  dk-panel: "#1C262D"       # oklch(26.2% 0.019 239.0) raised panel
  dk-grid: "#2B3740"        # oklch(33.0% 0.023 240.8) gridlines on dark
  dk-text: "#E7E2D6"        # oklch(91.3% 0.017 88.0) primary text on dark (paper echoed)
  dk-muted: "#9AA4A2"       # oklch(71.0% 0.012 182.7) secondary text on dark
typography:
  display:
    fontFamily: "Archivo, 'Archivo Expanded', system-ui, sans-serif"
    fontSize: "clamp(2.25rem, 1.2rem + 4.2vw, 4rem)"
    fontWeight: 700
    lineHeight: 1.04
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "clamp(1.5rem, 1.1rem + 1.6vw, 2.25rem)"
    fontWeight: 600
    lineHeight: 1.12
    letterSpacing: "-0.005em"
  title:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "clamp(1.125rem, 1rem + 0.5vw, 1.375rem)"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "0"
  body:
    fontFamily: "'Source Serif 4', Georgia, 'Times New Roman', serif"
    fontSize: "clamp(1rem, 0.96rem + 0.18vw, 1.125rem)"
    fontWeight: 400
    lineHeight: 1.65
    letterSpacing: "0"
  body-ui:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "clamp(0.9375rem, 0.9rem + 0.15vw, 1rem)"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0"
  label:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "0.06em"
  mono:
    fontFamily: "'JetBrains Mono', ui-monospace, 'SF Mono', Menlo, monospace"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: "0"
rounded:
  none: "0px"      # rules, table cells, gridlines, full-bleed bands
  sm: "2px"        # inputs, signal pills, code chips, stamped labels
  md: "4px"        # cards, panels, buttons
  lg: "6px"        # modals, largest dashboard panels
spacing:
  step--1: "clamp(0.375rem, 0.35rem + 0.1vw, 0.5rem)"
  step-0: "clamp(0.75rem, 0.7rem + 0.2vw, 1rem)"
  step-1: "clamp(1rem, 0.9rem + 0.4vw, 1.5rem)"
  step-2: "clamp(1.5rem, 1.3rem + 0.8vw, 2.5rem)"
  step-3: "clamp(2.5rem, 2rem + 2vw, 4rem)"
  step-4: "clamp(4rem, 3rem + 4vw, 7rem)"
  gutter: "clamp(1rem, 0.6rem + 2vw, 2rem)"
components:
  button-primary:
    backgroundColor: "{colors.brick}"
    textColor: "{colors.paper-0}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "12px 22px"
  button-primary-hover:
    backgroundColor: "{colors.brick-pressed}"
    textColor: "{colors.paper-0}"
    rounded: "{rounded.md}"
  button-secondary:
    backgroundColor: "{colors.paper-0}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "12px 22px"
  input-field:
    backgroundColor: "{colors.paper-0}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "10px 12px"
  status-pill-healthy:
    backgroundColor: "{colors.paper-1}"
    textColor: "{colors.signal-green}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "3px 8px"
  status-pill-degraded:
    backgroundColor: "{colors.paper-1}"
    textColor: "{colors.signal-amber}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "3px 8px"
  status-pill-ejected:
    backgroundColor: "{colors.paper-1}"
    textColor: "{colors.signal-red}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "3px 8px"
  code-chip:
    backgroundColor: "{colors.paper-1}"
    textColor: "{colors.ink}"
    typography: "{typography.mono}"
    rounded: "{rounded.sm}"
    padding: "1px 6px"
  card:
    backgroundColor: "{colors.paper-0}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "20px 22px"
---

# Design System: Failband, RPC Resilience Kit

## 1. Overview

**Creative North Star: "The network-operations field manual, a ring-bound reliability handbook brought to the web."**

Failband is the printed reliability handbook a telco or an airline keeps open on the desk in the operations room: ink on warm manual stock, a strict visible engineering grid, numbered sections, a green / amber / red signal legend stamped on the cover, and clean schematic diagrams of the failover band drawn the way a wiring diagram is drawn. The whole system reads as serious infrastructure SRE tooling. If a reader cropped the logo off any screen, the honest guess should be "this is a reliability and observability tool for backend engineers," and never "web3," and never one of the named competitors (eRPC, Alchemy, dRPC, QuickNode). That single test governs every choice here.

The mood as one scene: it is a network operations room at 3 a.m., calm fluorescent light on a wall of green status pills; one provider just flipped to red and the board quietly rerouted around it before anyone reached for the pager; on the desk sits a worn ring-bound handbook with a signal legend on the cover, and the whole thing feels like the system is handling it and telling you exactly what it did. The brand is operational, plainspoken, honest about failure, quietly confident, and for working engineers. It talks like an SRE incident review and an aviation checklist, never like a token launch. The density is deliberately two-track: structural but breathing on the marketing and reading surfaces (numbered sections, ruled dividers, wide gutters), and packed and tabular where data lives (the status console, the pricing comparison, the playground request log, the docs reference tables), the way a real spec sheet packs a table.

This system explicitly rejects the entire crypto-infrastructure category look. No neon cyan or magenta, no iridescent or violet gradient hero, no particle field or glowing grid floor, no glassmorphism, no "blockchain cube" or rendered coin, no dark-violet-glass palette that would read as eRPC, Alchemy, dRPC, or QuickNode. It equally rejects the reflex over-correction: this is not a stark, bloodless, all-white minimalist devtool with one mono font and a single hairline. Light here means warm, structural, and printed-feeling, with real ink color and a committed semantic signal palette. Light does not mean bloodless.

**Key Characteristics:**
- Ink on warm paper (`#1B2A33` on `#F4F1EA`), never `#000` on `#fff`, a printed-manual ground rather than a cold canvas.
- A strict, visible engineering grid as a feature: ruled hairlines, gridlines, numbered sections, schematic SVG, the structure of a spec sheet.
- A strictly semantic green / amber / red / info-slate signal palette borrowed from an ops console; signals are status, never decoration.
- One warm ochre accent (`#B74B22`) carries brand and CTAs; held distinct from the amber warning signal by hue and context.
- Near-square corners (`0 / 2 / 4 / 6px`, no pill); stamped, form-field, equipment-label feel.
- Theme by function: a warm light brand by default, a genuinely dark operator surface only where an always-on console honestly earns it. No global toggle.
- Type that reads as serious manual signage (Archivo) over handbook reading prose (Source Serif 4), with monospace (JetBrains Mono) scoped strictly to code and data.
- Mechanical, instrument-like motion concentrated in the live demos; everything else is near-still.

## 2. Colors

Ink on warm paper with a committed operational-signal palette doing real work; saturated and purposeful, the opposite of both pastel-SaaS and neon-crypto. Canonical values are OKLCH (listed in parentheses, computed from the committed sRGB hex); the YAML frontmatter carries the matching hex for Stitch-linter compliance, and these two are the same color, never two sources of truth.

### Primary

- **Brand Ochre** (`#B74B22`, `oklch(55.0% 0.150 39.6)`): the one warm accent that carries identity. Primary CTAs, the brand mark, action links, key underlines, the focus ring on light surfaces. Darkened from the original `oklch(57.6% ...)` so white text on the ochre fill reaches 5.19:1 and ochre as link/focus text on Paper 0 reaches 4.60:1, both clearing WCAG AA for normal text. Pressed / hover step **Brick Pressed** (`#A5441F`, `oklch(51.1% 0.138 39.9)`). This accent leans toward the amber family so the palette stays coherent, but it is reserved for action and identity and is held strictly apart from the amber warning signal.

### Secondary

The operational signal system. Strictly semantic, ops-console grammar; identical token meanings across light and dark, tuned per theme for contrast. These are never decorative, never a brand color, never used to add visual interest. Each carries a redundant non-color cue (glyph plus stamped text label), see section 5.

- **Signal Green** (light `#26764E`, `oklch(50.5% 0.100 157.8)`; dark-surface `#46C07E`, `oklch(72.3% 0.146 156.0)`): healthy, passing, routed. The state of a provider in the band serving traffic. The light value was darkened from `oklch(53.0% ...)` so the green pill label clears WCAG AA on the Paper 1 pill ground (4.53:1).
- **Signal Amber** (light `#915B02`, `oklch(52.0% 0.112 70.0)`; dark `#E0A33A`, `oklch(75.6% 0.137 77.0)`): degraded, rate-limited, warning. A provider slowing or throwing 429s but not yet ejected. The light value was darkened from `oklch(61.4% 0.130 ...)` (chroma trimmed to 0.112 to stay inside the sRGB gamut) so amber as text clears WCAG AA on paper (4.58:1 on Paper 1, 5.01:1 on Paper 0) while still reading as a genuine deep amber, held apart from Signal Red (hue 29) and Brand Ochre (hue 39.6) by its hue (70). The dark-surface amber is unchanged (it already passes at 6.94:1 on the dark panel).
- **Signal Red** (light `#B23A2E`, `oklch(52.1% 0.158 29.2)`; dark `#E8634F`, `oklch(66.3% 0.169 30.7)`): ejected, failed, 429. A provider the circuit breaker has pulled out of rotation.
- **Signal Info-Slate** (light `#3C6E78`, `oklch(50.7% 0.056 212.0)`; dark `#6FB0BB`, `oklch(71.8% 0.068 209.3)`): the calm informational state ("probing the ejected provider back in"). A deliberately desaturated slate-teal, the only cool accent in the system, kept muted on purpose so it never reads as a crypto electric-blue.

### Neutral

The warm-neutral ramp runs paper to ink, all tinted toward the warm paper hue (and the ink toward a deep near-navy), so no neutral is a flat gray.

- **Paper 0** (`#F4F1EA`, `oklch(95.9% 0.010 87.5)`): the default warm manual-stock background for every light surface.
- **Paper 1** (`#ECE7DC`, `oklch(92.9% 0.016 86.4)`): a slightly deeper ground for panels, cards, code blocks, and pill backgrounds.
- **Rule** (`#D9D2C4`, `oklch(86.6% 0.020 84.6)`): the 1px hairline color for rules, gridlines, table cell borders, and dividers; this is the structural workhorse of the grid.
- **Neutral 3** (`#B7AE9D`, `oklch(75.4% 0.026 83.4)`): disabled fills and faint secondary labels.
- **Muted** (`#6E6657`, `oklch(51.3% 0.025 83.2)`): secondary and metadata text; validated to meet AA (4.5:1) on Paper 0, so it is the floor for body-adjacent text, never go lighter.
- **Ink** (`#1B2A33`, `oklch(27.6% 0.026 235.3)`): the primary type and rule ink, a deep serious near-navy ink-blue; body, headings, and (at low alpha) the gridlines.
- **Ink Strong** (`#0F1A21`, `oklch(21.1% 0.021 237.0)`): headings and maximum-contrast moments.

### Dark Operator Palette

Applied only on the Status console, the Gateway dashboard preview, and the Playground instrument panel, carried by a `.dark` / `[data-theme="dark"]` override block. A warm-leaning deep charcoal-blue, never crypto-black, never neon.

- **Dark Ground** (`#141B21`, `oklch(21.8% 0.016 244.5)`): the operator-surface background.
- **Dark Panel** (`#1C262D`, `oklch(26.2% 0.019 239.0)`): raised panels and cards on dark.
- **Dark Grid** (`#2B3740`, `oklch(33.0% 0.023 240.8)`): gridlines and hairlines on dark, used at low alpha.
- **Dark Text** (`#E7E2D6`, `oklch(91.3% 0.017 88.0)`): primary text on dark, the warm paper color echoed back so the light and dark surfaces feel like one product.
- **Dark Muted** (`#9AA4A2`, `oklch(71.0% 0.012 182.7)`): secondary text on dark.
- **Brand Ochre on dark** (`oklch(70.0% 0.140 45.0)`): the light-surface brick (`oklch(55.0% 0.150 39.6)`) falls to 2.97:1 on the dark panel and fails WCAG AA. On `.dark` / `[data-theme="dark"]` surfaces the `--color-brick` token is lightened to `oklch(70.0% 0.140 45.0)` so action accents (console onward links, gateway hover accents, time-window active rule) and focus rings clear AA: 5.49:1 on dark-panel, 6.19:1 on dark-ground. The pressed step becomes `oklch(77.0% 0.130 46.0)`.
- On dark, signals use the dark variants above; they sit at moderate chroma, not maximum, so they read as lit instrument indicators against the charcoal-blue rather than as neon glow.

### Named Rules

**The Signal-Is-Status Rule.** Green, amber, red, and info-slate are reserved for genuine operational state and nothing else. They never decorate a heading, fill a card for variety, or accent a graphic. If a green appears on screen, something is healthy; if a red appears, something is ejected. A reader learns to trust the color because it always means the state.

**The Two Ambers Rule.** Brand Ochre (`#B74B22`) is for action and identity; Signal Amber (`#915B02`) is for the degraded state only. They are separated by hue and by context and must never collide: never style a CTA in signal-amber, never render a warning in brand-ochre.

**The Warm-Paper Rule.** The ground is `#F4F1EA`, not `#FFFFFF`, everywhere on the light brand. Pure white is prohibited; the warmth is the difference between a printed manual and a blank SaaS canvas. Likewise the dark ground is `#141B21`, never `#000000`.

**The One-Cool-Accent Rule.** Info-Slate is the only cool hue in the system and it is deliberately desaturated. No electric blue, no violet, no cyan ever enters the palette; that is the category reflex this brand exists to reject.

## 3. Typography

**Display / UI Font:** Archivo (Omnibus-Type, Google Fonts; with `Archivo Expanded` for signage moments, falling back to system-ui, sans-serif)
**Body / Long-form Font:** Source Serif 4 (Adobe, Google Fonts; falling back to Georgia, serif)
**Mono / Data Font:** JetBrains Mono (Google Fonts; falling back to ui-monospace, SF Mono, Menlo)

**Character:** Archivo is a grotesque drawn explicitly for high-performance signage and small-space data; it is machined and slightly mechanical, reads like the section headers and equipment labels in a serious manual, and holds character at large display sizes without becoming a generic startup sans. Source Serif 4 is a workmanlike, bracketed text serif with backbone, the single strongest cue that a long page is a reliability handbook and not a marketing landing page. JetBrains Mono is purpose-cut for code legibility with unmistakable `0` / `O` / `1` / `l` / `I` forms, which matters when the content is block heights and hex. The three physical-object words that chose this set were **Machined, Ruled, Stamped**, and all three faces are off the reflex-reject list and load freely from a real catalog.

### The Two-Track Body

This system runs body text on two tracks on purpose, and the split is on-brand, not an inconsistency. **Marketing and UI surfaces** (Home, Library, Gateway pitch, Pricing pitch copy, About, navigation, controls, data labels) set running text and interface copy in Archivo (the `body-ui` role) for tightness and a signage feel. **Long-form reading surfaces** (Docs prose, Blog posts) set body in Source Serif 4 (the `body` role) at 16 to 18px on warm paper, because the handbook reading experience is where the serif earns its place.

### Hierarchy

- **Display** (Archivo, 700, `clamp(2.25rem, 1.2rem + 4.2vw, 4rem)`, line-height 1.04, tracking -0.01em): page-defining headlines, the failure-and-fix statements. `Archivo Expanded` is permitted for a single signage hero word.
- **Headline** (Archivo, 600, `clamp(1.5rem, 1.1rem + 1.6vw, 2.25rem)`, line-height 1.12): section openers, numbered section titles.
- **Title** (Archivo, 600, `clamp(1.125rem, 1rem + 0.5vw, 1.375rem)`, line-height 1.2): card titles, sub-section heads, panel headers.
- **Body** (Source Serif 4, 400, `clamp(1rem, 0.96rem + 0.18vw, 1.125rem)`, line-height 1.65): docs and blog reading prose; measured column of 68 to 75ch.
- **Body UI** (Archivo, 400, `clamp(0.9375rem, 0.9rem + 0.15vw, 1rem)`, line-height 1.5): marketing running text, control and form copy, table and dashboard labels.
- **Label** (Archivo, 600, `0.6875rem` (11px), tracking +0.06em, uppercase): the stamped microtype for section numbers, status-pill labels, eyebrow labels, table column heads.
- **Mono** (JetBrains Mono, 400, `0.875rem`, line-height 1.55): code blocks, and inline the provider names, block heights, CU costs, contract and tx identifiers, endpoints, and error strings.

### Named Rules

**The Mono-Is-Data Rule.** Monospace is the instrument for code, addresses, error strings, block heights, and CU numbers only. It is never the body voice, never a headline affectation, never used to signal "technical" decoratively. If a string of mono is on screen, it is real data or real code a reader could copy.

**The Stamped-Label Rule.** Caps are reserved for the 11px tracked Archivo label: section numbers, pill labels, eyebrows, column heads. Body copy is never set in all caps. The tracked caps read like the pressed label on a piece of equipment, which is the "stamped" voice doing its job.

**The Signage-Over-Reading Rule.** Archivo leads at display and UI sizes (the signage and the controls); Source Serif 4 leads for sustained reading (docs and blog). One face never does the other's job: the serif is not a headline display face (so this is not Fraunces or Playfair territory), and the grotesque is not the docs reading body.

## 4. Elevation

This system is flat by structure. Depth is conveyed almost entirely by 1px hairline rules in the Rule color (`#D9D2C4` on light, Dark Grid `#2B3740` on dark) and by the warm tonal step from Paper 0 to Paper 1, not by shadow. The grid does the work that drop shadows do elsewhere; a panel reads as raised because it sits inside a ruled boundary on a slightly deeper ground, the way a boxed section reads as set apart on a printed form. Soft ambient glows, layered drop shadows, and any blur-based depth are prohibited, that vocabulary belongs to the glassmorphism and SaaS-card looks this brand rejects.

### Shadow Vocabulary

- **Stamp Shadow** (`box-shadow: 0 1px 0 0 rgba(15, 26, 33, 0.10)`): a single tight 1px offset, used only on the largest raised modals and the dashboard panels that genuinely float, to read like a card pressed onto paper. The offset is hard and shallow, not a soft cloud.
- **Modal Shadow** (`box-shadow: 0 2px 0 0 rgba(15, 26, 33, 0.14), 0 0 0 1px rgba(15, 26, 33, 0.08)`): for centered modal dialogs only; a 2px hard offset plus a 1px containing hairline. Still no blur radius beyond a hairline's worth.

### Named Rules

**The Hairline-Not-Shadow Rule.** Structure comes from rules and tonal steps, not shadows. Before adding a shadow, add a 1px Rule border or step the ground to Paper 1 instead. Shadows appear only on genuinely floating surfaces (modals, the top dashboard panels), never on resting cards, list items, or buttons.

**The No-Glow Rule.** No soft ambient shadow, no colored glow, no blur halo, ever. A signal pill does not glow; it is a stamped rectangle that holds its color. On the dark operator surface the signals read as lit by sitting at moderate chroma against charcoal-blue, not by any CSS glow or filter.

## 5. Components

Every component reads as a piece of a printed form or an equipment panel: near-square, ruled, stamped. Lead character first, then shape, color, and states.

### Buttons

- **Shape:** near-square, Medium radius (`4px`); never pill, never fully square.
- **Primary:** Brand Ochre fill (`#B74B22`) with Paper 0 text, padding 12px 22px, label set in the tracked Archivo label style. The brand's call to action; used sparingly so it stays the loudest thing on a screen.
- **Hover / Focus:** background steps to Brick Pressed (`#A5441F`) on hover with a 140ms ease-out transition on background and a 1px translate at most; focus shows a 2px Brand Ochre ring at 2px offset (a Dark Text ring on dark surfaces). Press gives a subtle inset, nothing bouncy.
- **Secondary:** Paper 0 background with a 1px Ink border and Ink text; the quiet companion to the primary, for "view docs" against a "start an engagement."
- **Disabled:** Neutral 3 fill, reduced-contrast label, `cursor: not-allowed`; reads as genuinely inert, never a washed-out ochre that still looks clickable.

### Status Pills (signature)

The operational vocabulary, on every status surface. A status pill is a `2px`-radius stamped rectangle, NOT a lozenge, on purpose: it reads as a label on an equipment panel, not a SaaS badge.

- **Style:** Paper 1 background (Dark Panel on dark), a 1px signal-colored border, the signal color as the label text, set in the 11px tracked Archivo label style.
- **Redundant cue (non-negotiable):** every state carries a glyph plus a text label so it never relies on color alone. Healthy = filled dot and the word `HEALTHY` in Signal Green; Degraded = a half / hollow warning triangle and `DEGRADED` in Signal Amber; Ejected = an open square or x and `EJECTED` in Signal Red; Info = a ring and `PROBING` in Info-Slate. The set stays distinguishable in grayscale by glyph plus label, validated for protanopia and deuteranopia.

### Code Blocks and Chips

- **Code Chip (inline):** Paper 1 background, `2px` radius, JetBrains Mono, 1px 6px padding; wraps an inline provider name, block height, CU number, or error string.
- **Code Block:** full width of the reading column, Paper 1 ground (or Dark Panel inside a dark surface), `4px` radius, a 1px Rule top border, JetBrains Mono, syntax-highlighted; every block is real and copyable with a copy-confirmation, never a screenshot. Code is a first-class content type.

### Cards / Containers

- **Corner Style:** Medium radius (`4px`); the largest dashboard panels and modals may use Large (`6px`).
- **Background:** Paper 0 with a 1px Rule border, or Paper 1 for a nested ground; on dark, Dark Panel with a Dark Grid border.
- **Shadow Strategy:** none at rest (see Elevation); structure is the border and the ground step. Nested cards are prohibited.
- **Internal Padding:** 20px 22px on a standard card; tighter (10 to 14px) in the dense operator and data surfaces.
- Note: the marketing surfaces deliberately avoid the identical-card-grid pattern. Adoption paths and capabilities are differentiated, asymmetric blocks each with a small schematic, not a row of icon-heading-blurb cards.

### Inputs / Fields

- **Style:** Paper 0 background, a 1px Ink-tinted border, Small radius (`2px`), Archivo body-ui text, 10px 12px padding; reads like a printed form field.
- **Focus:** border shifts to Brand Ochre plus a 2px Brand Ochre ring at 2px offset; no glow.
- **Error:** 1px Signal Red border with a diagnostic, in-voice message below ("That block range returned more than 10,000 logs. Halving the range and retrying."), never a bare "invalid input."
- **Disabled:** Neutral 3 border and label, `cursor: not-allowed`.

### Navigation

- Top nav in Archivo body-ui, Ink on Paper 0, with a ruled 1px underline on the active and hovered item (a single rule appearing, not a pill or fill). Section numbering and tracked labels carry the field-manual structure. The Docs surface adds a persistent left navigation with in-page anchors and prev / next.
- On dark operator surfaces the nav inverts to Dark Text on Dark Ground with a Dark Grid underline.
- Mobile: the nav collapses to a stamped menu control; targets stay at least 44 by 44px.

### Failover-Band Schematic (signature custom)

The hero imagery and the proof. Clean network / wiring-diagram line work in Ink on Paper (inverted on dark): 1 to 1.5px strokes, right-angled or gently chamfered routing (no organic curves), provider nodes as labeled stamped rectangles, the router as a central block, the health-check loop as a dashed return path. Signal color appears only where a node's status is being shown. It reads as an engineer's diagram, never as decorative node-graph art. A subtle paper grain or halftone at low alpha may sit under the diagram to reinforce the printed-manual feel, but it never becomes a gradient-mesh standing in for real schematic content.

### Sparkline / Time-series (signature custom)

Small per-provider latency and health time-series on the Status console and Gateway dashboard. 1px stroke in the relevant signal color, a low-alpha area fill (the only fill gradient permitted, flat-to-transparent), aligned in tight tabular rows with mono value columns. Values tick and needles settle with restrained instrument motion; nothing pulses.

## 6. Do's and Don'ts

### Do:

- **Do** keep the ground warm: Paper 0 (`#F4F1EA`) on light, Dark Ground (`#141B21`) on dark. Never `#FFFFFF`, never `#000000`.
- **Do** treat green / amber / red / info-slate as strictly semantic operational status, and always pair each with a glyph and a stamped text label so it never relies on color alone.
- **Do** carry brand and CTAs on the single warm ochre (`#B74B22`), held distinct by hue and context from the amber degraded signal.
- **Do** build structure from 1px hairline rules and the Paper 0 to Paper 1 tonal step; let the visible engineering grid, numbered sections, and ruled dividers be a feature.
- **Do** scope monospace (JetBrains Mono) to code, addresses, error strings, block heights, and CU numbers only; set marketing and UI copy in Archivo, and docs and blog reading prose in Source Serif 4.
- **Do** keep corners near-square (`0 / 2 / 4 / 6px`); render status indicators as `2px` stamped rectangles, not lozenges.
- **Do** draw the failover band, the request-routing path, and the health-check loop as precise ink-on-paper SVG schematics, and make the live Playground demos and the Status console genuinely real, deterministic, and honest.
- **Do** show honest numbers: composite uptime in the 99.9 to 99.97 percent range, real CU costs, real error strings, named incidents; every claim resolves to a checkable artifact.
- **Do** make motion mechanical and instrument-like (relay-switch settle, needle-settle), ease-out exponential only, animate `transform` and `opacity` only, and honor `prefers-reduced-motion` with instant state changes.
- **Do** put dark only where an always-on operator screen honestly earns it (Status console, Gateway dashboard preview, the Playground instrument panel inside a light page).

### Don't:

- **Don't** use any crypto-category reflex move: no neon cyan or magenta glow, no iridescent or violet gradient hero, no particle field, no glowing grid floor, no cyberpunk HUD, no "blockchain cube" or rendered coin. The seed's visual anti-reference is binding.
- **Don't** borrow the eRPC / Alchemy / dRPC / QuickNode house style: no dark hero with a violet or electric-blue accent, no glossy gradient cards, no abstract node-graph hero art, no dark-violet-glass palette. Failband must never be mistaken for any of the four.
- **Don't** use glassmorphism or the Linear / Vercel startup look: no frosted translucent panels, no charcoal-to-violet gradient hero, no faint-purple aura, no big-number-plus-three-identical-stat-cards row.
- **Don't** ship a memecoin or hype look: no rockets, no "gm" or "wen," no countdown timers, no mascots, no "to the moon."
- **Don't** fall into the generic Webflow / Stripe-clean SaaS template: no identical icon-heading-blurb cards marching down the page, no stock developers high-fiving, no abstract 3D blob hero, no gradient-mesh background standing in for real schematic content.
- **Don't** over-correct into a clinical all-white minimalist devtool: not a stark cold canvas, not one mono font carrying everything, not a single bloodless hairline with no warmth or signal color. Light is warm, structural, and printed-feeling.
- **Don't** fake the product surfaces: no "live" simulator that is a looping GIF, no status console with frozen or impossible numbers, no flat "100 percent uptime," no sparklines that do not move, no 429-rate that never changes during a modeled incident, no cost calculator with fake precision.
- **Don't** let a status pill be decorative, let an uptime badge resolve to nothing, or render provider names, block heights, CU costs, or error strings in anything but real monospace.
- **Don't** use Inter, DM Sans, Space Grotesk, or any reflex-list face as the workhorse; don't set body copy in monospace; don't add a global light / dark toggle (theme follows the surface's job).
- **Don't** use a side-stripe colored border (`border-left` greater than 1px), gradient text (`background-clip: text`), a soft ambient glow, a pill radius (`999px`), or an em dash anywhere.
