// components/about/schematics.tsx
//
// The About surface's hand-built inline SVG figures, drawn in the shared A-grammar
// (.portfolio-factory/imagery-plan.md section A + briefs/about.md sections 3 and 10):
// 1.5px ink primary stroke, 1px rule secondary stroke, 1px dashed (4 3) ONLY for a
// probe/health-check path, mitered joins, butt caps, stamped 2px rectangles, mono
// data tokens, the 11px tracked-caps Archivo label microtype.
//
// Two figure families live here:
//   1. founder-monograms: the four near-square monogram TILES (about.monogram.*),
//      each a Paper 1 ground + 1px Rule border + a two-initial Archivo monogram in
//      ink/ochre + a small ownership-area schematic motif (routing fork / node-rack /
//      adapter-bracket / meter-gauge). NO photography, NO AI faces (binding, per
//      BRIEF Visual-vision + client-decisions section 10). Real founder portraits
//      could slot into lib/images.tsx later without a redesign (flagged limitation).
//   2. about.origin.timeline: a compact stamped incident timeline anchoring the
//      on-call origin (the recurring 3 a.m. 429 page, the twice-hand-rolled failover,
//      the Blast API shutdown), drawn as a small ruled field-manual timeline.
//
// Owned by craft-about (components/about/*). Consumes only design tokens.

import * as React from "react";
import type { FounderId } from "@/lib/data/types";

// --- Shared stroke/token constants (the A.1 grammar) ----------------------
const INK = "var(--color-ink)";
const RULE = "var(--color-rule)";
const PAPER1 = "var(--color-paper-1)";
const PAPER0 = "var(--color-paper-0)";
const BRICK = "var(--color-brick)";
const RED = "var(--color-signal-red)";
const INFO = "var(--color-signal-info)";
const MUTED = "var(--color-muted)";

const MONO = "var(--font-mono), ui-monospace, 'SF Mono', Menlo, monospace";
const LABEL = "var(--font-archivo), system-ui, sans-serif";

const FIG_LABEL_STYLE: React.CSSProperties = {
  fontFamily: LABEL,
  fontSize: "9px",
  fontWeight: 600,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
};

// ---------------------------------------------------------------------------
// Ownership-area motifs (the small schematic glyph on each monogram tile).
// Each is drawn in the same 1 to 1.5px ink-on-paper schematic line idiom as the
// site's diagrams, tied to that founder's canon ownership area. Rendered inside a
// fixed 64x44 motif box at the lower-left of the tile.
// ---------------------------------------------------------------------------

// Priya: routing fork (one input edge branching to ranked candidate nodes; the
// active branch is solid ink + ochre node, candidates faint). Her area: the
// library routing / health-check core.
function RoutingForkMotif() {
  return (
    <g aria-hidden="true" strokeLinecap="butt" strokeLinejoin="miter" fill="none">
      {/* trunk into a small router block */}
      <rect x="2" y="17" width="12" height="10" rx="2" fill={PAPER0} stroke={INK} strokeWidth="1.5" />
      {/* candidate branches (faint) */}
      <path d="M14,22 C26,22 28,8 40,8" stroke={RULE} strokeWidth="1" />
      <path d="M14,22 C26,22 28,36 40,36" stroke={RULE} strokeWidth="1" />
      {/* active branch (solid ink) to the chosen node */}
      <path d="M14,22 C28,22 30,22 40,22" stroke={INK} strokeWidth="1.5" />
      {/* candidate nodes (faint squares) */}
      <rect x="40" y="4" width="9" height="8" rx="1.5" stroke={RULE} strokeWidth="1" />
      <rect x="40" y="32" width="9" height="8" rx="1.5" stroke={RULE} strokeWidth="1" />
      {/* chosen node (ochre, the selected route) */}
      <rect x="40" y="18" width="9" height="8" rx="1.5" stroke={BRICK} strokeWidth="1.5" />
    </g>
  );
}

// Tomas: node / rack (a stamped server rack with unit slots and a base). His area:
// self-hosted-node playbooks and Gateway infra.
function NodeRackMotif() {
  return (
    <g aria-hidden="true" strokeLinecap="butt" strokeLinejoin="miter" fill="none">
      <rect x="14" y="4" width="30" height="34" rx="2" fill={PAPER0} stroke={INK} strokeWidth="1.5" />
      {/* rack units */}
      <line x1="14" y1="13" x2="44" y2="13" stroke={RULE} strokeWidth="1" />
      <line x1="14" y1="22" x2="44" y2="22" stroke={RULE} strokeWidth="1" />
      <line x1="14" y1="31" x2="44" y2="31" stroke={RULE} strokeWidth="1" />
      {/* unit status lamps (ink, not a signal color: this is structural) */}
      <circle cx="19" cy="8.5" r="1.5" fill={INK} />
      <circle cx="19" cy="17.5" r="1.5" fill={INK} />
      <circle cx="19" cy="26.5" r="1.5" fill={INK} />
      <circle cx="19" cy="35" r="1.5" fill={INK} />
      {/* feet */}
      <line x1="20" y1="38" x2="20" y2="41" stroke={INK} strokeWidth="1.5" />
      <line x1="38" y1="38" x2="38" y2="41" stroke={INK} strokeWidth="1.5" />
    </g>
  );
}

// Wesley: adapter / bracket (a bracket joining three SDK lines into one client).
// His area: SDK adapters (ethers.js, viem, web3.py), docs, CLI.
function AdapterBracketMotif() {
  return (
    <g aria-hidden="true" strokeLinecap="butt" strokeLinejoin="miter" fill="none">
      {/* three source stubs (the SDKs) */}
      <line x1="2" y1="8" x2="14" y2="8" stroke={INK} strokeWidth="1.5" />
      <line x1="2" y1="21" x2="14" y2="21" stroke={INK} strokeWidth="1.5" />
      <line x1="2" y1="34" x2="14" y2="34" stroke={INK} strokeWidth="1.5" />
      {/* the bracket joining them */}
      <path d="M14,8 C20,8 20,21 24,21 C20,21 20,34 14,34" stroke={INK} strokeWidth="1.5" />
      {/* one client out */}
      <line x1="24" y1="21" x2="36" y2="21" stroke={BRICK} strokeWidth="1.5" />
      <rect x="36" y="15" width="12" height="12" rx="2" fill={PAPER0} stroke={INK} strokeWidth="1.5" />
    </g>
  );
}

// Marit: meter / gauge (a stamped dial with a needle and ticks). Her area:
// cost-and-quota audits, the consult side.
function MeterGaugeMotif() {
  return (
    <g aria-hidden="true" strokeLinecap="butt" strokeLinejoin="miter" fill="none">
      {/* gauge arc */}
      <path d="M8,34 A18,18 0 0,1 44,34" stroke={INK} strokeWidth="1.5" />
      <line x1="8" y1="34" x2="44" y2="34" stroke={INK} strokeWidth="1.5" />
      {/* ticks */}
      <line x1="11" y1="27" x2="14.5" y2="29" stroke={RULE} strokeWidth="1" />
      <line x1="26" y1="17" x2="26" y2="21" stroke={RULE} strokeWidth="1" />
      <line x1="41" y1="27" x2="37.5" y2="29" stroke={RULE} strokeWidth="1" />
      {/* needle (ochre, the reading) */}
      <line x1="26" y1="34" x2="36" y2="24" stroke={BRICK} strokeWidth="1.5" />
      <circle cx="26" cy="34" r="2" fill={INK} />
    </g>
  );
}

const MOTIFS: Record<FounderId, React.ReactNode> = {
  priya: <RoutingForkMotif />,
  tomas: <NodeRackMotif />,
  wesley: <AdapterBracketMotif />,
  marit: <MeterGaugeMotif />,
};

const MOTIF_LABEL: Record<FounderId, string> = {
  priya: "routing fork",
  tomas: "node rack",
  wesley: "adapter bracket",
  marit: "meter gauge",
};

// ---------------------------------------------------------------------------
// The founder monogram TILE (about.monogram.*). A near-square Paper 1 tile with a
// 1px Rule border, the two-initial monogram set large in Archivo display (ink),
// a small ownership-area motif lower-left, and a stamped ownership label lower-right.
// Decorative-but-on-brand: it carries the person, it is NOT itself a click target.
// Monogram-on-tile contrast: ink on Paper 1 (well above AA). The aria-label names
// the monogram and the founder it stands for (never "photo", never a face).
// ---------------------------------------------------------------------------
export function MonogramTile({
  founderId,
  monogram,
  name,
  className,
}: {
  founderId: FounderId;
  monogram: string;
  name: string;
  className?: string;
}) {
  const titleId = `monogram-${founderId}-title`;
  return (
    <svg
      viewBox="0 0 200 200"
      className={className}
      role="img"
      aria-labelledby={titleId}
      style={{ width: "100%", height: "auto", display: "block" }}
    >
      <title id={titleId}>
        {`Stamped monogram tile for ${name}: the initials ${monogram} with a ${MOTIF_LABEL[founderId]} motif`}
      </title>

      {/* Tile ground + 1px rule border (2px radius stamped nameplate, never a circle) */}
      <rect
        x="1"
        y="1"
        width="198"
        height="198"
        rx="3"
        fill={PAPER1}
        stroke={RULE}
        strokeWidth="1"
      />

      {/* A faint ruled registration grid (the engineering-pad tooth), kept under the mark */}
      <g stroke={RULE} strokeWidth="1" opacity="0.5" aria-hidden="true">
        <line x1="20" y1="20" x2="36" y2="20" />
        <line x1="20" y1="20" x2="20" y2="36" />
        <line x1="180" y1="20" x2="164" y2="20" />
        <line x1="180" y1="20" x2="180" y2="36" />
      </g>

      {/* The two-initial monogram, set large in Archivo display, ink */}
      <text
        x="100"
        y="104"
        textAnchor="middle"
        fontFamily={LABEL}
        fontSize="74"
        fontWeight="700"
        letterSpacing="0.02em"
        fill={INK}
        aria-hidden="true"
      >
        {monogram}
      </text>

      {/* A 1px rule under the monogram (the stamped nameplate underscore) */}
      <line x1="64" y1="124" x2="136" y2="124" stroke={INK} strokeWidth="1" aria-hidden="true" />

      {/* Ownership-area motif, lower-left in a 64x44 box */}
      <g transform="translate(20 140)">{MOTIFS[founderId]}</g>

      {/* Stamped ownership tag, lower-right */}
      <text
        x="180"
        y="170"
        textAnchor="end"
        fill={MUTED}
        style={FIG_LABEL_STYLE}
        aria-hidden="true"
      >
        {MOTIF_LABEL[founderId]}
      </text>
    </svg>
  );
}

// ---------------------------------------------------------------------------
// about.origin.timeline: a compact stamped incident timeline anchoring the on-call
// origin story. Reads like a blameless post-mortem's timeline, not a hype reel.
// Four dated markers on a single ruled rail: the recurring 3 a.m. 429 page, the
// twice-hand-rolled failover, the Blast API shutdown (the trigger), and the
// open-source release. Mono dates + the 429 / Blast tokens stamped. An EJECTED red
// glyph marks the actual incident (the Blast shutdown); the release is ochre.
// ---------------------------------------------------------------------------
const TIMELINE_MARKERS: {
  id: string;
  date: string;
  // label split into up to two short lines so the stamped labels never collide
  // horizontally (the brief: "wrapped to two short lines for the longer ones").
  label: [string, string];
  kind: "incident" | "work" | "trigger" | "release";
}[] = [
  { id: "page", date: "recurring", label: ["3 a.m.", "429 page"], kind: "incident" },
  { id: "handrolled", date: "twice", label: ["failover", "hand-rolled"], kind: "work" },
  { id: "blast", date: "2025-10", label: ["Blast API", "shutdown"], kind: "trigger" },
  { id: "oss", date: "released", label: ["failband", "open-sourced"], kind: "release" },
];

export function OriginTimeline({ className }: { className?: string }) {
  // Four evenly spaced markers across a 520-wide rail. With two-line labels each
  // label footprint is short, so centered/anchored labels do not overlap.
  const railY = 40;
  const x0 = 24;
  const step = 156;

  return (
    <svg
      viewBox="0 0 520 132"
      className={className}
      role="img"
      aria-labelledby="origin-timeline-title origin-timeline-desc"
      style={{ width: "100%", height: "auto" }}
    >
      <title id="origin-timeline-title">On-call origin timeline</title>
      <desc id="origin-timeline-desc">
        A four-marker field-manual timeline: the recurring 3 a.m. 429 page; the same
        multi-provider failover hand-rolled twice; the Blast API shutdown in late
        October 2025, marked as the ejected-provider incident that triggered the
        decision; and the open-sourcing of the failband library.
      </desc>

      <text x="24" y="14" fill={MUTED} style={FIG_LABEL_STYLE}>
        How it started
      </text>

      {/* The ruled rail */}
      <line
        x1={x0}
        y1={railY}
        x2={x0 + step * 3}
        y2={railY}
        stroke={INK}
        strokeWidth="1.5"
        strokeLinecap="butt"
      />

      {TIMELINE_MARKERS.map((m, i) => {
        const x = x0 + step * i;
        const accent =
          m.kind === "trigger" ? RED : m.kind === "release" ? BRICK : INK;
        return (
          <g key={m.id}>
            {/* tick up to the rail */}
            <line x1={x} y1={railY - 7} x2={x} y2={railY} stroke={INK} strokeWidth="1.5" strokeLinecap="butt" />

            {/* marker glyph: x for the incident, ring for trigger-being-probed,
                filled square for work, ochre filled square for release */}
            {m.kind === "incident" && (
              <g stroke={accent} strokeWidth="1.5" strokeLinecap="butt" aria-hidden="true">
                <line x1={x - 4} y1={railY - 15} x2={x + 4} y2={railY - 7} />
                <line x1={x + 4} y1={railY - 15} x2={x - 4} y2={railY - 7} />
              </g>
            )}
            {m.kind === "work" && (
              <rect x={x - 4} y={railY - 15} width="8" height="8" rx="1" fill={PAPER1} stroke={accent} strokeWidth="1.5" aria-hidden="true" />
            )}
            {m.kind === "trigger" && (
              <g aria-hidden="true">
                <g stroke={accent} strokeWidth="1.5" strokeLinecap="butt">
                  <line x1={x - 4} y1={railY - 15} x2={x + 4} y2={railY - 7} />
                  <line x1={x + 4} y1={railY - 15} x2={x - 4} y2={railY - 7} />
                </g>
              </g>
            )}
            {m.kind === "release" && (
              <rect x={x - 4} y={railY - 15} width="8" height="8" rx="1" fill={accent} stroke={accent} strokeWidth="1.5" aria-hidden="true" />
            )}

            {/* mono date below the rail */}
            <text
              x={x}
              y={railY + 22}
              textAnchor={i === 0 ? "start" : i === TIMELINE_MARKERS.length - 1 ? "end" : "middle"}
              fontFamily={MONO}
              fontSize="11"
              fill={m.kind === "trigger" ? RED : MUTED}
            >
              {m.date}
            </text>

            {/* stamped label on two short lines so labels never collide */}
            <text
              x={x}
              y={railY + 40}
              textAnchor={i === 0 ? "start" : i === TIMELINE_MARKERS.length - 1 ? "end" : "middle"}
              fontFamily={LABEL}
              fontSize="10.5"
              fontWeight="600"
              fill={INK}
            >
              <tspan x={x} dy="0">{m.label[0]}</tspan>
              <tspan x={x} dy="13">{m.label[1]}</tspan>
            </text>
          </g>
        );
      })}

      {/* Dashed probe note under the Blast marker (index 2): the single endpoint
          with no band, the one moment a dashed health-check stroke is right. */}
      <path
        d={`M${x0 + step * 2},${railY + 58} L${x0 + step * 2},${railY + 66}`}
        stroke={INFO}
        strokeWidth="1"
        strokeDasharray="4 3"
        fill="none"
        strokeLinecap="butt"
        aria-hidden="true"
      />
      <text
        x={x0 + step * 2}
        y={railY + 78}
        textAnchor="middle"
        fontFamily={MONO}
        fontSize="9"
        fill={INFO}
      >
        single endpoint, no band
      </text>
    </svg>
  );
}

// ---------------------------------------------------------------------------
// A tiny inline stamped mark used in running prose and labels: a router block with
// two branching edges, the equipment-nameplate idiom (matches library BandGlyph).
// ---------------------------------------------------------------------------
export function BandGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      className={className}
      role="img"
      aria-label="Failband mark"
      style={{ width: "1.1em", height: "1.1em" }}
    >
      <rect x="2" y="11" width="9" height="6" rx="1.5" fill="none" stroke={INK} strokeWidth="1.5" />
      <path
        d="M11,14 L17,8 M11,14 L17,20 M11,14 L20,14"
        fill="none"
        stroke={BRICK}
        strokeWidth="1.5"
        strokeLinecap="butt"
      />
      <circle cx="20" cy="8" r="2" fill="none" stroke={INK} strokeWidth="1.3" />
      <circle cx="22" cy="14" r="2" fill="none" stroke={INK} strokeWidth="1.3" />
      <circle cx="20" cy="20" r="2" fill="none" stroke={INK} strokeWidth="1.3" />
    </svg>
  );
}
