// components/docs/doc-diagrams.tsx
//
// The inline schematics the docs reading column renders, drawn per the imagery
// plan grammar (.portfolio-factory/imagery-plan.md A.1 to A.5) at docs / inline
// scale, LIGHT only (docs has no dark variant, no toggle). Each figure breaks the
// measured prose column to the full reading-column width, sits on the warm-paper
// engineering pad (ink line work, never a white box), carries a stamped Archivo
// caption, and scrolls horizontally inside its own container at narrow widths so a
// figure never forces the page to scroll or clips a label.
//
// DocFailoverDiagram reuses the shared band-topology component (FailoverBand) in
// its light variant, so the docs "what a band is" figure is visibly the same
// system as the Home hero and the Playground instrument (cohesion group
// `band-topology`). DocGetLogsDiagram is the `getlogs-range` grammar (A.5): a
// range bar of stamped chunks, one chunk hitting the cap and halving (a hard 1px
// split, readable in a static screenshot), a stamped CHECKPOINT marker, the
// verbatim `more than 10000 results` error, and mono CU. These are static figures
// (at most a one-shot draw-on-enter that Phase 4.5 may add, reduced-motion safe).

import * as React from "react";
import { cn } from "@/lib/utils";
import { FailoverBand, type BandNode } from "@/components/schematics/failover-band";

/** A figure frame: a captioned, scrollable, full-column-width container on the pad. */
function Figure({
  caption,
  children,
  className,
  scroll = true,
}: {
  caption: string;
  children: React.ReactNode;
  className?: string;
  scroll?: boolean;
}) {
  return (
    <figure
      className={cn(
        "my-[var(--space-2)] overflow-hidden rounded-[4px] border border-[var(--color-rule)]",
        "bg-[var(--color-paper-1)]",
        className,
      )}
    >
      <div className={cn("p-[clamp(0.75rem,2vw,1.25rem)]", scroll && "overflow-x-auto")}>
        <div className={cn(scroll && "min-w-[34rem]")}>{children}</div>
      </div>
      <figcaption
        className={cn(
          "border-t border-[var(--color-rule)] bg-[var(--color-paper-0)] px-3 py-2",
          "font-[var(--font-archivo)] text-[0.625rem] font-semibold uppercase tracking-[0.08em]",
          "text-[var(--color-muted)]",
        )}
      >
        {caption}
      </figcaption>
    </figure>
  );
}

/**
 * The quickstart / overview "what a band is" figure: provider nodes wired to a
 * router, the active edge on the highest-block node, the dashed health-check loop
 * to the probing node, ranked by the canon rule. Reused from band-topology at docs
 * scale (light). One node shows a non-healthy pill so the failover reads honestly.
 */
export function DocFailoverDiagram({ className }: { className?: string }) {
  // A small, legible band. The active route serves self-hosted (highest block);
  // drpc is probing back in after an eject, so the health-check loop is drawn and
  // the figure teaches eject-and-reroute, not just a static topology.
  const nodes: BandNode[] = [
    { nodeId: "self-hosted", name: "self-hosted", status: "healthy", blockHeight: 20_918_447, p50Ms: 38 },
    { nodeId: "alchemy", name: "alchemy", status: "healthy", blockHeight: 20_918_447, p50Ms: 61 },
    { nodeId: "drpc", name: "drpc", status: "probing", blockHeight: 20_918_443, p50Ms: 88 },
    { nodeId: "grove", name: "grove", status: "healthy", blockHeight: 20_918_446, p50Ms: 74 },
  ];
  return (
    <Figure
      caption="Figure: a failover band. Healthy providers ranked by block height, then latency, then cost; the router serves the top one and probes an ejected provider back in."
      className={className}
      scroll
    >
      <FailoverBand
        nodes={nodes}
        activeNodeId="self-hosted"
        probingNodeId="drpc"
        variant="light"
        ariaLabel="Failover band schematic. Four providers (self-hosted, alchemy, drpc, grove) wired to a central router. The router serves self-hosted, the highest-block provider; drpc is being health-checked back in after an eject."
      />
    </Figure>
  );
}

// ---------------------------------------------------------------------------
// The getLogs adaptive range diagram (imagery-plan A.5).
// ---------------------------------------------------------------------------

// One cell on the range bar. A returned chunk is "ok"; a chunk that hit the
// 10,000-log cap is "capped" and visibly splits into two halves below it.
interface Chunk {
  from: number;
  to: number;
  state: "ok" | "capped";
}

const INK = "#1B2A33";
const FAINT = "#D9D2C4";
const PANEL = "#ECE7DC";
const PAPER = "#F4F1EA";
const MUTED = "#6E6657";
const GREEN = "#2F7D55"; // signal-green (light)
const RED = "#B23A2E"; // signal-red (light)
const INFO = "#3C6E78"; // info-slate (light)

function fmt(n: number): string {
  return n.toLocaleString("en-US");
}

/**
 * The adaptive-getLogs figure: a range bar of stamped chunks over a real block
 * span, one chunk hitting the `more than 10000 results` cap and halving (a hard
 * 1px split + the two half-width retry cells), a stamped CHECKPOINT marker at the
 * last committed block, and the CU contrast in mono. Hand-built inline SVG, light
 * palette, drawn to the A.5 grammar so it matches the Playground walker and the
 * library getLogs capability figure.
 */
export function DocGetLogsDiagram({ className }: { className?: string }) {
  // A worked walk over ~18.99M: three chunks return, the fourth (a dense window)
  // hits the cap and halves; the checkpoint sits at the last committed block.
  const committed: Chunk[] = [
    { from: 18_994_001, to: 18_996_000, state: "ok" },
    { from: 18_996_001, to: 18_998_000, state: "ok" },
    { from: 18_998_001, to: 18_994_201 + 5_799, state: "ok" }, // -> 19,000,000
  ];
  const capped: Chunk = { from: 19_000_001, to: 19_002_000, state: "capped" };
  const halves: Chunk[] = [
    { from: 19_000_001, to: 19_001_000, state: "ok" },
    { from: 19_001_001, to: 19_002_000, state: "ok" },
  ];
  const checkpointBlock = 19_000_000;

  // Geometry.
  const W = 680;
  const padX = 16;
  const trackY = 64;
  const cellH = 40;
  const trackW = W - padX * 2;
  const cells = [...committed, capped];
  const cellW = trackW / cells.length;

  return (
    <Figure
      caption="Figure: adaptive getLogs. Each chunk is one eth_getLogs call; the dense chunk hit the 10,000-log cap, halved, and retried. The checkpoint marks the last committed block."
      className={className}
      scroll
    >
      <svg
        viewBox={`0 0 ${W} 200`}
        width="100%"
        preserveAspectRatio="xMidYMid meet"
        className="block"
        role="img"
        aria-label="Adaptive getLogs range diagram. A block range divided into chunks; three chunks returned, the fourth returned more than 10000 results and was halved into two retries. A checkpoint is stamped at block 19,000,000."
      >
        {/* Stamped header row: the range + the CU contrast */}
        <text x={padX} y={22} fontFamily="var(--font-archivo), sans-serif" fontSize={10} fontWeight={600} letterSpacing="0.08em" fill={MUTED}>
          RANGE 18,994,001 to 19,002,000
        </text>
        <text x={W - padX} y={22} textAnchor="end" fontFamily="var(--font-mono), monospace" fontSize={10.5} fill={INK}>
          eth_getLogs 78 CU   ·   eth_chainId 5 CU
        </text>
        <line x1={padX} y1={32} x2={W - padX} y2={32} stroke={FAINT} strokeWidth={1} />

        {/* The range bar: committed chunks + the capped chunk */}
        {cells.map((c, i) => {
          const x = padX + i * cellW;
          const capped = c.state === "capped";
          return (
            <g key={`cell-${i}`}>
              <rect
                x={x + 1}
                y={trackY}
                width={cellW - 2}
                height={cellH}
                rx={2}
                fill={PANEL}
                stroke={capped ? RED : INK}
                strokeWidth={capped ? 1.4 : 1}
              />
              {/* block span (mono) */}
              <text x={x + cellW / 2} y={trackY + 16} textAnchor="middle" fontFamily="var(--font-mono), monospace" fontSize={8.5} fill={INK}>
                {fmt(c.from)}
              </text>
              <text x={x + cellW / 2} y={trackY + 27} textAnchor="middle" fontFamily="var(--font-mono), monospace" fontSize={8.5} fill={MUTED}>
                to {fmt(c.to)}
              </text>
              {/* outcome glyph + word */}
              {capped ? (
                <text x={x + cellW / 2} y={trackY - 6} textAnchor="middle" fontFamily="var(--font-archivo), sans-serif" fontSize={8} fontWeight={600} letterSpacing="0.06em" fill={RED}>
                  ✕ CAPPED
                </text>
              ) : (
                <text x={x + cellW / 2} y={trackY - 6} textAnchor="middle" fontFamily="var(--font-archivo), sans-serif" fontSize={8} fontWeight={600} letterSpacing="0.06em" fill={GREEN}>
                  ● RETURNED
                </text>
              )}
            </g>
          );
        })}

        {/* The verbatim error string on the capped chunk */}
        <text x={padX + (cells.length - 0.5) * cellW} y={trackY + cellH + 16} textAnchor="middle" fontFamily="var(--font-mono), monospace" fontSize={8.5} fill={RED}>
          more than 10000 results
        </text>

        {/* The hard 1px split dropping through the capped chunk into two halves */}
        {(() => {
          const cx = padX + (cells.length - 1) * cellW; // left edge of capped chunk
          const half = cellW / 2;
          const splitY = trackY + cellH + 24;
          const halfH = 26;
          return (
            <g>
              {/* split rule from the capped cell down to the retry row */}
              <line x1={cx + half} y1={trackY + cellH} x2={cx + half} y2={splitY} stroke={RED} strokeWidth={1} strokeDasharray="3 2" />
              {halves.map((h, i) => {
                const hx = cx + i * half;
                return (
                  <g key={`half-${i}`}>
                    <rect x={hx + 1} y={splitY} width={half - 2} height={halfH} rx={2} fill={PAPER} stroke={GREEN} strokeWidth={1} />
                    <text x={hx + half / 2} y={splitY + 12} textAnchor="middle" fontFamily="var(--font-mono), monospace" fontSize={7.5} fill={INK}>
                      {fmt(h.from)}
                    </text>
                    <text x={hx + half / 2} y={splitY + 21} textAnchor="middle" fontFamily="var(--font-mono), monospace" fontSize={7.5} fill={MUTED}>
                      to {fmt(h.to)}
                    </text>
                  </g>
                );
              })}
              <text x={cx + half} y={splitY + halfH + 12} textAnchor="middle" fontFamily="var(--font-archivo), sans-serif" fontSize={8} fontWeight={600} letterSpacing="0.06em" fill={GREEN}>
                HALVED, BOTH RETURNED
              </text>
            </g>
          );
        })()}

        {/* The stamped CHECKPOINT marker at the last committed block */}
        {(() => {
          const markerX = padX + committed.length * cellW; // boundary after the 3rd committed chunk
          return (
            <g>
              <line x1={markerX} y1={trackY - 14} x2={markerX} y2={trackY + cellH + 4} stroke={INFO} strokeWidth={1.25} />
              <rect x={markerX - 2} y={trackY - 14} width={4} height={4} fill={INFO} />
              <g transform={`translate(${markerX + 6}, ${trackY - 20})`}>
                <rect x={0} y={0} width={132} height={16} rx={2} fill={PAPER} stroke={INFO} strokeWidth={1} />
                <circle cx={9} cy={8} r={3.4} fill="none" stroke={INFO} strokeWidth={1.4} />
                <text x={18} y={11.5} fontFamily="var(--font-archivo), sans-serif" fontSize={8} fontWeight={600} letterSpacing="0.06em" fill={INFO}>
                  CHECKPOINT {fmt(checkpointBlock)}
                </text>
              </g>
            </g>
          );
        })()}
      </svg>
    </Figure>
  );
}
