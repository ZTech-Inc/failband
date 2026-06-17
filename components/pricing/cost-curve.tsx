import * as React from "react";
import {
  P_CU,
  FLAT_RATE,
  NODE_MO,
  AUDIT_ONE_TIME,
  AUDIT_MONTHS,
  cuPerReq,
  CROSSOVER_VOLUME,
  type OptionKey,
} from "./calc";

// components/pricing/cost-curve.tsx  (slot: pricing.cost-curve, cohesion: cost-curve)
//
// A cost-curve / crossover diagram: three monthly-spend lines (pay-as-you-go,
// flat-rate $5/M, self-hosted node + Audit) against monthly request volume, with
// the two honest crossover bands marked. The reader's current input (R) is a
// stamped vertical marker; the cheapest option at that input is named in the key.
//
// Imagery-plan grammar (cost-curve): ink axes + 1px ruled gridlines on warm
// paper; the three lines are differentiated by a stamped KEY and stroke pattern
// (NOT by signal hue, because they are options, not statuses). The CHEAPEST
// verdict is the only signal-green moment, and it carries a check glyph + label
// in the result panel (not here), so this figure stays honest. Ranges are drawn
// as low-alpha bands, never false-precise single lines.
//
// Pure presentational SVG: it takes R, g, and the cheapest key and draws. No
// state. Reduced-motion is a non-issue here (no animation in the craft pass; the
// Phase 4.5 result-settle is a hook on the result figures, not this diagram).

interface CostCurveProps {
  /** Monthly requests in millions (the reader's input). */
  R: number;
  /** getLogs share 0..1 (drives the pay-as-you-go slope). */
  g: number;
  /** The cheapest option at these inputs (drives the key emphasis). */
  cheapest: OptionKey;
  /** Whether the reader has entered valid numbers yet (else draw the empty grid). */
  active: boolean;
  className?: string;
}

// Plot domain: 0..200M requests/month shows both crossovers (g-threshold and the
// ~90 to 100M volume crossover) with headroom.
const X_MAX = 200; // millions
const PAD = { l: 52, r: 16, t: 18, b: 40 };
const W = 640;
const H = 360;
const PLOT_W = W - PAD.l - PAD.r;
const PLOT_H = H - PAD.t - PAD.b;

// Self-host monthly is flat; cap the y-axis a little above the most expensive
// mid-line at X_MAX so all three read.
function selfhostMid() {
  return (
    (NODE_MO.lo + AUDIT_ONE_TIME.lo / AUDIT_MONTHS + NODE_MO.hi + AUDIT_ONE_TIME.hi / AUDIT_MONTHS) /
    2
  );
}

export function CostCurve({ R, g, cheapest, active, className }: CostCurveProps) {
  // y domain: from 0 to a tidy ceiling above the dearest line at X_MAX.
  const paygMidAtMax = X_MAX * cuPerReq(g) * P_CU.mid;
  const flatMidAtMax = X_MAX * FLAT_RATE.mid;
  const yCeil = Math.max(paygMidAtMax, flatMidAtMax, selfhostMid()) * 1.08;

  const xPix = (rM: number) => PAD.l + (Math.min(rM, X_MAX) / X_MAX) * PLOT_W;
  const yPix = (dollars: number) =>
    PAD.t + PLOT_H - (Math.min(dollars, yCeil) / yCeil) * PLOT_H;

  // Mid-lines (the visible curves). All three are linear in R, so two points each.
  const paygMid = (rM: number) => rM * cuPerReq(g) * P_CU.mid;
  const flatMid = (rM: number) => rM * FLAT_RATE.mid;
  const shMid = selfhostMid();

  // Range bands (lo..hi) as filled polygons at low alpha.
  const paygLo = (rM: number) => rM * cuPerReq(g) * P_CU.lo;
  const paygHi = (rM: number) => rM * cuPerReq(g) * P_CU.hi;
  const flatLo = (rM: number) => rM * FLAT_RATE.lo;
  const flatHi = (rM: number) => rM * FLAT_RATE.hi;
  const shLo = NODE_MO.lo + AUDIT_ONE_TIME.lo / AUDIT_MONTHS;
  const shHi = NODE_MO.hi + AUDIT_ONE_TIME.hi / AUDIT_MONTHS;

  // X gridline ticks every 50M; Y gridlines at quarters.
  const xTicks = [0, 50, 100, 150, 200];
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round((yCeil * f) / 50) * 50);

  // The volume-crossover band (self-host beats flat, ~90 to 100M).
  const xb1 = xPix(CROSSOVER_VOLUME.lo);
  const xb2 = xPix(CROSSOVER_VOLUME.hi);

  const lineColor = "var(--color-ink)";
  const faint = "var(--color-rule)";
  const muted = "var(--color-muted)";

  function bandPoly(loFn: (r: number) => number, hiFn: (r: number) => number) {
    // Trapezoid from x=0 to x=X_MAX between lo and hi lines.
    return [
      `${xPix(0)},${yPix(loFn(0))}`,
      `${xPix(X_MAX)},${yPix(loFn(X_MAX))}`,
      `${xPix(X_MAX)},${yPix(hiFn(X_MAX))}`,
      `${xPix(0)},${yPix(hiFn(0))}`,
    ].join(" ");
  }

  const rClamped = Math.min(Math.max(R, 0), X_MAX);
  const showMarker = active && R > 0;

  return (
    <figure className={className}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        width="100%"
        role="img"
        aria-label={
          active
            ? `Cost curve: monthly spend versus request volume. Pay-as-you-go rises with getLogs share, flat-rate rises at five dollars per million, self-hosted stays flat. The volume crossover where self-hosting beats flat-rate is around ${CROSSOVER_VOLUME.lo} to ${CROSSOVER_VOLUME.hi} million requests a month.`
            : "Cost curve diagram: three monthly-spend options plotted against request volume, ready to plot your inputs."
        }
        className="block"
        style={{ maxHeight: 380 }}
      >
        {/* --- plot frame + gridlines --- */}
        <g stroke={faint} strokeWidth={1} fill="none">
          {yTicks.map((d, i) => (
            <line key={`yg-${i}`} x1={PAD.l} y1={yPix(d)} x2={W - PAD.r} y2={yPix(d)} />
          ))}
        </g>

        {/* volume-crossover band (self-host beats flat) */}
        <rect
          x={xb1}
          y={PAD.t}
          width={xb2 - xb1}
          height={PLOT_H}
          fill="var(--color-ink)"
          fillOpacity={0.05}
        />
        <line x1={xb1} y1={PAD.t} x2={xb1} y2={PAD.t + PLOT_H} stroke={muted} strokeWidth={1} strokeDasharray="4 3" />
        <line x1={xb2} y1={PAD.t} x2={xb2} y2={PAD.t + PLOT_H} stroke={muted} strokeWidth={1} strokeDasharray="4 3" />
        <text
          x={(xb1 + xb2) / 2}
          y={PAD.t + 12}
          textAnchor="middle"
          className="font-mono"
          fill={muted}
          fontSize={9}
        >
          ~{CROSSOVER_VOLUME.lo}-{CROSSOVER_VOLUME.hi}M
        </text>

        {/* --- axes --- */}
        <g stroke={lineColor} strokeWidth={1.5} fill="none">
          <line x1={PAD.l} y1={PAD.t} x2={PAD.l} y2={PAD.t + PLOT_H} />
          <line x1={PAD.l} y1={PAD.t + PLOT_H} x2={W - PAD.r} y2={PAD.t + PLOT_H} />
        </g>

        {/* axis ticks + labels (mono) */}
        <g className="font-mono" fill={muted} fontSize={10}>
          {xTicks.map((t, i) => (
            <text key={`xt-${i}`} x={xPix(t)} y={PAD.t + PLOT_H + 16} textAnchor="middle">
              {t}
            </text>
          ))}
          {yTicks.map((d, i) => (
            <text key={`yt-${i}`} x={PAD.l - 8} y={yPix(d) + 3} textAnchor="end">
              ${d.toLocaleString("en-US")}
            </text>
          ))}
        </g>
        {/* axis titles (stamped caps) */}
        <text
          x={PAD.l + PLOT_W / 2}
          y={H - 6}
          textAnchor="middle"
          fill={muted}
          fontSize={9}
          fontWeight={600}
          letterSpacing="0.08em"
          style={{ textTransform: "uppercase" }}
        >
          Monthly requests (M)
        </text>
        <text
          x={14}
          y={PAD.t + PLOT_H / 2}
          textAnchor="middle"
          fill={muted}
          fontSize={9}
          fontWeight={600}
          letterSpacing="0.08em"
          transform={`rotate(-90 14 ${PAD.t + PLOT_H / 2})`}
          style={{ textTransform: "uppercase" }}
        >
          Monthly spend ($)
        </text>

        {active && (
          <>
            {/* range bands (low alpha) */}
            <polygon points={bandPoly(paygLo, paygHi)} fill="var(--color-ink)" fillOpacity={0.06} />
            <polygon points={bandPoly(flatLo, flatHi)} fill="var(--color-ink)" fillOpacity={0.06} />
            <polygon
              points={[
                `${xPix(0)},${yPix(shLo)}`,
                `${xPix(X_MAX)},${yPix(shLo)}`,
                `${xPix(X_MAX)},${yPix(shHi)}`,
                `${xPix(0)},${yPix(shHi)}`,
              ].join(" ")}
              fill="var(--color-ink)"
              fillOpacity={0.06}
            />

            {/* the three mid-lines. Differentiated by stroke pattern, not signal hue.
                The cheapest line is drawn heavier so it reads as the answer. */}
            {/* pay-as-you-go: dotted */}
            <line
              x1={xPix(0)}
              y1={yPix(paygMid(0))}
              x2={xPix(X_MAX)}
              y2={yPix(paygMid(X_MAX))}
              stroke={lineColor}
              strokeWidth={cheapest === "payg" ? 2.5 : 1.5}
              strokeDasharray="1.5 3"
            />
            {/* flat-rate: solid */}
            <line
              x1={xPix(0)}
              y1={yPix(flatMid(0))}
              x2={xPix(X_MAX)}
              y2={yPix(flatMid(X_MAX))}
              stroke={lineColor}
              strokeWidth={cheapest === "flat" ? 2.5 : 1.5}
            />
            {/* self-hosted: long-dash, flat */}
            <line
              x1={xPix(0)}
              y1={yPix(shMid)}
              x2={xPix(X_MAX)}
              y2={yPix(shMid)}
              stroke={lineColor}
              strokeWidth={cheapest === "selfhost" ? 2.5 : 1.5}
              strokeDasharray="7 4"
            />

            {/* the reader's input marker (stamped vertical rule + dot on cheapest line) */}
            {showMarker && (
              <>
                <line
                  x1={xPix(rClamped)}
                  y1={PAD.t}
                  x2={xPix(rClamped)}
                  y2={PAD.t + PLOT_H}
                  stroke="var(--color-brick)"
                  strokeWidth={1.5}
                />
                <rect
                  x={xPix(rClamped) - 1.5}
                  y={PAD.t - 3}
                  width={3}
                  height={6}
                  fill="var(--color-brick)"
                />
                <text
                  x={xPix(rClamped)}
                  y={PAD.t + PLOT_H + 28}
                  textAnchor="middle"
                  className="font-mono"
                  fill="var(--color-brick-pressed)"
                  fontSize={9}
                  fontWeight={600}
                >
                  {R >= X_MAX ? `${X_MAX}M+` : `${R}M`}
                </text>
              </>
            )}
          </>
        )}
      </svg>

      {/* stamped key (lines as options, not statuses) */}
      <figcaption className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
        <KeyItem label="Pay-as-you-go" pattern="dotted" emphasized={active && cheapest === "payg"} />
        <KeyItem label="Flat-rate ($5/M)" pattern="solid" emphasized={active && cheapest === "flat"} />
        <KeyItem label="Self-hosted (node + audit)" pattern="dashed" emphasized={active && cheapest === "selfhost"} />
      </figcaption>
    </figure>
  );
}

function KeyItem({
  label,
  pattern,
  emphasized,
}: {
  label: string;
  pattern: "solid" | "dotted" | "dashed";
  emphasized: boolean;
}) {
  return (
    <span className="inline-flex items-center gap-2">
      <svg width="26" height="8" viewBox="0 0 26 8" aria-hidden="true" className="shrink-0">
        <line
          x1="1"
          y1="4"
          x2="25"
          y2="4"
          stroke="var(--color-ink)"
          strokeWidth={emphasized ? 2.5 : 1.5}
          strokeDasharray={pattern === "dotted" ? "1.5 3" : pattern === "dashed" ? "7 4" : undefined}
        />
      </svg>
      <span
        className="font-archivo text-[0.6875rem] font-semibold uppercase tracking-[0.06em]"
        style={{
          color: emphasized ? "var(--color-ink-strong)" : "var(--color-muted)",
        }}
      >
        {label}
      </span>
    </span>
  );
}
