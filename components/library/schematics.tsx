// components/library/schematics.tsx
//
// The four capability mini-schematics for /library, hand-built inline SVG per
// `.portfolio-factory/imagery-plan.md` (the A-grammar) and briefs/library.md
// section 4. One engineer draws all of them: 1.5px ink primary stroke, 1px rule
// secondary stroke, 1px dashed (4 3) ONLY for the health-check probe loop,
// mitered joins, butt caps, stamped 2px provider rectangles, mono provider
// names, status pills only where a node's live state is shown.
//
// Colors come from the design tokens (CSS variables) so the figures stay on the
// warm-paper system and recolor correctly if ever placed on dark. These are pure
// presentational SVG (no client state) and the A.6 named ids / data-motion hooks
// are present so Phase 4.5 can attach motion without a rewrite.
//
// Owned by craft-library (components/library/*). The shared failover-band master
// is built by craft-playground at components/schematics/; this file is the
// library-local quartet and does not depend on it.

import * as React from "react";

// --- Shared stroke/token constants (the A.1 grammar) ----------------------
const INK = "var(--color-ink)";
const RULE = "var(--color-rule)";
const PAPER1 = "var(--color-paper-1)";
const PAPER0 = "var(--color-paper-0)";
const GREEN = "var(--color-signal-green)";
const RED = "var(--color-signal-red)";
const AMBER = "var(--color-signal-amber)";
const INFO = "var(--color-signal-info)";
const MUTED = "var(--color-muted)";

const MONO =
  "var(--font-mono), ui-monospace, 'SF Mono', Menlo, monospace";
const LABEL =
  "var(--font-archivo), system-ui, sans-serif";

// A small filled-triangle arrowhead marker the active request edge terminates
// with (A.3: a stamped arrowhead, never an open chevron).
function ArrowMarker({ id }: { id: string }) {
  return (
    <marker
      id={id}
      viewBox="0 0 8 8"
      refX="6.5"
      refY="4"
      markerWidth="6"
      markerHeight="6"
      orient="auto-start-reverse"
    >
      <path d="M0,0 L8,4 L0,8 Z" fill={INK} />
    </marker>
  );
}

// The status pill drawn inside a schematic (glyph + stamped label, A.4).
// Self-contained so each figure can dock one to a node corner.
function SchematicPill({
  x,
  y,
  state,
}: {
  x: number | string;
  y: number | string;
  state: "healthy" | "ejected" | "degraded" | "probing";
}) {
  const map = {
    healthy: { color: GREEN, label: "HEALTHY", w: 74 },
    ejected: { color: RED, label: "EJECTED", w: 72 },
    degraded: { color: AMBER, label: "DEGRADED", w: 82 },
    probing: { color: INFO, label: "PROBING", w: 74 },
  } as const;
  const { color, label, w } = map[state];
  return (
    <g transform={`translate(${x} ${y})`} aria-hidden="true">
      <rect
        x="0"
        y="0"
        width={w}
        height="16"
        rx="2"
        fill={PAPER0}
        stroke={color}
        strokeWidth="1"
      />
      {/* glyph: dot / x / triangle / ring (the redundant non-color cue) */}
      {state === "healthy" && <circle cx="9" cy="8" r="3" fill={color} />}
      {state === "ejected" && (
        <g stroke={color} strokeWidth="1.4" strokeLinecap="butt">
          <line x1="6" y1="5" x2="12" y2="11" />
          <line x1="12" y1="5" x2="6" y2="11" />
        </g>
      )}
      {state === "degraded" && (
        <path
          d="M9,4 L13,12 L5,12 Z"
          fill="none"
          stroke={color}
          strokeWidth="1.2"
          strokeLinejoin="miter"
        />
      )}
      {state === "probing" && (
        <circle
          cx="9"
          cy="8"
          r="3.2"
          fill="none"
          stroke={color}
          strokeWidth="1.3"
        />
      )}
      <text
        x="19"
        y="11.5"
        fontFamily={LABEL}
        fontSize="8.5"
        fontWeight="600"
        letterSpacing="0.06em"
        fill={color}
      >
        {label}
      </text>
    </g>
  );
}

// A provider node: a stamped rectangle, mono name, optional mono datum (A.2).
function ProviderNode({
  id,
  x,
  y,
  name,
  datum,
  width = 132,
  ejected = false,
}: {
  id: string;
  x: number | string;
  y: number | string;
  name: string;
  datum?: string;
  width?: number | string;
  ejected?: boolean;
}) {
  return (
    <g id={id} transform={`translate(${x} ${y})`}>
      <rect
        x="0"
        y="0"
        width={width}
        height={datum ? 44 : 30}
        rx="2"
        fill={PAPER1}
        stroke={INK}
        strokeWidth="1"
      />
      <text
        x="10"
        y={datum ? 19 : 19.5}
        fontFamily={MONO}
        fontSize="12"
        fill={ejected ? MUTED : INK}
        textDecoration={ejected ? "line-through" : undefined}
      >
        {name}
      </text>
      {datum && (
        <text
          x="10"
          y="35"
          fontFamily={MONO}
          fontSize="10"
          fill={MUTED}
        >
          {datum}
        </text>
      )}
    </g>
  );
}

const FIG_LABEL_STYLE: React.CSSProperties = {
  fontFamily: LABEL,
  fontSize: "9px",
  fontWeight: 600,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
};

// ---------------------------------------------------------------------------
// 1. Multi-provider failover with highest-block health checks
//    The failover-band wiring schematic at capability scale (A.3): provider
//    nodes -> central ROUTER, the solid active edge on the highest-block node,
//    faint candidate edges, the dashed #healthcheck-loop, one node EJECTED.
//    Uses the A.6 named ids so the family coheres with the Playground topology.
// ---------------------------------------------------------------------------
export function FailoverSchematic({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 360 268"
      className={className}
      role="img"
      aria-labelledby="cap-failover-title cap-failover-desc"
      data-motion="failover-reveal"
      style={{ width: "100%", height: "auto" }}
    >
      <title id="cap-failover-title">
        Multi-provider failover schematic
      </title>
      <desc id="cap-failover-desc">
        Four provider nodes wired to a central router. The active request edge
        terminates on self-hosted, the highest-block healthy provider. Goldsky
        Edge is ejected and struck out, with a dashed health-check loop probing
        it back in. Ranking rule: block height, then latency, then cost.
      </desc>
      <defs>
        <ArrowMarker id="arrow-failover" />
      </defs>

      {/* RANK caption: teaches the canon rule */}
      <text x="0" y="12" fill={MUTED} style={FIG_LABEL_STYLE}>
        Rank: block &gt; latency &gt; cost
      </text>

      {/* Router block (the heaviest element, radius 4px) */}
      <g id="router-core">
        <rect
          x="14"
          y="112"
          width="78"
          height="48"
          rx="4"
          fill={PAPER1}
          stroke={INK}
          strokeWidth="1.5"
        />
        <text
          x="53"
          y="133"
          textAnchor="middle"
          fontFamily={LABEL}
          fontSize="10"
          fontWeight="600"
          letterSpacing="0.08em"
          fill={INK}
        >
          ROUTER
        </text>
        <text
          x="53"
          y="148"
          textAnchor="middle"
          fontFamily={MONO}
          fontSize="9"
          fill={MUTED}
        >
          failband
        </text>
      </g>

      {/* Candidate edges (faint, 1px) to the three non-serving providers */}
      <g stroke={RULE} strokeWidth="1" fill="none" strokeLinecap="butt">
        <path id="edge-router-alchemy" d="M92,128 C140,128 150,42 192,42" />
        <path id="edge-router-grove" d="M92,134 C140,134 150,110 192,110" />
        <path id="edge-router-goldsky" d="M92,150 C140,150 150,244 192,244" />
      </g>

      {/* Active edge (solid 1.5px ink) to the highest-block node: self-hosted */}
      <path
        id="edge-router-active"
        d="M92,140 C150,140 150,176 192,176"
        stroke={INK}
        strokeWidth="1.5"
        fill="none"
        strokeLinecap="butt"
        markerEnd="url(#arrow-failover)"
        data-motion="relay-switch"
      />

      {/* Provider nodes (right column) */}
      <ProviderNode
        id="node-alchemy"
        x="192"
        y="28"
        name="alchemy"
        datum="blk 20,918,447"
        width="150"
      />
      <SchematicPill x="268" y="6" state="healthy" />

      <ProviderNode
        id="node-grove"
        x="192"
        y="96"
        name="grove"
        datum="blk 20,918,445"
        width="150"
      />
      <SchematicPill x="268" y="74" state="healthy" />

      <ProviderNode
        id="node-selfhosted"
        x="192"
        y="162"
        name="self-hosted"
        datum="blk 20,918,447  p50 32ms"
        width="150"
      />
      <SchematicPill x="268" y="140" state="healthy" />

      <ProviderNode
        id="node-goldsky"
        x="192"
        y="230"
        name="goldsky-edge"
        datum="blk 20,917,890  behind"
        width="150"
        ejected
      />
      <SchematicPill x="268" y="208" state="ejected" />

      {/* Dashed health-check loop probing the ejected provider back in (A.1) */}
      <path
        id="healthcheck-loop"
        d="M92,156 C120,210 120,256 184,252"
        stroke={INFO}
        strokeWidth="1"
        strokeDasharray="4 3"
        fill="none"
        strokeLinecap="butt"
      />
      <text
        x="96"
        y="246"
        fontFamily={LABEL}
        fontSize="8.5"
        fontWeight="600"
        letterSpacing="0.06em"
        fill={INFO}
      >
        PROBE 30s
      </text>
    </svg>
  );
}

// ---------------------------------------------------------------------------
// 2. Key rotation
//    A key-ring of several stamped key glyphs rotating into a single provider
//    node, so "a single key's rate limit is not the whole provider's ceiling"
//    reads as a figure. No signal color (no live status) unless a key is
//    rate-limited; here the active key is marked, exhausted keys are faint.
// ---------------------------------------------------------------------------
function KeyGlyph({
  x,
  y,
  rotation,
  state,
}: {
  x: number | string;
  y: number | string;
  rotation: number;
  state: "active" | "ready" | "exhausted";
}) {
  const stroke =
    state === "active" ? INK : state === "exhausted" ? RULE : MUTED;
  const sw = state === "active" ? 1.5 : 1;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotation})`}>
      {/* key bow (ring) + blade + teeth, machined line idiom */}
      <circle cx="0" cy="0" r="6.5" fill="none" stroke={stroke} strokeWidth={sw} />
      <circle cx="0" cy="0" r="2.4" fill="none" stroke={stroke} strokeWidth={sw} />
      <line x1="6.5" y1="0" x2="22" y2="0" stroke={stroke} strokeWidth={sw} strokeLinecap="butt" />
      <line x1="16" y1="0" x2="16" y2="5" stroke={stroke} strokeWidth={sw} strokeLinecap="butt" />
      <line x1="20" y1="0" x2="20" y2="4" stroke={stroke} strokeWidth={sw} strokeLinecap="butt" />
      {state === "exhausted" && (
        <line
          x1="-8"
          y1="-8"
          x2="24"
          y2="8"
          stroke={AMBER}
          strokeWidth="1"
          strokeLinecap="butt"
        />
      )}
    </g>
  );
}

export function KeyRotationSchematic({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 300 224"
      className={className}
      role="img"
      aria-labelledby="cap-keyrot-title cap-keyrot-desc"
      style={{ width: "100%", height: "auto" }}
    >
      <title id="cap-keyrot-title">Key rotation schematic</title>
      <desc id="cap-keyrot-desc">
        A ring of four API keys rotating into a single provider node. One key is
        active, two are ready, one is rate-limited and rotated out. The provider
        node aggregates the keys so one key&apos;s rate limit is not the whole
        provider&apos;s ceiling.
      </desc>

      <text x="0" y="12" fill={MUTED} style={FIG_LABEL_STYLE}>
        4 keys, one provider
      </text>

      {/* The key-ring: a dashed-free 1px ring with keys docked around it */}
      <circle
        cx="74"
        cy="120"
        r="46"
        fill="none"
        stroke={RULE}
        strokeWidth="1"
      />
      {/* rotation indicator: a small arrow on the ring (active rotation) */}
      <path
        d="M74,74 A46,46 0 0,1 116,104"
        fill="none"
        stroke={INK}
        strokeWidth="1.5"
        strokeLinecap="butt"
        markerEnd="url(#arrow-keyrot)"
      />
      <defs>
        <ArrowMarker id="arrow-keyrot" />
      </defs>

      {/* four keys around the ring */}
      <KeyGlyph x="74" y="74" rotation={90} state="active" />
      <KeyGlyph x="120" y="120" rotation={0} state="ready" />
      <KeyGlyph x="74" y="166" rotation={-90} state="ready" />
      <KeyGlyph x="28" y="120" rotation={180} state="exhausted" />

      {/* key state legend (mono, tiny) */}
      <g fontFamily={MONO} fontSize="9" fill={MUTED}>
        <text x="0" y="206">KEY_2 active</text>
        <text x="0" y="219" fill={AMBER}>KEY_1 rate-limited, rotated out</text>
      </g>

      {/* feed edge into the provider node */}
      <line
        x1="120"
        y1="120"
        x2="178"
        y2="120"
        stroke={INK}
        strokeWidth="1.5"
        strokeLinecap="butt"
        markerEnd="url(#arrow-keyrot)"
      />

      {/* the single provider node receiving the rotated keys */}
      <g id="node-keyrot-provider">
        <rect
          x="178"
          y="100"
          width="112"
          height="44"
          rx="2"
          fill={PAPER1}
          stroke={INK}
          strokeWidth="1.5"
        />
        <text x="188" y="120" fontFamily={MONO} fontSize="12" fill={INK}>
          alchemy
        </text>
        <text x="188" y="135" fontFamily={MONO} fontSize="9" fill={MUTED}>
          ceiling x4
        </text>
      </g>
    </svg>
  );
}

// ---------------------------------------------------------------------------
// 3. Adaptive getLogs chunking with resumable backfills
//    The getlogs-range grammar at capability scale (A.5): a range bar that
//    splits/halves on the cap, the verbatim `more than 10000 results` error on
//    the failed chunk, a stamped CHECKPOINT marker proving resume-from-here.
// ---------------------------------------------------------------------------
export function GetLogsSchematic({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 360 196"
      className={className}
      role="img"
      aria-labelledby="cap-getlogs-title cap-getlogs-desc"
      style={{ width: "100%", height: "auto" }}
    >
      <title id="cap-getlogs-title">Adaptive getLogs chunking schematic</title>
      <desc id="cap-getlogs-desc">
        A block-range bar divided into chunks. Two chunks committed, one chunk
        exceeded the cap with the error &quot;more than 10000 results&quot; and
        halved into two retried chunks. A checkpoint marker is docked at block
        18,994,201, proving a crashed backfill resumes from there, not from
        genesis.
      </desc>

      <text x="0" y="12" fill={MUTED} style={FIG_LABEL_STYLE}>
        Halve on cap, checkpoint, resume
      </text>

      {/* The range bar track */}
      <g id="range-bar">
        {/* chunk 1: committed */}
        <g id="chunk-1">
          <rect x="0" y="64" width="78" height="34" rx="2" fill={PAPER1} stroke={INK} strokeWidth="1" />
          <circle cx="12" cy="74" r="3" fill={GREEN} />
          <text x="20" y="78" fontFamily={LABEL} fontSize="8" fontWeight="600" fill={GREEN} letterSpacing="0.05em">COMMITTED</text>
          <text x="6" y="92" fontFamily={MONO} fontSize="8.5" fill={MUTED}>18,990,201</text>
        </g>
        {/* chunk 2: committed */}
        <g id="chunk-2">
          <rect x="80" y="64" width="78" height="34" rx="2" fill={PAPER1} stroke={INK} strokeWidth="1" />
          <circle cx="92" cy="74" r="3" fill={GREEN} />
          <text x="100" y="78" fontFamily={LABEL} fontSize="8" fontWeight="600" fill={GREEN} letterSpacing="0.05em">COMMITTED</text>
          <text x="86" y="92" fontFamily={MONO} fontSize="8.5" fill={MUTED}>18,992,201</text>
        </g>
        {/* chunk 3: hit the cap -> failed, then halves (range-split) */}
        <g id="chunk-3" data-motion="range-split">
          <rect x="160" y="64" width="118" height="34" rx="2" fill={PAPER0} stroke={RED} strokeWidth="1" />
          {/* x glyph (eject-family fail glyph) */}
          <g stroke={RED} strokeWidth="1.3">
            <line x1="169" y1="70" x2="177" y2="78" />
            <line x1="177" y1="70" x2="169" y2="78" />
          </g>
          <text x="183" y="78" fontFamily={MONO} fontSize="8.5" fill={RED}>more than 10000 results</text>
          {/* the hard 1px split rule dropping through the chunk (reads statically) */}
          <line x1="219" y1="64" x2="219" y2="98" stroke={RED} strokeWidth="1" strokeDasharray="2 2" />
          <text x="166" y="92" fontFamily={MONO} fontSize="8" fill={MUTED}>halve &rarr;</text>
        </g>
        {/* the two retried half-chunks below, showing the halve resolved */}
        <g id="chunk-3a">
          <rect x="160" y="108" width="58" height="26" rx="2" fill={PAPER1} stroke={INK} strokeWidth="1" />
          <circle cx="170" cy="121" r="2.6" fill={GREEN} />
          <text x="177" y="124" fontFamily={MONO} fontSize="8" fill={MUTED}>1k blk</text>
        </g>
        <g id="chunk-3b">
          <rect x="220" y="108" width="58" height="26" rx="2" fill={PAPER1} stroke={INK} strokeWidth="1" />
          <circle cx="230" cy="121" r="2.6" fill={GREEN} />
          <text x="237" y="124" fontFamily={MONO} fontSize="8" fill={MUTED}>1k blk</text>
        </g>
        {/* connector from the failed chunk to its halves */}
        <path d="M219,98 L219,108" stroke={RULE} strokeWidth="1" fill="none" />
      </g>

      {/* CHECKPOINT marker docked at the last committed block (A.5) */}
      <g id="checkpoint-marker" data-motion="checkpoint-stamp">
        <line x1="80" y1="44" x2="80" y2="64" stroke={INK} strokeWidth="1.5" strokeLinecap="butt" />
        <path d="M80,44 L108,44 L102,51 L108,58 L80,58 Z" fill={PAPER1} stroke={INK} strokeWidth="1" strokeLinejoin="miter" />
        <text x="84" y="54" fontFamily={LABEL} fontSize="7.5" fontWeight="600" fill={INK} letterSpacing="0.04em">CKPT</text>
      </g>
      <text x="116" y="54" fontFamily={MONO} fontSize="9" fill={INK}>
        CHECKPOINT 18,994,201
      </text>

      {/* crash + resume note */}
      <g fontFamily={MONO} fontSize="9">
        <text x="0" y="160" fill={MUTED}>
          crash at 18,995,840 &rarr; resume from checkpoint, not genesis
        </text>
        <text x="0" y="176" fill={MUTED}>
          eth_getLogs <tspan fill={INK}>75+ CU/call</tspan>
        </text>
      </g>
    </svg>
  );
}

// ---------------------------------------------------------------------------
// 4. Caching
//    A cache hit/miss schematic on the request path (A): a request enters a
//    cache enclosure; a HIT short-circuits back; a MISS continues to the
//    provider. Anchored by the real CU contrast. No operational signal palette
//    (hit/miss are not statuses): hit/miss marked by glyph + mono CU.
// ---------------------------------------------------------------------------
export function CacheSchematic({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 300 200"
      className={className}
      role="img"
      aria-labelledby="cap-cache-title cap-cache-desc"
      style={{ width: "100%", height: "auto" }}
    >
      <title id="cap-cache-title">Response caching schematic</title>
      <desc id="cap-cache-desc">
        A request enters the failband cache. A cache hit short-circuits back at
        zero compute units; a cache miss continues to the provider at 75-plus
        compute units for eth_getLogs against 5 for eth_chainId. Caching
        idempotent reads cuts repeated compute-unit spend.
      </desc>
      <defs>
        <ArrowMarker id="arrow-cache" />
      </defs>

      <text x="0" y="12" fill={MUTED} style={FIG_LABEL_STYLE}>
        Hit short-circuits, miss continues
      </text>

      {/* request entry */}
      <text x="0" y="74" fontFamily={MONO} fontSize="10" fill={INK}>
        request
      </text>
      <line x1="56" y1="70" x2="92" y2="70" stroke={INK} strokeWidth="1.5" strokeLinecap="butt" markerEnd="url(#arrow-cache)" />

      {/* the cache enclosure */}
      <g id="cache-block">
        <rect x="92" y="50" width="92" height="40" rx="4" fill={PAPER1} stroke={INK} strokeWidth="1.5" />
        <text x="138" y="68" textAnchor="middle" fontFamily={LABEL} fontSize="10" fontWeight="600" letterSpacing="0.08em" fill={INK}>CACHE</text>
        <text x="138" y="81" textAnchor="middle" fontFamily={MONO} fontSize="8.5" fill={MUTED}>idempotent reads</text>
      </g>

      {/* HIT path: short-circuits back up-and-around to the response */}
      <path
        d="M138,50 C138,26 70,26 70,50"
        fill="none"
        stroke={INK}
        strokeWidth="1.5"
        strokeLinecap="butt"
        markerEnd="url(#arrow-cache)"
      />
      <g aria-hidden="true">
        {/* hit glyph: a filled return chevron tick */}
        <text x="86" y="22" fontFamily={LABEL} fontSize="9" fontWeight="600" letterSpacing="0.06em" fill={INK}>HIT</text>
        <text x="112" y="22" fontFamily={MONO} fontSize="9" fill={INK}>0 CU</text>
      </g>

      {/* MISS path: continues down to the provider */}
      <path
        d="M138,90 L138,128"
        fill="none"
        stroke={INK}
        strokeWidth="1.5"
        strokeLinecap="butt"
        markerEnd="url(#arrow-cache)"
      />
      <text x="146" y="112" fontFamily={LABEL} fontSize="9" fontWeight="600" letterSpacing="0.06em" fill={MUTED}>MISS</text>

      {/* provider node at the bottom of the miss path */}
      <g id="node-cache-provider">
        <rect x="80" y="128" width="116" height="42" rx="2" fill={PAPER1} stroke={INK} strokeWidth="1" />
        <text x="90" y="147" fontFamily={MONO} fontSize="11" fill={INK}>provider</text>
        <text x="90" y="162" fontFamily={MONO} fontSize="8.5" fill={MUTED}>eth_getLogs 75+ CU</text>
      </g>

      {/* CU contrast caption */}
      <text x="0" y="192" fontFamily={MONO} fontSize="9" fill={MUTED}>
        <tspan fill={INK}>eth_getLogs 75+</tspan> vs eth_chainId 5 CU
      </text>
    </svg>
  );
}

// ---------------------------------------------------------------------------
// The brand failover-band glyph (small inline mark) used in running text /
// the header eyebrow: a router block with two branching edges, the equipment
// nameplate idiom. Ink line work, the branch in ochre.
// ---------------------------------------------------------------------------
// The GitHub mark (lucide dropped brand glyphs). A small inline octocat-style
// mark for the "View on GitHub" affordances. currentColor so it inherits.
export function GitHubMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      className={className}
      aria-hidden="true"
      fill="currentColor"
      style={{ width: "1em", height: "1em" }}
    >
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
    </svg>
  );
}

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
        stroke="var(--color-brick)"
        strokeWidth="1.5"
        strokeLinecap="butt"
      />
      <circle cx="20" cy="8" r="2" fill="none" stroke={INK} strokeWidth="1.3" />
      <circle cx="22" cy="14" r="2" fill="none" stroke={INK} strokeWidth="1.3" />
      <circle cx="20" cy="20" r="2" fill="none" stroke={INK} strokeWidth="1.3" />
    </svg>
  );
}
