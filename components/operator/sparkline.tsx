"use client";

import * as React from "react";
import { m, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { LatencyPoint } from "@/lib/data/types";
import { useMounted } from "@/lib/use-mounted";

// Sparkline: the shared per-provider / composite time-series figure.
//
// SHARED OPERATOR PRIMITIVE. Owned by the Status surface, reused by the Gateway
// dark dashboard preview and the Home status band. Keep it clean, prop-driven, and
// theme-agnostic.
//
// Design canon (DESIGN.md Sparkline + imagery-plan.md A.7):
//   - 1px stroke in the relevant signal color (or a neutral ink / dark-text line for a
//     composite), with a single low-alpha area fill beneath (flat-to-transparent, the only
//     permitted gradient, ~8 to 14% alpha). No glow.
//   - The series must actually vary; a degraded provider trends visibly worse. (The caller
//     passes real varying series; this component never fakes a flat line.)
//   - A hover / focus crosshair reveals a stamped mono tooltip ("p99 1,040 ms @ 02:14"),
//     dark-panel ground on dark, 1px grid border, no glow. On touch a tap reveals the
//     nearest point. The hit target stays >= 44px tall even though the row is visually tight.
//
// DETERMINISM: geometry is derived purely from the `points` prop, so server and client
// render identically (no Math.random in here). The caller resolves the data through the
// adapter on the server and passes the array down as a prop.

export type SparkTone = "neutral" | "green" | "amber" | "red" | "info";

/** Maps a semantic tone to the CSS variable that auto-switches light/dark. */
const TONE_VAR: Record<SparkTone, string> = {
  // `neutral` uses the surface's primary text color so a composite line reads as ink on
  // light and dark-text on dark without the caller knowing the theme.
  neutral: "var(--color-dk-text)",
  green: "var(--color-signal-green)",
  amber: "var(--color-signal-amber)",
  red: "var(--color-signal-red)",
  info: "var(--color-signal-info)",
};

export interface SparklineProps {
  /** The time series. Each point is { t: ISO string, value: number }. */
  points: LatencyPoint[];
  /** Signal tone -> line + fill color. Defaults to `neutral`. */
  tone?: SparkTone;
  /** SVG width in px (viewBox units). */
  width?: number;
  /** SVG height in px (viewBox units). */
  height?: number;
  /** Render the low-alpha area fill beneath the line. On by default. */
  fill?: boolean;
  /**
   * The unit label used in the hover tooltip, e.g. "ms" or "%". Combined with an
   * optional `metricLabel` to read like "p99 1,040 ms @ 02:14".
   */
  unit?: string;
  /** A short metric name for the tooltip, e.g. "p99" or "uptime". */
  metricLabel?: string;
  /** Force the lower bound of the value axis (else min of series, padded). */
  minValue?: number;
  /** Force the upper bound of the value axis (else max of series, padded). */
  maxValue?: number;
  /**
   * When false, the series is rendered as a flat baseline (used for an ejected provider's
   * out-of-rotation latency cell, where there is no live signal). Still draws the stroke so
   * the row keeps its rhythm.
   */
  flatBaseline?: boolean;
  /** Stable id stem, used to scope the gradient + for the motion layer (#spark-...). */
  idStem?: string;
  /** Accessible summary, e.g. "dRPC p99 latency, last 24 hours, trending worse." */
  ariaLabel: string;
  className?: string;
}

const PAD = 1.5; // inner padding so the 1px stroke is never clipped at the edges

// SparkLine: the animated line path. On first paint it draws in from left (pathLength
// 0 to 1), subliminal (~520ms, ease-needle). Reduced-motion: the line renders fully
// visible immediately (initial = animate = no motion difference). The draw-in is
// a one-shot mount effect; re-renders caused by data or window changes do not re-play
// it (the `key` is stable; only a full unmount+remount replays it). The dashed
// baseline for ejected providers skips the draw-in (it reads as a flat structural
// placeholder, not a signal series).
function SparkLine({
  d,
  flatBaseline,
}: {
  d: string;
  flatBaseline?: boolean;
}) {
  const prefersReduced = useReducedMotion();
  // Gate the draw-in animation to the client only. useMounted returns false on
  // the server and on first client paint (server snapshot), then true on the
  // next client render, eliminating the strokeDasharray/opacity hydration mismatch.
  const mounted = useMounted();

  // Dashed flat baseline: static, no draw-in animation.
  if (flatBaseline) {
    return (
      <path
        d={d}
        fill="none"
        stroke="currentColor"
        strokeWidth={1}
        strokeLinejoin="miter"
        strokeLinecap="butt"
        strokeDasharray="3 3"
        opacity={0.55}
      />
    );
  }

  // Before mount: render the settled final state so SSR and first client paint agree.
  if (!mounted) {
    return (
      <path
        d={d}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.25}
        strokeLinejoin="miter"
        strokeLinecap="butt"
      />
    );
  }

  return (
    <m.path
      d={d}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.25}
      strokeLinejoin="miter"
      strokeLinecap="butt"
      // Draw-in from left to right on first mount. Subliminal: 520ms ease-needle.
      // Under reduced-motion the path is immediately fully drawn (Framer's
      // MotionConfig reducedMotion="user" collapses the transition to instant).
      initial={prefersReduced ? false : { pathLength: 0, opacity: 0.6 }}
      animate={{ pathLength: 1, opacity: 1 }}
      transition={{
        duration: 0.52,
        ease: [0.16, 0.84, 0.3, 1], // --ease-needle
        opacity: { duration: 0.18, ease: [0.2, 0, 0, 1] },
      }}
    />
  );
}

function formatValue(value: number, unit?: string): string {
  // mono-friendly: thousands separators for ms, one decimal for percentages.
  if (unit === "%") return `${value.toFixed(2)}%`;
  const rounded = Math.round(value);
  const withSep = rounded.toLocaleString("en-US");
  return unit ? `${withSep} ${unit}` : withSep;
}

function formatTimestamp(iso: string): string {
  // "@ 02:14" style; deterministic UTC so server/client agree.
  const d = new Date(iso);
  const hh = String(d.getUTCHours()).padStart(2, "0");
  const mm = String(d.getUTCMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

export function Sparkline({
  points,
  tone = "neutral",
  width = 96,
  height = 28,
  fill = true,
  unit,
  metricLabel,
  minValue,
  maxValue,
  flatBaseline = false,
  idStem,
  ariaLabel,
  className,
}: SparklineProps) {
  const reactId = React.useId();
  const gradientId = `spark-grad-${idStem ?? reactId}`.replace(/[:]/g, "");

  const [hoverIndex, setHoverIndex] = React.useState<number | null>(null);
  const svgRef = React.useRef<SVGSVGElement>(null);

  const color = TONE_VAR[tone];

  // ---- Geometry (pure; deterministic from props) ----
  const { coords, linePath, areaPath } = React.useMemo(() => {
    const n = points.length;
    if (n === 0) {
      return { coords: [] as { x: number; y: number; p: LatencyPoint }[], linePath: "", areaPath: "" };
    }
    const values = points.map((p) => p.value);
    const lo = minValue ?? Math.min(...values);
    const hi = maxValue ?? Math.max(...values);
    const span = hi - lo || 1; // avoid /0 on a flat series

    const innerW = width - PAD * 2;
    const innerH = height - PAD * 2;

    const cs = points.map((p, i) => {
      const x = PAD + (n === 1 ? innerW / 2 : (i / (n - 1)) * innerW);
      const norm = flatBaseline ? 0.5 : (p.value - lo) / span;
      // invert: higher value -> higher on screen (smaller y)
      const y = PAD + innerH - norm * innerH;
      return { x, y, p };
    });

    const line = cs
      .map((c, i) => `${i === 0 ? "M" : "L"}${c.x.toFixed(2)} ${c.y.toFixed(2)}`)
      .join(" ");

    const area =
      `M${cs[0].x.toFixed(2)} ${(height - PAD).toFixed(2)} ` +
      cs.map((c) => `L${c.x.toFixed(2)} ${c.y.toFixed(2)}`).join(" ") +
      ` L${cs[cs.length - 1].x.toFixed(2)} ${(height - PAD).toFixed(2)} Z`;

    return { coords: cs, linePath: line, areaPath: area };
  }, [points, width, height, minValue, maxValue, flatBaseline]);

  // ---- Hover/focus handling: snap to nearest point by x ----
  function handlePointer(clientX: number) {
    const svg = svgRef.current;
    if (!svg || coords.length === 0) return;
    const rect = svg.getBoundingClientRect();
    const ratio = (clientX - rect.left) / rect.width;
    const xUnits = ratio * width;
    let nearest = 0;
    let best = Infinity;
    for (let i = 0; i < coords.length; i++) {
      const d = Math.abs(coords[i].x - xUnits);
      if (d < best) {
        best = d;
        nearest = i;
      }
    }
    setHoverIndex(nearest);
  }

  const active = hoverIndex != null ? coords[hoverIndex] : null;
  const tooltipText = active
    ? `${metricLabel ? metricLabel + " " : ""}${formatValue(active.p.value, unit)} @ ${formatTimestamp(active.p.t)}`
    : "";

  // Tooltip horizontal placement: keep it within the figure bounds.
  const tooltipLeftPct = active ? Math.min(Math.max((active.x / width) * 100, 0), 100) : 0;
  const tooltipAlign = tooltipLeftPct > 60 ? "right" : "left";

  return (
    <span
      className={cn("relative inline-block align-middle", className)}
      style={{ width, height }}
    >
      <svg
        ref={svgRef}
        viewBox={`0 0 ${width} ${height}`}
        width={width}
        height={height}
        role="img"
        aria-label={ariaLabel}
        className="block touch-none overflow-visible"
        onPointerMove={(e) => handlePointer(e.clientX)}
        onPointerDown={(e) => handlePointer(e.clientX)}
        onPointerLeave={() => setHoverIndex(null)}
        onFocus={() => setHoverIndex(coords.length - 1)}
        onBlur={() => setHoverIndex(null)}
        onKeyDown={(e) => {
          if (coords.length === 0) return;
          if (e.key === "ArrowLeft") {
            e.preventDefault();
            setHoverIndex((i) => Math.max(0, (i ?? coords.length - 1) - 1));
          } else if (e.key === "ArrowRight") {
            e.preventDefault();
            setHoverIndex((i) => Math.min(coords.length - 1, (i ?? coords.length - 1) + 1));
          } else if (e.key === "Escape") {
            setHoverIndex(null);
          }
        }}
        tabIndex={0}
        style={{ color }}
      >
        {fill && !flatBaseline && (
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              {/* flat-to-transparent: the only permitted gradient (imagery-plan A.7) */}
              <stop offset="0%" stopColor="currentColor" stopOpacity="0.16" />
              <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
            </linearGradient>
          </defs>
        )}

        {fill && !flatBaseline && areaPath && (
          <path d={areaPath} fill={`url(#${gradientId})`} stroke="none" />
        )}

        {linePath && (
          <SparkLine
            d={linePath}
            flatBaseline={flatBaseline}
          />
        )}

        {/* crosshair + marker at the active point */}
        {active && !flatBaseline && (
          <g>
            <line
              x1={active.x}
              y1={PAD}
              x2={active.x}
              y2={height - PAD}
              stroke="currentColor"
              strokeWidth="0.75"
              opacity="0.45"
            />
            <circle cx={active.x} cy={active.y} r="2" fill="currentColor" />
          </g>
        )}
      </svg>

      {/* Stamped mono tooltip: dark-panel ground, 1px grid border, no glow. */}
      {active && !flatBaseline && tooltipText && (
        <span
          role="status"
          className={cn(
            "pointer-events-none absolute z-20 -top-[1.9rem]",
            "whitespace-nowrap rounded-[2px] border px-1.5 py-0.5",
            "font-mono text-[0.625rem] leading-none",
            // dark-surface tooltip; on a light surface the same vars resolve to paper
            "border-dk-grid bg-dk-panel text-dk-text",
          )}
          style={
            tooltipAlign === "right"
              ? { right: `${100 - tooltipLeftPct}%` }
              : { left: `${tooltipLeftPct}%` }
          }
        >
          {tooltipText}
        </span>
      )}
    </span>
  );
}
