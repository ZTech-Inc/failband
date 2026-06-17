// lib/motion.ts
//
// The runtime bridge between the DESIGN.md / globals.css motion TOKENS and the
// GSAP timelines (motion-plan section 0: "GSAP code reads these at runtime via
// getComputedStyle ... so the timelines and the CSS never disagree").
//
// Two jobs:
//   1. read a motion token (duration in ms, easing as a cubic-bezier string)
//      off :root at runtime;
//   2. turn the easing token into a GSAP-usable ease. GSAP core's parseEase does
//      NOT understand a raw `cubic-bezier(...)` string, so we parse the four
//      control points and build an equivalent CustomEase (bundled free in GSAP
//      3.15). That makes the relay/needle/rise curves in a GSAP tween IDENTICAL
//      to the same-named CSS transition curve.
//
// Everything is browser-only (reads getComputedStyle). The signature/home GSAP
// components are all "use client", so that is always safe at call time; the
// helpers also guard SSR by falling back to the committed token defaults.

import { gsap } from "gsap";
import { CustomEase } from "gsap/CustomEase";

gsap.registerPlugin(CustomEase);

/** The motion token names this project exposes on :root (globals.css section 0). */
export type DurationToken =
  | "--dur-instant"
  | "--dur-flip-fast"
  | "--dur-flip"
  | "--dur-flip-slow"
  | "--dur-rise"
  | "--dur-settle"
  | "--dur-load-step"
  | "--dur-load-total";

export type EaseToken = "--ease-relay" | "--ease-needle" | "--ease-rise" | "--ease-rule";

/** Committed fallbacks (mirror globals.css), used if getComputedStyle is unavailable. */
const DURATION_FALLBACK_MS: Record<DurationToken, number> = {
  "--dur-instant": 90,
  "--dur-flip-fast": 120,
  "--dur-flip": 200,
  "--dur-flip-slow": 260,
  "--dur-rise": 420,
  "--dur-settle": 520,
  "--dur-load-step": 300,
  "--dur-load-total": 600,
};

const EASE_FALLBACK: Record<EaseToken, [number, number, number, number]> = {
  "--ease-relay": [0.2, 0, 0, 1],
  "--ease-needle": [0.16, 0.84, 0.3, 1],
  "--ease-rise": [0.22, 1, 0.36, 1],
  "--ease-rule": [0.2, 0, 0, 1],
};

const STAGGER_RELAY_FALLBACK_MS = 60;

function rootStyle(): CSSStyleDeclaration | null {
  if (typeof window === "undefined" || typeof getComputedStyle === "undefined") return null;
  return getComputedStyle(document.documentElement);
}

function readVar(name: string): string {
  const s = rootStyle();
  return s ? s.getPropertyValue(name).trim() : "";
}

/** Parse a CSS time token ("300ms" / "0.3s") to seconds (GSAP's unit). */
function msStringToSeconds(value: string): number | null {
  const m = value.match(/^([\d.]+)\s*(ms|s)?$/);
  if (!m) return null;
  const n = Number(m[1]);
  if (!Number.isFinite(n)) return null;
  return m[2] === "s" ? n : n / 1000;
}

/** A motion-token duration in SECONDS (GSAP unit), token-bound, never hardcoded. */
export function durSec(token: DurationToken): number {
  const parsed = msStringToSeconds(readVar(token));
  if (parsed !== null) return parsed;
  return DURATION_FALLBACK_MS[token] / 1000;
}

/** The page-load stagger token in seconds. */
export function staggerSec(): number {
  const parsed = msStringToSeconds(readVar("--stagger-relay"));
  if (parsed !== null) return parsed;
  return STAGGER_RELAY_FALLBACK_MS / 1000;
}

/** Committed pixel-distance token fallbacks (mirror globals.css). */
const PX_FALLBACK: Record<string, number> = {
  "--settle-y": 8,
  "--rise-y": 16,
};

/** A pixel-distance motion token as a NUMBER (GSAP transform unit), token-bound. */
export function pxToken(name: "--settle-y" | "--rise-y"): number {
  const raw = readVar(name);
  const m = raw.match(/^([\d.]+)\s*px$/);
  if (m) {
    const n = Number(m[1]);
    if (Number.isFinite(n)) return n;
  }
  return PX_FALLBACK[name];
}

/** Parse the four control points out of a `cubic-bezier(x1, y1, x2, y2)` string. */
function parseCubicBezier(value: string): [number, number, number, number] | null {
  const m = value.match(/cubic-bezier\(\s*([\d.-]+)\s*,\s*([\d.-]+)\s*,\s*([\d.-]+)\s*,\s*([\d.-]+)\s*\)/i);
  if (!m) return null;
  const pts = [Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4])] as [number, number, number, number];
  if (pts.some((n) => !Number.isFinite(n))) return null;
  return pts;
}

// Cache the built CustomEase per token so we register each curve only once.
const easeCache = new Map<EaseToken, string>();

/**
 * A GSAP ease bound to a DESIGN.md easing token. Returns the CustomEase id
 * string (GSAP resolves it by name in tweens). Built from the live CSS var so
 * the GSAP curve equals the CSS transition curve of the same token name.
 */
export function ease(token: EaseToken): string {
  const cached = easeCache.get(token);
  if (cached) return cached;

  const pts = parseCubicBezier(readVar(token)) ?? EASE_FALLBACK[token];
  const [x1, y1, x2, y2] = pts;
  const id = `fb-ease${token.replace("--ease", "")}`; // fb-ease-relay, fb-ease-needle, ...
  // A cubic-bezier(x1,y1,x2,y2) maps exactly to the SVG cubic path
  // M0,0 C x1,y1 x2,y2 1,1, which CustomEase consumes verbatim.
  CustomEase.create(id, `M0,0 C${x1},${y1} ${x2},${y2} 1,1`);
  easeCache.set(token, id);
  return id;
}

/**
 * True when the user asked for reduced motion. GSAP timelines should still be
 * gated with gsap.matchMedia (so they revert on a media-query change), but this
 * is handy for one-off guards and for choosing instant end-states.
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** The matchMedia query string GSAP uses to build motion only for non-reduced users. */
export const NO_PREFERENCE = "(prefers-reduced-motion: no-preference)";
