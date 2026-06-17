// components/blog/blog-diagrams.tsx
//
// The in-line schematic SVG diagrams the blog post renderer drops into the
// reading column, drawn per the imagery-plan grammar
// (.portfolio-factory/imagery-plan.md A.1 to A.6) at blog / inline scale, LIGHT
// only (blog has no dark variant, no toggle). Each figure breaks the measured
// serif column to the full reading-column width, sits on the warm-paper
// engineering pad (ink line work, never a white box), carries a stamped Archivo
// caption, and scrolls horizontally inside its own container at narrow widths so
// a figure never forces the page to scroll or clips a label.
//
// Three figures, addressed by id from the BlogBlock `diagram` blocks:
//   single-vs-band       -> the Blast post-mortem's load-bearing argument figure
//                           (single-endpoint fragility vs a failover band), built
//                           from the shared FailoverBand component (cohesion group
//                           `band-topology`, same system as Home / Playground / docs).
//   highest-block-routing-> the routing post's ranking-decision figure (a fast
//                           but stale provider ejected; the router serving the
//                           highest-block one), also FailoverBand (light).
//   getlogs-cost-range   -> the cost post's adaptive-getLogs range figure (the
//                           `getlogs-range` grammar A.5: chunks, a hard 1px split
//                           on the cap, the verbatim error, a CHECKPOINT marker,
//                           mono CU), hand-built inline SVG matching the docs figure.
//
// These are static figures (Phase 4.5 may add a single reduced-motion-safe
// draw-on-enter; nothing here animates by itself).

import * as React from "react";
import { cn } from "@/lib/utils";
import { FailoverBand, type BandNode } from "@/components/schematics/failover-band";
import { Reveal } from "@/components/ui/reveal";

// Concrete palette (matches the design tokens; resolved to hex so an inline SVG
// reads identically on any host, light operator-of-record palette).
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

/** A figure frame: a captioned, scrollable, full-column-width container on the pad. */
export function BlogFigure({
  caption,
  children,
  className,
  scroll = true,
  minWidthRem = 34,
}: {
  caption: string;
  children: React.ReactNode;
  className?: string;
  scroll?: boolean;
  minWidthRem?: number;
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
        <div style={scroll ? { minWidth: `${minWidthRem}rem` } : undefined}>{children}</div>
      </div>
      <figcaption
        className={cn(
          "border-t border-[var(--color-rule)] bg-[var(--color-paper-0)] px-3 py-2",
          "font-[var(--font-archivo)] text-[0.625rem] font-semibold uppercase tracking-[0.08em]",
          "leading-snug text-[var(--color-muted)]",
        )}
      >
        {caption}
      </figcaption>
    </figure>
  );
}

// ---------------------------------------------------------------------------
// single-vs-band: the Blast post-mortem argument figure.
// ---------------------------------------------------------------------------

/**
 * Single-endpoint fragility on the left (one client wired to one ejected
 * provider, the client dark) contrasted with a failover band on the right (the
 * same client wired through a router to a band, rerouting around the dead
 * provider to a healthy one). The right half reuses the shared FailoverBand so
 * the band reads as the exact same system as everywhere else on the site.
 */
export function SingleVsBandDiagram() {
  // The band half: the previously-hard-coded provider (drpc here standing in for
  // the dead Blast endpoint) is ejected; the router serves the highest-block
  // healthy provider, and the others are wired as candidates.
  const bandNodes: BandNode[] = [
    { nodeId: "alchemy", name: "alchemy", status: "healthy", blockHeight: 20_918_447, p50Ms: 58 },
    { nodeId: "drpc", name: "drpc", status: "ejected", blockHeight: 20_918_447, p50Ms: 0 },
    { nodeId: "grove", name: "grove", status: "healthy", blockHeight: 20_918_446, p50Ms: 74 },
  ];

  // The single half is a tiny hand-built SVG (one client -> one dead provider).
  const SW = 230;
  const SH = 250;

  return (
    <BlogFigure
      caption="Figure: a single hard-coded endpoint goes dark when its provider stops. A failover band ejects the dead provider and reroutes to the next healthy one, ranked by block height, then latency, then cost."
      // No forced scroll: the two halves stack vertically below lg (so narrow/mid
      // never scroll), and each SVG scales to its column. Side by side only at wide
      // viewports, where the prose column is comfortable.
      scroll={false}
    >
      <div className="flex flex-col gap-6 lg:flex-row lg:items-stretch lg:gap-8">
        {/* Left: single-endpoint fragility */}
        <div className="lg:w-[40%] lg:shrink-0">
          <p className="mb-2 font-[var(--font-archivo)] text-[0.625rem] font-semibold uppercase tracking-[0.1em] text-[var(--color-muted)]">
            One hard-coded endpoint
          </p>
          <svg
            viewBox={`0 0 ${SW} ${SH}`}
            width="100%"
            preserveAspectRatio="xMidYMid meet"
            className="block"
            role="img"
            aria-label="Single-endpoint topology. One client wired to one provider. The provider is ejected, so the client has no route and goes dark."
          >
            {/* client box */}
            <rect x={SW / 2 - 50} y={16} width={100} height={42} rx={2} fill={PANEL} stroke={INK} strokeWidth={1.5} />
            <text x={SW / 2} y={36} textAnchor="middle" fontFamily="var(--font-archivo), sans-serif" fontSize={11} fontWeight={600} letterSpacing="0.06em" fill={INK}>
              YOUR APP
            </text>
            <text x={SW / 2} y={50} textAnchor="middle" fontFamily="var(--font-mono), monospace" fontSize={8.5} fill={MUTED}>
              one URL
            </text>

            {/* the dead edge (struck) */}
            <path d={`M ${SW / 2} 58 L ${SW / 2} 150`} fill="none" stroke={FAINT} strokeWidth={1.25} strokeDasharray="2 4" />
            {/* strike-through mark on the edge */}
            <path d={`M ${SW / 2 - 9} 100 L ${SW / 2 + 9} 112`} stroke={RED} strokeWidth={1.5} strokeLinecap="butt" />
            <path d={`M ${SW / 2 + 9} 100 L ${SW / 2 - 9} 112`} stroke={RED} strokeWidth={1.5} strokeLinecap="butt" />

            {/* the dead provider node */}
            <rect x={SW / 2 - 56} y={150} width={112} height={52} rx={2} fill={PANEL} stroke={RED} strokeWidth={1.4} opacity={0.85} />
            <text x={SW / 2 - 44} y={170} fontFamily="var(--font-mono), monospace" fontSize={11} fontWeight={500} fill={INK} opacity={0.7}>
              blast-api
            </text>
            <text x={SW / 2 - 44} y={189} fontFamily="var(--font-mono), monospace" fontSize={9} fill={MUTED}>
              shut down
            </text>
            {/* ejected pill, top-right of node */}
            <g>
              <rect x={SW / 2 + 56 - 64} y={156} width={58} height={15} rx={2} fill={PAPER} stroke={RED} strokeWidth={1} />
              <rect x={SW / 2 + 56 - 60} y={160} width={7} height={7} fill="none" stroke={RED} strokeWidth={1.2} />
              <path d={`M ${SW / 2 + 56 - 58.5} 161.5 l 4 4 M ${SW / 2 + 56 - 54.5} 161.5 l -4 4`} stroke={RED} strokeWidth={1} />
              <text x={SW / 2 + 56 - 48} y={167} fontFamily="var(--font-archivo), sans-serif" fontSize={7.5} fontWeight={600} letterSpacing="0.05em" fill={RED}>
                EJECTED
              </text>
            </g>

            {/* the verdict */}
            <text x={SW / 2} y={228} textAnchor="middle" fontFamily="var(--font-archivo), sans-serif" fontSize={8.5} fontWeight={600} letterSpacing="0.05em" fill={RED}>
              NO ROUTE, APP DARK
            </text>
          </svg>
        </div>

        {/* divider rule (vertical on wide, horizontal on narrow) */}
        <div aria-hidden className="hidden w-px self-stretch bg-[var(--color-rule)] lg:block" />
        <div aria-hidden className="block h-px w-full bg-[var(--color-rule)] lg:hidden" />

        {/* Right: the failover band */}
        <div className="min-w-0 lg:flex-1">
          <p className="mb-2 font-[var(--font-archivo)] text-[0.625rem] font-semibold uppercase tracking-[0.1em] text-[var(--color-muted)]">
            A failover band
          </p>
          <FailoverBand
            nodes={bandNodes}
            activeNodeId="alchemy"
            variant="light"
            ariaLabel="Failover band topology. Three providers (alchemy, drpc, grove) wired to a central router. The drpc provider is ejected; the router serves alchemy, the highest-block healthy provider, so the app keeps reading."
          />
        </div>
      </div>
    </BlogFigure>
  );
}

// ---------------------------------------------------------------------------
// highest-block-routing: the routing post's ranking-decision figure.
// ---------------------------------------------------------------------------

/**
 * Three providers. The fast-but-stale provider is ejected for serving a stale
 * chain; the router serves the highest-block healthy provider even though it is
 * not the lowest-latency one. The mono block heights drive the decision, and the
 * `BLOCK > LAT > COST` note inside the router (drawn by FailoverBand) teaches the
 * canon rule. Reuses the shared band component (light).
 */
export function HighestBlockRoutingDiagram() {
  // self-hosted and alchemy are at the tip (20,918,447); drpc is two blocks
  // behind (20,918,445) but lowest latency, so it is ejected for block-lag.
  const nodes: BandNode[] = [
    { nodeId: "self-hosted", name: "self-hosted", status: "healthy", blockHeight: 20_918_447, p50Ms: 41 },
    { nodeId: "alchemy", name: "alchemy", status: "healthy", blockHeight: 20_918_447, p50Ms: 56 },
    { nodeId: "drpc", name: "drpc", status: "ejected", blockHeight: 20_918_445, p50Ms: 33 },
  ];
  return (
    <BlogFigure
      caption="Figure: the router serves the highest-block healthy provider, not the fastest. drpc has the lowest latency (33 ms) but is two blocks behind the tip, so it is ejected for serving a stale chain. RANK: BLOCK > LATENCY > COST."
      minWidthRem={34}
    >
      <FailoverBand
        nodes={nodes}
        activeNodeId="self-hosted"
        variant="light"
        ariaLabel="Routing decision topology. Three providers: self-hosted and alchemy are at the chain tip (block 20,918,447); drpc is at 20,918,445, two blocks behind, with the lowest latency (33 ms). The router serves self-hosted, the highest-block provider; drpc is ejected for serving a stale chain despite being fastest."
      />
    </BlogFigure>
  );
}

// ---------------------------------------------------------------------------
// getlogs-cost-range: the cost post's adaptive-getLogs range figure (A.5).
// ---------------------------------------------------------------------------

interface Chunk {
  from: number;
  to: number;
}

/**
 * The `getlogs-range` grammar at blog scale: a range bar of stamped chunks over a
 * real block span, the dense chunk hitting the `more than 10000 results` cap and
 * halving (a hard 1px split readable in a static screenshot), a stamped
 * CHECKPOINT marker at the last committed block, the verbatim error, and the CU
 * contrast in mono. Hand-built inline SVG, light palette, drawn to match the docs
 * getLogs figure and the Playground walker (cohesion group `getlogs-range`).
 */
export function GetLogsCostRangeDiagram() {
  const committed: Chunk[] = [
    { from: 18_994_001, to: 18_996_000 },
    { from: 18_996_001, to: 18_998_000 },
    { from: 18_998_001, to: 19_000_000 },
  ];
  const capped: Chunk = { from: 19_000_001, to: 19_002_000 };
  const halves: Chunk[] = [
    { from: 19_000_001, to: 19_001_000 },
    { from: 19_001_001, to: 19_002_000 },
  ];
  const checkpointBlock = 19_000_000;

  const W = 680;
  const padX = 16;
  const trackY = 64;
  const cellH = 40;
  const trackW = W - padX * 2;
  const cells = [...committed, capped];
  const cellW = trackW / cells.length;

  return (
    <BlogFigure
      caption="Figure: adaptive getLogs over ~18.99M. Each chunk is one eth_getLogs call. Three chunks returned; the dense chunk hit the 10,000-log cap, halved, and both halves returned. The checkpoint marks the last committed block, so a crash resumes here, not at genesis."
      minWidthRem={42}
    >
      <svg
        viewBox={`0 0 ${W} 210`}
        width="100%"
        preserveAspectRatio="xMidYMid meet"
        className="block"
        role="img"
        aria-label="Adaptive getLogs range diagram. A block range from 18,994,001 to 19,002,000 divided into chunks. Three chunks returned; the fourth returned more than 10000 results and was halved into two retries that both returned. A checkpoint is stamped at block 19,000,000. eth_getLogs costs 75-plus compute units; eth_chainId costs 5."
      >
        {/* Stamped header row: the range + the CU contrast */}
        <text x={padX} y={22} fontFamily="var(--font-archivo), sans-serif" fontSize={10} fontWeight={600} letterSpacing="0.08em" fill={MUTED}>
          RANGE 18,994,001 to 19,002,000
        </text>
        <text x={W - padX} y={22} textAnchor="end" fontFamily="var(--font-mono), monospace" fontSize={10.5} fill={INK}>
          eth_getLogs 75+ CU   ·   eth_chainId 5 CU
        </text>
        <line x1={padX} y1={32} x2={W - padX} y2={32} stroke={FAINT} strokeWidth={1} />

        {/* The range bar: committed chunks + the capped chunk */}
        {cells.map((c, i) => {
          const x = padX + i * cellW;
          const isCapped = i === cells.length - 1;
          return (
            <g key={`cell-${i}`}>
              <rect
                x={x + 1}
                y={trackY}
                width={cellW - 2}
                height={cellH}
                rx={2}
                fill={PANEL}
                stroke={isCapped ? RED : INK}
                strokeWidth={isCapped ? 1.4 : 1}
              />
              <text x={x + cellW / 2} y={trackY + 16} textAnchor="middle" fontFamily="var(--font-mono), monospace" fontSize={8.5} fill={INK}>
                {fmt(c.from)}
              </text>
              <text x={x + cellW / 2} y={trackY + 27} textAnchor="middle" fontFamily="var(--font-mono), monospace" fontSize={8.5} fill={MUTED}>
                to {fmt(c.to)}
              </text>
              {isCapped ? (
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
                <rect x={0} y={0} width={140} height={16} rx={2} fill={PAPER} stroke={INFO} strokeWidth={1} />
                <circle cx={9} cy={8} r={3.4} fill="none" stroke={INFO} strokeWidth={1.4} />
                <text x={18} y={11.5} fontFamily="var(--font-archivo), sans-serif" fontSize={8} fontWeight={600} letterSpacing="0.06em" fill={INFO}>
                  CHECKPOINT {fmt(checkpointBlock)}
                </text>
              </g>
            </g>
          );
        })()}
      </svg>
    </BlogFigure>
  );
}

// ---------------------------------------------------------------------------
// The diagram registry: maps a BlogBlock diagramId to its rendered figure.
// The post renderer resolves `{ type: "diagram", diagramId }` through this map.
// A caption on the block overrides the figure's built-in caption when present.
// ---------------------------------------------------------------------------

const REGISTRY: Record<string, () => React.ReactElement> = {
  "single-vs-band": SingleVsBandDiagram,
  "highest-block-routing": HighestBlockRoutingDiagram,
  "getlogs-cost-range": GetLogsCostRangeDiagram,
};

/** Render the diagram for a given id, or null if the id is unknown (no orphan).
 *  Wrapped in DiagramReveal for the one-shot whileInView entrance (Phase 4.5). */
export function BlogDiagram({ diagramId }: { diagramId: string; caption?: string }) {
  const Cmp = REGISTRY[diagramId];
  if (!Cmp) return null;
  return (
    <Reveal>
      <Cmp />
    </Reveal>
  );
}
