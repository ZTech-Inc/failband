"use client";

import * as React from "react";
import { Reveal, RevealGroup } from "@/components/ui/reveal";
import { cn } from "@/lib/utils";

// ValueProps: "what it removes from your plate" (briefs/gateway.md section 5.2 + 8).
// Differentiated, asymmetric explanatory blocks, each a single operational burden
// the Gateway lifts, NOT a row of identical icon-heading-blurb cards (DESIGN.md
// section 5; the identical-card-grid reflex is banned on marketing surfaces). Each
// block carries a small inline schematic drawn in the ink-on-paper line idiom
// (1.5px strokes, right-angled routing, stamped rectangles), distinct per block so
// the eye reads four mechanisms, not four icons.
//
// Copy is short and scannable; no long prose stuffed into a block (the longer
// routing rationale lives in the page's ruled prose note, not here). Each block is
// actionable-feeling via .block-rule-shift (a ruled-boundary tighten, never a float).

// Schematic line defaults: machined, ink, right-angled, butt caps, miter joins.
const STROKE = {
  fill: "none",
  stroke: "var(--color-ink)",
  strokeWidth: 1.5,
  strokeLinecap: "butt" as const,
  strokeLinejoin: "miter" as const,
  vectorEffect: "non-scaling-stroke" as const,
};

// --- Block 1: no keys to rotate (a key-ring rotating into one provider node) ---
function KeyRotationGlyph() {
  return (
    <svg viewBox="0 0 96 64" role="img" aria-label="A ring of keys rotating into one provider node" className="h-16 w-auto">
      {/* provider node (stamped rectangle) */}
      <rect x="60" y="22" width="30" height="20" rx="2" {...STROKE} />
      {/* three stacked keys feeding in (key = small circle + stem) */}
      {[14, 30, 46].map((cy, i) => (
        <g key={cy} opacity={i === 1 ? 1 : 0.55}>
          <circle cx="14" cy={cy} r="5" {...STROKE} />
          <path d={`M19 ${cy} H40`} {...STROKE} />
          <path d={`M34 ${cy - 3} V${cy + 3}`} {...STROKE} />
        </g>
      ))}
      {/* the merge into the node */}
      <path d="M40 30 H60" {...STROKE} />
      {/* rotation arc cue */}
      <path d="M8 52 A12 12 0 0 0 26 54" {...STROKE} opacity={0.5} />
    </svg>
  );
}

// --- Block 2: no chunker to maintain (a range bar splitting + a checkpoint) ---
function ChunkerGlyph() {
  return (
    <svg viewBox="0 0 96 64" role="img" aria-label="A block range splitting into chunks with a checkpoint flag" className="h-16 w-auto">
      {/* range track */}
      <rect x="6" y="24" width="84" height="16" rx="2" {...STROKE} />
      {/* split rules dropping through the track (the halve-on-cap) */}
      <path d="M34 24 V40 M62 24 V40" {...STROKE} />
      {/* a narrower retried sub-chunk */}
      <path d="M48 24 V40" {...STROKE} opacity={0.55} />
      {/* checkpoint flag at the last committed chunk */}
      <path d="M34 24 V10 H46 L42 14 H34" {...STROKE} />
    </svg>
  );
}

// --- Block 3: no node to run (a rack box with a power/health tick, not babysat) ---
function NodeGlyph() {
  return (
    <svg viewBox="0 0 96 64" role="img" aria-label="A managed node rack with a health tick" className="h-16 w-auto">
      {/* rack enclosure */}
      <rect x="20" y="10" width="56" height="44" rx="2" {...STROKE} />
      {/* rack unit divider lines */}
      <path d="M20 26 H76 M20 40 H76" {...STROKE} opacity={0.5} />
      {/* unit indicator lights */}
      <circle cx="30" cy="18" r="2" {...STROKE} />
      <circle cx="30" cy="33" r="2" {...STROKE} />
      <circle cx="30" cy="47" r="2" {...STROKE} />
      {/* a health tick over the box: it is handled for you */}
      <path d="M58 44 L64 50 L74 36" {...STROKE} />
    </svg>
  );
}

// --- Block 4 (umbrella): one URL, the band behind one router ---
function OneUrlGlyph() {
  return (
    <svg viewBox="0 0 96 64" role="img" aria-label="One client arrow into a router feeding a band of providers" className="h-16 w-auto">
      {/* the single client entry (one URL) */}
      <path d="M2 32 H22" {...STROKE} />
      <path d="M16 27 L22 32 L16 37" {...STROKE} />
      {/* router block (heaviest element) */}
      <rect x="22" y="22" width="22" height="20" rx="2" {...STROKE} />
      {/* the band: three provider nodes fanning out */}
      {[
        { y: 8, active: true },
        { y: 27, active: false },
        { y: 46, active: false },
      ].map((n) => (
        <g key={n.y} opacity={n.active ? 1 : 0.55}>
          <path d={`M44 32 H64 V${n.y + 6}`} {...STROKE} />
          <rect x="64" y={n.y} width="26" height="12" rx="2" {...STROKE} />
        </g>
      ))}
    </svg>
  );
}

interface PropItem {
  id: string;
  glyph: React.ReactNode;
  title: string;
  body: React.ReactNode;
}

const ITEMS: PropItem[] = [
  {
    id: "keys",
    glyph: <KeyRotationGlyph />,
    title: "No keys to rotate",
    body: (
      <>
        Key rotation across every provider&apos;s keys runs server-side. One key
        hitting its rate limit is never your whole ceiling, and you never touch the
        rotation logic.
      </>
    ),
  },
  {
    id: "chunker",
    glyph: <ChunkerGlyph />,
    title: "No chunker to maintain",
    body: (
      <>
        Adaptive <code className="font-mono text-[0.9em]">getLogs</code> chunking and
        resumable checkpointed backfills run inside the Gateway. The{" "}
        <code className="font-mono text-[0.9em]">more than 10000 results</code> wall
        and the 2,000-block-range caps are handled, and a crashed backfill resumes
        from its checkpoint, not from genesis.
      </>
    ),
  },
  {
    id: "node",
    glyph: <NodeGlyph />,
    title: "No node to run",
    body: (
      <>
        No Hetzner or Contabo box to provision and babysit, no health-check loop to
        write, no circuit breaker to tune. The band is operated for you.
      </>
    ),
  },
  {
    id: "one-url",
    glyph: <OneUrlGlyph />,
    title: "One URL, the band managed for you",
    body: (
      <>
        Failover across a band of providers, ranked by highest block height, then
        lowest latency, then lowest cost, with a provider ejected on{" "}
        <code className="font-mono text-[0.9em]">429</code>, timeout, or falling
        behind, and probed back in. All behind one endpoint.
      </>
    ),
  },
];

function PropBlock({
  item,
  wide,
}: {
  item: PropItem;
  wide?: boolean;
}) {
  return (
    <Reveal
      variant
      className={cn(
        // .block-rule-shift: ruled-boundary tighten on hover, never a float
        "block-rule-shift flex flex-col gap-4 rounded-[4px] p-[clamp(1.25rem,2.5vw,1.75rem)]",
        wide && "sm:col-span-2 sm:flex-row sm:items-start sm:gap-6",
      )}
    >
      <div
        className={cn(
          "text-[var(--color-ink)]",
          wide && "sm:shrink-0",
        )}
        aria-hidden="false"
      >
        {item.glyph}
      </div>
      <div className="flex flex-col gap-2">
        <h3 className="font-archivo text-[var(--text-title)] font-semibold leading-tight text-[var(--color-ink-strong)]">
          {item.title}
        </h3>
        <p
          className={cn(
            "font-archivo text-[var(--text-body-ui)] leading-relaxed text-[var(--color-ink)]",
            wide ? "max-w-[64ch]" : "max-w-[42ch]",
          )}
        >
          {item.body}
        </p>
      </div>
    </Reveal>
  );
}

export function ValueProps() {
  const [keys, chunker, node, oneUrl] = ITEMS;
  return (
    // Asymmetric layout: two compact burden blocks side by side, then two wide
    // blocks (the node mechanism and the umbrella) each spanning the full width.
    // Deliberately NOT a uniform 2x2 of identical cards; the eye reads a hierarchy.
    // Staggered section-rise: each PropBlock rises in sequence as the grid enters
    // the viewport (motion-plan 3 + gateway brief 5a). once=true, threshold 8%.
    <RevealGroup className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <PropBlock item={keys} />
      <PropBlock item={chunker} />
      <PropBlock item={node} wide />
      <PropBlock item={oneUrl} wide />
    </RevealGroup>
  );
}
