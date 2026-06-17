"use client";

// components/ui/reveal.tsx
//
// Shared scroll-reveal primitives for the whole app. Consolidates the identical
// "rise + fade once on scroll" pattern that was duplicated in:
//   - components/library/reveal.tsx (SectionRise, CapabilityReveal, ClosingBandReveal)
//   - components/gateway/section-rise.tsx (SectionRise, SectionRiseGroup)
//   - components/pricing/price-rise.tsx (PriceRise)
//   - components/about/about-rise.tsx (AboutRise)
//   - components/blog/blog-masthead.tsx (BlogMasthead, via m.header)
//   - components/blog/diagram-reveal.tsx (DiagramReveal)
//
// Every variant uses: translateY(16px) to 0, opacity 0 to 1, ease-out-quint
// (--ease-rise), 420ms (--dur-rise), whileInView once. Reduced-motion is handled
// globally by the MotionConfig reducedMotion="user" in components/motion-provider.tsx;
// no per-component wiring needed here.
//
// API:
//   <Reveal>                      single block rise
//   <Reveal delay={0.06}>         single block with explicit delay offset
//   <Reveal index={2}>            stagger shorthand: delay = index * 60ms
//   <Reveal as="header">          render as a different HTML tag
//   <Reveal as="article" ...>
//   <RevealGroup>                 variant-based stagger container (children as m.*
//     <Reveal variant>            must be wrapped <Reveal> with no own viewport)
//   </RevealGroup>
//   <RevealGroup stagger={0.06}>

import * as React from "react";
import { m } from "framer-motion";
import { cn } from "@/lib/utils";

// Motion token literals (mirror :root in globals.css exactly).
const RISE_Y = 16; // --rise-y: 16px
const DUR_RISE = 0.42; // --dur-rise: 420ms
const EASE_RISE = [0.22, 1, 0.36, 1] as const; // --ease-rise: ease-out-quint
const STAGGER_RELAY = 0.06; // --stagger-relay: 60ms

// Shared rise variants for use in RevealGroup (variant mode). The `visible`
// state includes the transition so stagger children animate correctly without
// needing a separate per-element transition prop.
export const riseVariants = {
  hidden: { opacity: 0, y: RISE_Y },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: DUR_RISE, ease: EASE_RISE },
  },
};

// Default viewport: 12% of the element in view fires the reveal, once only.
const VIEWPORT_DEFAULT = { once: true, amount: 0.12 } as const;

// RevealGroup group viewport: slightly lower threshold (8%) so a tight cluster of
// children does not require half the grid to scroll into view before the first
// child fires. Mirrors the SectionRiseGroup / ValueProps thresholds.
const VIEWPORT_GROUP = { once: true, amount: 0.08 } as const;

// --------------------------------------------------------------------------
// Supported tag subset. Extend as needed; keep the list explicit so TypeScript
// can validate the `as` prop correctly. Only tags that the codebase actually
// uses are listed.
// --------------------------------------------------------------------------
type RevealTag = "div" | "header" | "section" | "article" | "aside" | "li";

// Map from tag name to the framer-motion m.* counterpart.
const M_TAGS: Record<RevealTag, React.ElementType> = {
  div: m.div,
  header: m.header,
  section: m.section,
  article: m.article,
  aside: m.aside,
  li: m.li,
};

// --------------------------------------------------------------------------
// Reveal: single-block rise+fade on scroll.
//
// Use `delay` for an explicit time offset, OR `index` as a stagger shorthand
// (index * STAGGER_RELAY). Do not pass both; `delay` wins.
//
// Use `variant` (boolean) to opt into the RevealGroup stagger variant system
// instead of a standalone whileInView trigger. When `variant` is true, the
// component renders with `variants` only (no initial/whileInView/viewport props
// of its own) so the parent RevealGroup drives timing.
// --------------------------------------------------------------------------
interface RevealProps {
  children: React.ReactNode;
  className?: string;
  as?: RevealTag;
  /** Explicit delay offset in seconds. Takes precedence over `index`. */
  delay?: number;
  /** Stagger shorthand: delay = index * 60ms. Ignored if `delay` is provided. */
  index?: number;
  /**
   * Variant mode: the component becomes a variant child of a parent RevealGroup.
   * Omit `delay` and `index` in this mode; stagger is owned by the RevealGroup.
   */
  variant?: boolean;
}

export function Reveal({
  children,
  className,
  as = "div",
  delay,
  index,
  variant = false,
}: RevealProps) {
  const Tag = M_TAGS[as] as typeof m.div;

  const computedDelay =
    delay !== undefined
      ? delay
      : index !== undefined
        ? index * STAGGER_RELAY
        : 0;

  if (variant) {
    // Variant mode: controlled by parent RevealGroup.
    return (
      <Tag className={cn(className)} variants={riseVariants}>
        {children}
      </Tag>
    );
  }

  return (
    <Tag
      className={cn(className)}
      variants={riseVariants}
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT_DEFAULT}
      transition={{
        duration: DUR_RISE,
        ease: EASE_RISE,
        ...(computedDelay > 0 ? { delay: computedDelay } : {}),
      }}
    >
      {children}
    </Tag>
  );
}

// --------------------------------------------------------------------------
// RevealGroup: a stagger container that drives its `<Reveal variant>` children.
// The group itself triggers on scroll; children animate in sequence via
// staggerChildren without each needing their own viewport observer.
//
// The group renders a `div` by default. Pass `as` to change it.
// --------------------------------------------------------------------------
interface RevealGroupProps {
  children: React.ReactNode;
  className?: string;
  as?: RevealTag;
  /** Stagger interval in seconds. Default 60ms. */
  stagger?: number;
}

export function RevealGroup({
  children,
  className,
  as = "div",
  stagger = STAGGER_RELAY,
}: RevealGroupProps) {
  const Tag = M_TAGS[as] as typeof m.div;

  return (
    <Tag
      className={cn(className)}
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT_GROUP}
      variants={{
        visible: {
          transition: { staggerChildren: stagger },
        },
      }}
    >
      {children}
    </Tag>
  );
}
