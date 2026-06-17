// components/schematics/failover-band.tsx
//
// THE signature schematic: the failover-band topology, drawn as clean
// ink-on-paper (light) or lit-on-charcoal (dark) wiring-diagram line work.
// This is a SHARED, REUSABLE component: the Playground drives it live (dark
// instrument), and Home reuses it as a light hero tease. It lays down the
// EXACT named SVG ids and data-motion wrappers the motion plan fixes
// (.portfolio-factory/motion-plan.md section 1, imagery-plan A.6) so Phase 4.5
// attaches the failover-reveal / relay-switch motion without a rewrite.
//
// Named ids (stable, programmatic from provider node-suffix):
//   #node-<nodeId>          a provider node (stamped rectangle)
//   #pill-<nodeId>          that node's status pill group (glyph + label)
//   #router-core            the central router block
//   #edge-router-<nodeId>   the faint candidate edge from router to each node
//   #edge-router-active     the single solid live edge (re-routes on failover)
//   #healthcheck-loop       the dashed probe / health-check return path
// data-motion wrappers:
//   failover-reveal (whole figure), relay-switch (active edge + router),
//   needle-settle (per-node readouts)
//
// All animatable geometry functions on transform / opacity / stroke-dashoffset
// so prefers-reduced-motion can hard-cut to the same end state.

import { cn } from "@/lib/utils";
import { SignalGlyph, type PillState } from "@/components/playground/signal-pill";

export interface BandNode {
  nodeId: string; // selfhosted, alchemy, drpc, ...
  name: string; // mono display name
  status: PillState;
  blockHeight: number;
  p50Ms: number;
}

export interface FailoverBandProps {
  nodes: BandNode[];
  /** nodeId currently served by the active edge. */
  activeNodeId: string | null;
  /** "dark" renders the operator palette; "light" renders ink-on-paper. */
  variant?: "light" | "dark";
  /** nodeId whose health-check loop is active (a probing provider). */
  probingNodeId?: string | null;
  className?: string;
  /** accessible caption/label for the figure. */
  ariaLabel?: string;
}

// Layout geometry. The SVG uses a fixed viewBox and scales responsively; nodes
// are stacked vertically on the left, the router sits on the right, edges run
// router -> node. This stacked-list topology stays legible at every width
// (the brief's narrow-width rule: simplify routing, never clip).
const NODE_W = 184;
const NODE_H = 56;
const NODE_GAP = 16;
const ROUTER_W = 92;
const ROUTER_H = 132;
const PAD_X = 14;
const PAD_Y = 20;
const COL_GAP = 76; // horizontal gap between node column and router

function formatBlock(n: number): string {
  return n.toLocaleString("en-US");
}

export function FailoverBand({
  nodes,
  activeNodeId,
  variant = "dark",
  probingNodeId = null,
  className,
  ariaLabel,
}: FailoverBandProps) {
  const dark = variant === "dark";

  // Palette (resolved to concrete hex so the SVG reads identically on any host;
  // these match the design tokens exactly, light vs dark operator variants).
  const ink = dark ? "#E7E2D6" : "#1B2A33";
  const faint = dark ? "#2B3740" : "#D9D2C4";
  const panelFill = dark ? "#1C262D" : "#ECE7DC";
  const muted = dark ? "#9AA4A2" : "#6E6657";
  const signal: Record<PillState, string> = dark
    ? { healthy: "#46C07E", degraded: "#E0A33A", ejected: "#E8634F", probing: "#6FB0BB" }
    : { healthy: "#2F7D55", degraded: "#B5740C", ejected: "#B23A2E", probing: "#3C6E78" };

  const n = nodes.length;
  const colHeight = n * NODE_H + (n - 1) * NODE_GAP;
  const height = colHeight + PAD_Y * 2;
  const width = PAD_X + NODE_W + COL_GAP + ROUTER_W + PAD_X;

  // Router vertical center.
  const routerX = PAD_X + NODE_W + COL_GAP;
  const routerY = (height - ROUTER_H) / 2;
  const routerCx = routerX + ROUTER_W / 2;
  const routerCy = routerY + ROUTER_H / 2;
  const routerLeftX = routerX; // edges connect to the router's left face

  // Per-node geometry.
  const nodeGeom = nodes.map((node, i) => {
    const y = PAD_Y + i * (NODE_H + NODE_GAP);
    return {
      ...node,
      x: PAD_X,
      y,
      cy: y + NODE_H / 2,
      rightX: PAD_X + NODE_W, // edges leave the node's right face
    };
  });

  const activeGeom = nodeGeom.find((g) => g.nodeId === activeNodeId) ?? null;
  const probingGeom = nodeGeom.find((g) => g.nodeId === probingNodeId) ?? null;

  // An edge path from a node's right face to the router's left face, routed
  // right-angled (no organic curves): out from the node, vertical to router
  // centre line, into the router.
  function edgePath(nodeRightX: number, nodeCy: number): string {
    const midX = nodeRightX + COL_GAP / 2;
    return `M ${nodeRightX} ${nodeCy} L ${midX} ${nodeCy} L ${midX} ${routerCy} L ${routerLeftX} ${routerCy}`;
  }

  return (
    <div
      data-motion="failover-reveal"
      className={cn("w-full", className)}
      role="img"
      aria-label={
        ariaLabel ??
        `Failover band schematic. ${n} providers wired to a central router; ${
          activeGeom ? `${activeGeom.name} is serving the active route` : "no provider is serving"
        }.`
      }
    >
      <svg
        viewBox={`0 0 ${width} ${height}`}
        width="100%"
        preserveAspectRatio="xMidYMid meet"
        className="block"
        style={{ maxHeight: height }}
        aria-hidden="true"
        focusable="false"
      >
        {/* Faint figure gridline baseline (sits the diagram on the engineering pad) */}
        <line
          x1={routerCx}
          y1={PAD_Y - 8}
          x2={routerCx}
          y2={height - PAD_Y + 8}
          stroke={faint}
          strokeWidth={1}
          opacity={dark ? 0.5 : 0.7}
        />

        {/* Candidate edges (faint): every node wired to the router but not serving */}
        {nodeGeom.map((g) => {
          const isActive = g.nodeId === activeNodeId;
          const isEjected = g.status === "ejected";
          if (isActive) return null;
          return (
            <path
              key={`edge-${g.nodeId}`}
              id={`edge-router-${g.nodeId}`}
              d={edgePath(g.rightX, g.cy)}
              fill="none"
              stroke={faint}
              strokeWidth={1}
              strokeLinejoin="miter"
              strokeLinecap="butt"
              // An ejected provider's edge is struck (dashed + dimmed) so "ejected"
              // reads structurally, not only by the pill.
              strokeDasharray={isEjected ? "2 4" : undefined}
              opacity={isEjected ? 0.5 : 1}
            />
          );
        })}

        {/* The dashed health-check loop: only drawn to a probing node (semantic dash) */}
        {probingGeom && (
          <path
            id="healthcheck-loop"
            d={edgePath(probingGeom.rightX, probingGeom.cy)}
            fill="none"
            stroke={signal.probing}
            strokeWidth={1.25}
            strokeDasharray="4 3"
            strokeLinejoin="miter"
            strokeLinecap="butt"
          />
        )}

        {/* The relay-switch group: the single solid live edge + router settle */}
        <g data-motion="relay-switch">
          {activeGeom && (
            <>
              <path
                id="edge-router-active"
                d={edgePath(activeGeom.rightX, activeGeom.cy)}
                fill="none"
                stroke={ink}
                strokeWidth={1.5}
                strokeLinejoin="miter"
                strokeLinecap="butt"
              />
              {/* Stamped arrowhead into the router (filled triangle, not a chevron) */}
              <path
                d={`M ${routerLeftX - 7} ${routerCy - 4} L ${routerLeftX} ${routerCy} L ${routerLeftX - 7} ${routerCy + 4} Z`}
                fill={ink}
              />
            </>
          )}

          {/* The router block: the heaviest element (everything funnels through it) */}
          <g id="router-core">
            <rect
              x={routerX}
              y={routerY}
              width={ROUTER_W}
              height={ROUTER_H}
              rx={4}
              fill={panelFill}
              stroke={ink}
              strokeWidth={1.5}
            />
            <text
              x={routerCx}
              y={routerCy - 6}
              textAnchor="middle"
              fontFamily="var(--font-archivo), system-ui, sans-serif"
              fontSize={11}
              fontWeight={600}
              letterSpacing="0.1em"
              fill={ink}
            >
              ROUTER
            </text>
            <text
              x={routerCx}
              y={routerCy + 12}
              textAnchor="middle"
              fontFamily="var(--font-mono), monospace"
              fontSize={9.5}
              fill={muted}
              className="fb-text-sm"
            >
              chainId 5
            </text>
            {/* The divider + tertiary ranking formula. The formula is the
                lowest-value label and the most cramped at narrow widths, so the
                separating rule and the line are dropped together below 30rem
                (the chainId line above already states the router's identity). */}
            <line
              x1={routerX + 12}
              y1={routerCy + 22}
              x2={routerX + ROUTER_W - 12}
              y2={routerCy + 22}
              stroke={faint}
              strokeWidth={1}
              className="fb-narrow-hide"
            />
            <text
              x={routerCx}
              y={routerCy + 36}
              textAnchor="middle"
              fontFamily="var(--font-archivo), system-ui, sans-serif"
              fontSize={8}
              fontWeight={600}
              letterSpacing="0.08em"
              fill={muted}
              className="fb-narrow-hide"
            >
              BLOCK &gt; LAT &gt; COST
            </text>
          </g>
        </g>

        {/* Provider nodes (stamped rectangles), each with a docked status pill */}
        {nodeGeom.map((g) => {
          const isActive = g.nodeId === activeNodeId;
          const isEjected = g.status === "ejected";
          return (
            <g key={`node-${g.nodeId}`} id={`node-${g.nodeId}`} data-motion="needle-settle">
              <rect
                x={g.x}
                y={g.y}
                width={NODE_W}
                height={NODE_H}
                rx={2}
                fill={panelFill}
                stroke={isActive ? ink : faint}
                strokeWidth={isActive ? 1.5 : 1}
                opacity={isEjected ? 0.78 : 1}
              />
              {/* Provider name (mono, lowercased canon-style) */}
              <text
                x={g.x + 12}
                y={g.y + 21}
                fontFamily="var(--font-mono), monospace"
                fontSize={12}
                fontWeight={500}
                fill={ink}
                opacity={isEjected ? 0.7 : 1}
              >
                {g.nodeId}
              </text>
              {/* Live datum line: block height + p50 (mono) */}
              <text
                x={g.x + 12}
                y={g.y + 40}
                fontFamily="var(--font-mono), monospace"
                fontSize={9.5}
                fill={muted}
                className="fb-text-sm"
              >
                {isEjected ? `blk ${formatBlock(g.blockHeight)} (frozen)` : `blk ${formatBlock(g.blockHeight)}  ${g.p50Ms}ms`}
              </text>

              {/* Status pill docked top-right of the node (glyph + label, never color alone) */}
              <PillGroup
                id={`pill-${g.nodeId}`}
                state={g.status}
                color={signal[g.status]}
                groundFill={dark ? "#141B21" : "#F4F1EA"}
                x={g.x + NODE_W - 8}
                y={g.y + 9}
                anchorRight
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

// A status pill rendered INSIDE the SVG (so it stays a motion target and aligns
// to the node geometry). Glyph + stamped caps label + signal color: never color
// alone. Right-anchored so it tucks into the node's top-right corner.
function PillGroup({
  id,
  state,
  color,
  groundFill,
  x,
  y,
  anchorRight,
}: {
  id: string;
  state: PillState;
  color: string;
  groundFill: string;
  x: number;
  y: number;
  anchorRight?: boolean;
}) {
  const label = state.toUpperCase();
  // Approximate label width for the stamped rectangle (mono-ish caps at 8px).
  const labelW = label.length * 5.6;
  const pillW = 10 + 8 + labelW + 8; // glyph + gap + label + padding
  const pillH = 16;
  const px = anchorRight ? x - pillW : x;
  return (
    <g id={id} data-state={state}>
      <rect x={px} y={y} width={pillW} height={pillH} rx={2} fill={groundFill} stroke={color} strokeWidth={1} />
      {/* glyph */}
      <g transform={`translate(${px + 5}, ${y + 3})`} style={{ color }}>
        <SignalGlyph state={state} size={10} />
      </g>
      <text
        x={px + 5 + 10 + 5}
        y={y + 11.5}
        fontFamily="var(--font-archivo), system-ui, sans-serif"
        fontSize={8}
        fontWeight={600}
        letterSpacing="0.06em"
        fill={color}
        className="fb-pill-label"
      >
        {label}
      </text>
    </g>
  );
}
