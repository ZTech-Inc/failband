// components/schematics/getlogs-walker.tsx
//
// The adaptive getLogs range-bar schematic: a horizontal track of stamped
// chunks that visibly HALVES on the 10,000-result cap, plus a stamped
// CHECKPOINT marker at the last committed block. SHARED and REUSABLE (the
// Playground drives it live on the dark instrument; the same grammar serves the
// library/docs light figures). Lays down the motion-plan named ids and wrappers
// (.portfolio-factory/motion-plan.md section 1, imagery-plan A.5):
//   #range-bar                  the chunk track (data-motion="range-split")
//   #chunk-<id>                 each chunk cell
//   #checkpoint-marker          the stamped checkpoint flag (data-motion="checkpoint-stamp")
//
// The split is a HARD 1px rule through a capped chunk, not animation-only, so it
// reads in a static screenshot (imagery-plan A.5). Right-angled, near-square,
// mono spans. Light/dark variants recolor, never redraw.

import { cn } from "@/lib/utils";
import type { Chunk } from "@/lib/playground/backfill-machine";

export interface GetLogsWalkerProps {
  from: number;
  to: number;
  chunks: Chunk[];
  checkpointBlock: number | null;
  variant?: "light" | "dark";
  /** true when the walk is in the crashed state (marker reads CRASHED context). */
  crashed?: boolean;
  className?: string;
  ariaLabel?: string;
}

function fmt(n: number): string {
  return n.toLocaleString("en-US");
}

const OUTCOME_COLOR = {
  light: {
    committed: "#2F7D55",
    empty: "#3C6E78",
    capped: "#B23A2E",
    dropped: "#6E6657",
    pending: "#6E6657",
  },
  dark: {
    committed: "#46C07E",
    empty: "#6FB0BB",
    capped: "#E8634F",
    dropped: "#9AA4A2",
    pending: "#9AA4A2",
  },
} as const;

/** A glyph per chunk outcome, grayscale-safe (check / ring / x / dash). */
function ChunkGlyph({ outcome, color }: { outcome: Chunk["outcome"]; color: string }) {
  switch (outcome) {
    case "committed":
      return <path d="M1 4 L3 6.5 L8 1.5" fill="none" stroke={color} strokeWidth="1.4" strokeLinecap="round" />;
    case "empty":
      return <circle cx="4.5" cy="4.5" r="3" fill="none" stroke={color} strokeWidth="1.3" />;
    case "capped":
      return <path d="M1.5 1.5 L7.5 7.5 M7.5 1.5 L1.5 7.5" stroke={color} strokeWidth="1.4" strokeLinecap="round" />;
    case "dropped":
      return <path d="M1 4.5 L8 4.5" stroke={color} strokeWidth="1.4" strokeLinecap="round" />;
    default:
      return <circle cx="4.5" cy="4.5" r="1.4" fill={color} />;
  }
}

export function GetLogsWalker({
  from,
  to,
  chunks,
  checkpointBlock,
  variant = "dark",
  crashed = false,
  className,
  ariaLabel,
}: GetLogsWalkerProps) {
  const dark = variant === "dark";
  const ink = dark ? "#E7E2D6" : "#1B2A33";
  const faint = dark ? "#2B3740" : "#D9D2C4";
  const panelFill = dark ? "#1C262D" : "#ECE7DC";
  const muted = dark ? "#9AA4A2" : "#6E6657";
  const ochre = "#C0532B";
  const colors = OUTCOME_COLOR[dark ? "dark" : "light"];

  // The range bar maps block span -> horizontal position. We render chunks in
  // block order; widths are proportional to span so a halved chunk is visibly
  // narrower. The track is a fixed-width viewBox that scales responsively;
  // at narrow widths the consumer wraps the readout (handled by the component
  // below the SVG), while the bar itself scrolls within its container.
  const totalSpan = Math.max(1, to - from + 1);

  // Build positioned cells. Chunks may overlap in block space after halving
  // (a capped chunk and its committed halves cover the same blocks), so we lay
  // them out sequentially left-to-right by COMMITTED progress, stacking capped
  // attempts as a thin "attempted" lane above the committed lane. To keep it
  // legible and honest we render two lanes:
  //   - lane 1 (top, thin): every attempt in issue order (including capped)
  //   - lane 2 (bottom): the committed coverage, proportional to span
  const TRACK_W = 880;
  const LANE_TOP_Y = 18;
  const LANE_TOP_H = 22;
  const LANE_BOT_Y = 58;
  const LANE_BOT_H = 30;
  const PAD = 8;
  const innerW = TRACK_W - PAD * 2;

  // Committed/empty/dropped chunks define the coverage lane.
  const coverage = chunks.filter((c) => c.outcome === "committed" || c.outcome === "empty" || c.outcome === "dropped");
  // Attempts lane: all chunks in issue order.
  const attempts = chunks;

  const height = 132;

  function xForBlock(block: number): number {
    return PAD + ((block - from) / totalSpan) * innerW;
  }

  const checkpointX = checkpointBlock !== null ? xForBlock(checkpointBlock + 1) : null;

  return (
    <div
      className={cn("w-full", className)}
      role="img"
      aria-label={
        ariaLabel ??
        `getLogs backfill range bar over blocks ${fmt(from)} to ${fmt(to)}. ${
          checkpointBlock !== null ? `Checkpoint committed at block ${fmt(checkpointBlock)}.` : "No checkpoint yet."
        }`
      }
    >
      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${TRACK_W} ${height}`}
          width="100%"
          preserveAspectRatio="xMidYMid meet"
          className="block"
          style={{ minWidth: 520 }}
          aria-hidden="true"
          focusable="false"
        >
          {/* Track baseline + range endpoints */}
          <line x1={PAD} y1={LANE_BOT_Y + LANE_BOT_H + 12} x2={TRACK_W - PAD} y2={LANE_BOT_Y + LANE_BOT_H + 12} stroke={faint} strokeWidth={1} />
          <text x={PAD} y={LANE_BOT_Y + LANE_BOT_H + 26} fontFamily="var(--font-mono), monospace" fontSize={9.5} fill={muted} className="gl-text-sm">
            {fmt(from)}
          </text>
          <text x={TRACK_W - PAD} y={LANE_BOT_Y + LANE_BOT_H + 26} textAnchor="end" fontFamily="var(--font-mono), monospace" fontSize={9.5} fill={muted} className="gl-text-sm">
            {fmt(to)}
          </text>

          {/* Lane labels */}
          <text x={PAD} y={LANE_TOP_Y - 5} fontFamily="var(--font-archivo), system-ui, sans-serif" fontSize={8} fontWeight={600} letterSpacing="0.08em" fill={muted} className="gl-text-label">
            ATTEMPTS
          </text>
          <text x={PAD} y={LANE_BOT_Y - 5} fontFamily="var(--font-archivo), system-ui, sans-serif" fontSize={8} fontWeight={600} letterSpacing="0.08em" fill={muted} className="gl-text-label">
            COMMITTED COVERAGE
          </text>

          {/* The range bar (data-motion="range-split"): the attempts lane */}
          <g id="range-bar" data-motion="range-split">
            {attempts.length === 0 && (
              <rect x={PAD} y={LANE_TOP_Y} width={innerW} height={LANE_TOP_H} rx={2} fill={panelFill} stroke={faint} strokeWidth={1} strokeDasharray="3 3" />
            )}
            {attempts.map((c) => {
              const x = xForBlock(c.from);
              const w = Math.max(8, xForBlock(c.to + 1) - x);
              const color = colors[c.outcome];
              return (
                <g key={`attempt-${c.id}`} id={`chunk-${c.id}`} data-outcome={c.outcome}>
                  <rect
                    x={x}
                    y={LANE_TOP_Y}
                    width={w}
                    height={LANE_TOP_H}
                    rx={2}
                    fill={panelFill}
                    stroke={color}
                    strokeWidth={c.outcome === "capped" ? 1.4 : 1}
                    opacity={c.outcome === "dropped" ? 0.6 : 1}
                  />
                  {/* The hard split rule for a capped chunk: a 1px line down the middle */}
                  {c.outcome === "capped" && (
                    <line x1={x + w / 2} y1={LANE_TOP_Y} x2={x + w / 2} y2={LANE_TOP_Y + LANE_TOP_H} stroke={color} strokeWidth={1} />
                  )}
                  {w > 26 && (
                    <g transform={`translate(${x + 5}, ${LANE_TOP_Y + 7})`}>
                      <ChunkGlyph outcome={c.outcome} color={color} />
                    </g>
                  )}
                </g>
              );
            })}
          </g>

          {/* Committed coverage lane: proportional cells with mono spans */}
          {coverage.length === 0 ? (
            <rect x={PAD} y={LANE_BOT_Y} width={innerW} height={LANE_BOT_H} rx={2} fill="none" stroke={faint} strokeWidth={1} strokeDasharray="3 3" />
          ) : (
            coverage.map((c) => {
              const x = xForBlock(c.from);
              const w = Math.max(10, xForBlock(c.to + 1) - x);
              const color = colors[c.outcome];
              return (
                <g key={`cov-${c.id}`} data-outcome={c.outcome}>
                  <rect x={x} y={LANE_BOT_Y} width={w} height={LANE_BOT_H} rx={2} fill={panelFill} stroke={color} strokeWidth={1} opacity={c.outcome === "dropped" ? 0.5 : 1} />
                  {w > 64 && (
                    <text x={x + w / 2} y={LANE_BOT_Y + 13} textAnchor="middle" fontFamily="var(--font-mono), monospace" fontSize={8} fill={ink} className="gl-cell-blk">
                      {fmt(c.to - c.from + 1)} blk
                    </text>
                  )}
                  {/* The per-cell log count is the smallest datum (7.5px) and the
                      first to become illegible when the track scrolls at narrow
                      widths; hidden below 30rem so the cell shows only its block
                      span. The full log totals stay readable in the walker log. */}
                  {w > 64 && c.outcome !== "dropped" && (
                    <text x={x + w / 2} y={LANE_BOT_Y + 24} textAnchor="middle" fontFamily="var(--font-mono), monospace" fontSize={7.5} fill={muted} className="gl-cell-logs gl-narrow-hide">
                      {c.outcome === "empty" ? "0 logs" : `${fmt(c.logCount)} logs`}
                    </text>
                  )}
                </g>
              );
            })
          )}

          {/* The checkpoint marker (data-motion="checkpoint-stamp"): a stamped flag */}
          {checkpointX !== null && (
            <g id="checkpoint-marker" data-motion="checkpoint-stamp" transform={`translate(${Math.min(checkpointX, TRACK_W - PAD)}, 0)`}>
              <line x1={0} y1={LANE_BOT_Y - 6} x2={0} y2={LANE_BOT_Y + LANE_BOT_H + 6} stroke={crashed ? colors.capped : ochre} strokeWidth={1.5} />
              <path d={`M 0 ${LANE_BOT_Y - 6} L 12 ${LANE_BOT_Y - 2} L 0 ${LANE_BOT_Y + 2} Z`} fill={crashed ? colors.capped : ochre} />
              <text
                x={2}
                y={LANE_BOT_Y - 10}
                fontFamily="var(--font-archivo), system-ui, sans-serif"
                fontSize={8}
                fontWeight={600}
                letterSpacing="0.06em"
                fill={crashed ? colors.capped : ochre}
                className="gl-text-label"
              >
                CHECKPOINT
              </text>
            </g>
          )}
        </svg>
      </div>
    </div>
  );
}
