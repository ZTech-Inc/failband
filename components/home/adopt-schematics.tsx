// components/home/adopt-schematics.tsx
//
// The three differentiating mini-schematics for section 03 (the adoption paths),
// hand-built inline SVG per imagery-plan slots `home.adopt.oss`,
// `home.adopt.gateway`, `home.adopt.hardening`. One engineer draws all three:
// 1.5px ink primary stroke, 1px rule secondary, mitered joins / butt caps,
// stamped 2px provider rectangles, mono labels, NO signal color (no live status
// in these structural figures). Each has a distinct shape and weight so the
// three blocks read as a differentiated set, never three identical icons.
//
// Pure presentational SVG (no client state). Colors come from the design tokens
// so they stay on the warm-paper system.

import * as React from "react";

const INK = "var(--color-ink)";
const RULE = "var(--color-rule)";
const PAPER1 = "var(--color-paper-1)";
const MUTED = "var(--color-muted)";
const BRICK = "var(--color-brick)";

const MONO = "var(--font-mono), ui-monospace, 'SF Mono', Menlo, monospace";
const LABEL = "var(--font-archivo), system-ui, sans-serif";

// ---------------------------------------------------------------------------
// 1. OSS library: a provider set bracketed into one resilient client.
//    Three faint provider stubs gathered by a bracket into a single stamped
//    `failband` client block. "Wrap any set of providers behind one client."
// ---------------------------------------------------------------------------
export function OssSchematic({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 184 140"
      className={className}
      role="img"
      aria-labelledby="adopt-oss-title adopt-oss-desc"
      style={{ width: "100%", height: "auto" }}
    >
      <title id="adopt-oss-title">Open-source library schematic</title>
      <desc id="adopt-oss-desc">
        Three RPC providers gathered by a bracket into a single resilient
        failband client. The library wraps any set of providers behind one call.
      </desc>

      {/* three provider stubs on the left */}
      <g fontFamily={MONO} fontSize="9" fill={MUTED}>
        {[
          { y: 26, name: "alchemy" },
          { y: 66, name: "drpc" },
          { y: 106, name: "grove" },
        ].map((p) => (
          <g key={p.name}>
            <rect
              x="6"
              y={p.y - 11}
              width="62"
              height="22"
              rx="2"
              fill={PAPER1}
              stroke={RULE}
              strokeWidth="1"
            />
            <text x="14" y={p.y + 3}>
              {p.name}
            </text>
            {/* connector to the bracket */}
            <line x1="68" y1={p.y} x2="92" y2={p.y} stroke={RULE} strokeWidth="1" />
          </g>
        ))}
      </g>

      {/* the gathering bracket */}
      <path
        d="M92,18 L100,18 L100,66 L92,66 M100,66 L100,114 L92,114"
        fill="none"
        stroke={INK}
        strokeWidth="1.5"
        strokeLinejoin="miter"
        strokeLinecap="butt"
      />
      <line x1="100" y1="66" x2="118" y2="66" stroke={INK} strokeWidth="1.5" strokeLinecap="butt" />

      {/* the single resilient client */}
      <g>
        <rect
          x="118"
          y="48"
          width="60"
          height="36"
          rx="4"
          fill={PAPER1}
          stroke={INK}
          strokeWidth="1.5"
        />
        <text
          x="148"
          y="64"
          textAnchor="middle"
          fontFamily={MONO}
          fontSize="10"
          fill={BRICK}
          fontWeight="500"
        >
          failband
        </text>
        <text
          x="148"
          y="76"
          textAnchor="middle"
          fontFamily={LABEL}
          fontSize="7"
          fontWeight="600"
          letterSpacing="0.08em"
          fill={MUTED}
        >
          ONE CLIENT
        </text>
      </g>
    </svg>
  );
}

// ---------------------------------------------------------------------------
// 2. Hosted Gateway: one client arrow into a single GATEWAY enclosure that
//    CONTAINS the band (drawn small inside). "One URL, the whole band managed."
//    Heavier stamped enclosure, distinct from the OSS bracket.
// ---------------------------------------------------------------------------
export function GatewaySchematic({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 184 140"
      className={className}
      role="img"
      aria-labelledby="adopt-gw-title adopt-gw-desc"
      style={{ width: "100%", height: "auto" }}
    >
      <title id="adopt-gw-title">Hosted Gateway schematic</title>
      <desc id="adopt-gw-desc">
        A client points at one gateway URL. The gateway enclosure contains the
        whole failover band, managed: health checks, key rotation, caching.
      </desc>

      {/* the client */}
      <g>
        <rect x="6" y="56" width="40" height="28" rx="2" fill={PAPER1} stroke={INK} strokeWidth="1" />
        <text x="26" y="73" textAnchor="middle" fontFamily={MONO} fontSize="9" fill={INK}>
          client
        </text>
      </g>
      {/* one URL arrow into the gateway */}
      <line x1="46" y1="70" x2="68" y2="70" stroke={INK} strokeWidth="1.5" strokeLinecap="butt" />
      <path d="M68,66 L74,70 L68,74 Z" fill={INK} />
      <text x="48" y="60" fontFamily={MONO} fontSize="7.5" fill={MUTED}>
        one URL
      </text>

      {/* the GATEWAY enclosure: heavier, contains the band */}
      <rect x="76" y="14" width="102" height="112" rx="4" fill="none" stroke={INK} strokeWidth="1.5" />
      <text
        x="127"
        y="28"
        textAnchor="middle"
        fontFamily={LABEL}
        fontSize="9"
        fontWeight="600"
        letterSpacing="0.1em"
        fill={INK}
      >
        GATEWAY
      </text>

      {/* the band drawn small inside the enclosure: a router + three nodes */}
      <g>
        {/* small router */}
        <rect x="86" y="58" width="26" height="26" rx="2" fill={PAPER1} stroke={INK} strokeWidth="1" />
        <text x="99" y="74" textAnchor="middle" fontFamily={LABEL} fontSize="6.5" fontWeight="600" letterSpacing="0.06em" fill={MUTED}>
          RTR
        </text>
        {/* three nodes */}
        {[
          { y: 42 },
          { y: 71 },
          { y: 100 },
        ].map((node, i) => (
          <g key={i}>
            <rect x="138" y={node.y - 9} width="32" height="18" rx="2" fill={PAPER1} stroke={RULE} strokeWidth="1" />
            <line x1="112" y1="71" x2="138" y2={node.y} stroke={i === 1 ? INK : RULE} strokeWidth={i === 1 ? 1.5 : 1} />
          </g>
        ))}
      </g>
      <text x="127" y="119" textAnchor="middle" fontFamily={MONO} fontSize="7" fill={MUTED}>
        band, managed
      </text>
    </svg>
  );
}

// ---------------------------------------------------------------------------
// 3. Hardening service: a failover band being FITTED into an existing backend
//    (a wrench / fit motif). "A tested failover band in your backend, not a box
//    that boots." Distinct from the other two: the band edges connecting into
//    an existing client box, with a stamped fit/wrench glyph.
// ---------------------------------------------------------------------------
export function HardeningSchematic({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 184 140"
      className={className}
      role="img"
      aria-labelledby="adopt-hard-title adopt-hard-desc"
      style={{ width: "100%", height: "auto" }}
    >
      <title id="adopt-hard-title">Hardening service schematic</title>
      <desc id="adopt-hard-desc">
        A failover band being fitted into an existing backend. The band edges
        connect into your existing client; the deliverable is a tested band, not
        a box that boots.
      </desc>

      {/* the existing backend: a dashed-outline box (yours, already running) */}
      <rect
        x="6"
        y="20"
        width="100"
        height="100"
        rx="4"
        fill="none"
        stroke={RULE}
        strokeWidth="1"
        strokeDasharray="4 3"
      />
      <text
        x="14"
        y="34"
        fontFamily={LABEL}
        fontSize="7.5"
        fontWeight="600"
        letterSpacing="0.08em"
        fill={MUTED}
      >
        YOUR BACKEND
      </text>

      {/* existing client inside the backend */}
      <g>
        <rect x="18" y="58" width="48" height="30" rx="2" fill={PAPER1} stroke={INK} strokeWidth="1" />
        <text x="42" y="76" textAnchor="middle" fontFamily={MONO} fontSize="9" fill={INK}>
          client
        </text>
      </g>

      {/* the band being fitted in: a router block bolted onto the client. The
          bolt/fit marker (an ochre plus, the "fitted in" moment) sits exactly
          on the join, the semantically correct spot. */}
      <line x1="66" y1="73" x2="92" y2="73" stroke={INK} strokeWidth="1.5" strokeLinecap="butt" />
      <g stroke={BRICK} strokeWidth="1.5" strokeLinecap="butt">
        <line x1="79" y1="68" x2="79" y2="78" />
        <line x1="74" y1="73" x2="84" y2="73" />
      </g>
      <g>
        <rect x="92" y="56" width="34" height="34" rx="4" fill={PAPER1} stroke={INK} strokeWidth="1.5" />
        <text x="109" y="70" textAnchor="middle" fontFamily={LABEL} fontSize="6.5" fontWeight="600" letterSpacing="0.06em" fill={INK}>
          BAND
        </text>
        <text x="109" y="81" textAnchor="middle" fontFamily={MONO} fontSize="6.5" fill={MUTED}>
          fitted
        </text>
      </g>

      {/* two band edges out to providers (right) */}
      <g>
        {[
          { y: 46 },
          { y: 100 },
        ].map((e, i) => (
          <g key={i}>
            <line x1="126" y1="73" x2="150" y2={e.y} stroke={RULE} strokeWidth="1" />
            <rect x="150" y={e.y - 8} width="28" height="16" rx="2" fill={PAPER1} stroke={RULE} strokeWidth="1" />
          </g>
        ))}
      </g>
    </svg>
  );
}
