"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { CheckGlyph, FilledDotGlyph, FilledSquareGlyph } from "./glyphs";
import type { OptionRow, ChipOption } from "./intake-config";

// components/contact/groups.tsx
//
// The two keyboard-operable group primitives the intake is built on
// (briefs/contact.md 7 keyboard model). Both are fully operable, both keep 44px
// targets, and both signal selection by a GLYPH + a filled marker, never by
// color alone (the a11y commitment).
//
//  - RadioCardGroup (tier, spend): a single-select radio group. Roving tabindex,
//    so the group is ONE tab stop; arrow keys move and select; Space/Enter
//    selects. role="radiogroup" / role="radio" / aria-checked. The selected row
//    carries a filled dot glyph + an ochre ruled boundary.
//  - ChipGroup (providers, chains, library, workload): a multi- or single-select
//    chip group built on the .chip-select affordance. Each chip is a focusable
//    toggle (role="checkbox" for multi, role="radio" for single) with a check or
//    filled-square glyph when selected. Space/Enter toggles.
//
// Reduced motion: selection/press changes are instant (the .chip-select class
// and the global backstop both collapse the inset under reduced motion).

// ---------------------------------------------------------------------------
// RadioCardGroup: single-select stamped radio-card rows (tier, spend)
// ---------------------------------------------------------------------------

export function RadioCardGroup<T extends string>({
  name,
  legend,
  options,
  value,
  onChange,
  describedById,
  invalid,
}: {
  /** A stable group name (used for ids and the radiogroup label). */
  name: string;
  /** The visually-hidden group legend (the panel title is the visible label). */
  legend: string;
  options: ReadonlyArray<OptionRow<T>>;
  value: T | null;
  onChange: (v: T) => void;
  /** id of the error message to wire via aria-describedby when invalid. */
  describedById?: string;
  invalid?: boolean;
}) {
  const refs = React.useRef<(HTMLButtonElement | null)[]>([]);

  // Roving tabindex: the selected row is tabbable; if none selected, the first.
  const tabbableIndex = React.useMemo(() => {
    const i = options.findIndex((o) => o.value === value);
    return i >= 0 ? i : 0;
  }, [options, value]);

  function moveAndSelect(delta: number, fromIndex: number) {
    const next = (fromIndex + delta + options.length) % options.length;
    onChange(options[next].value);
    refs.current[next]?.focus();
  }

  return (
    <div
      role="radiogroup"
      aria-label={legend}
      aria-describedby={invalid ? describedById : undefined}
      className="flex flex-col gap-2"
    >
      {options.map((opt, i) => {
        const selected = opt.value === value;
        return (
          <button
            key={opt.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={i === tabbableIndex ? 0 : -1}
            id={`${name}-${opt.value}`}
            onClick={() => onChange(opt.value)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown" || e.key === "ArrowRight") {
                e.preventDefault();
                moveAndSelect(1, i);
              } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
                e.preventDefault();
                moveAndSelect(-1, i);
              } else if (e.key === "Home") {
                e.preventDefault();
                onChange(options[0].value);
                refs.current[0]?.focus();
              } else if (e.key === "End") {
                e.preventDefault();
                onChange(options[options.length - 1].value);
                refs.current[options.length - 1]?.focus();
              }
            }}
            className={cn(
              "group flex w-full items-start gap-3 rounded-[2px] border px-4 py-3 text-left",
              "min-h-[44px] cursor-pointer transition-colors duration-[120ms]",
              "[transition-timing-function:cubic-bezier(0.2,0,0,1)]",
              "focus-visible:outline-2 focus-visible:outline-[var(--color-brick)] focus-visible:outline-offset-2",
              selected
                ? "border-[var(--color-brick)] bg-[var(--color-paper-1)]"
                : "border-[var(--color-rule)] bg-[var(--color-paper-0)] hover:border-[var(--color-ink)]",
            )}
          >
            {/* The selection marker: a stamped square holding a filled dot when
                selected, an empty ring outline when not. Glyph carries the state. */}
            <span
              aria-hidden="true"
              className={cn(
                "mt-0.5 inline-flex size-[18px] shrink-0 items-center justify-center rounded-[2px] border",
                selected
                  ? "border-[var(--color-brick)] text-[var(--color-brick)]"
                  : "border-[var(--color-neutral-3)] text-transparent",
              )}
            >
              <FilledDotGlyph size={9} />
            </span>

            <span className="flex min-w-0 flex-col gap-1">
              <span className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                <span
                  className={cn(
                    "font-archivo text-[0.9375rem] font-semibold leading-tight",
                    selected ? "text-[var(--color-ink-strong)]" : "text-[var(--color-ink)]",
                  )}
                >
                  {opt.label}
                </span>
                {opt.price && (
                  <span className="font-mono text-[0.8125rem] leading-none text-[var(--color-muted)]">
                    {opt.price}
                  </span>
                )}
              </span>
              <span className="font-archivo text-[0.8125rem] leading-snug text-[var(--color-muted)]">
                {opt.detail}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------
// ChipGroup: multi- or single-select stamped chips (providers, chains, library, workload)
// ---------------------------------------------------------------------------

export function ChipGroup<T extends string>({
  legend,
  options,
  selected,
  onToggle,
  mode = "multi",
  describedById,
  invalid,
}: {
  /** The visually-hidden group legend. */
  legend: string;
  options: ReadonlyArray<ChipOption<T>>;
  /** The set of selected values. For single mode this holds 0 or 1. */
  selected: ReadonlyArray<T>;
  /** Toggle a value (multi) or set it (single). */
  onToggle: (v: T) => void;
  mode?: "multi" | "single";
  describedById?: string;
  invalid?: boolean;
}) {
  const role = mode === "multi" ? "group" : "radiogroup";
  return (
    <div
      role={role}
      aria-label={legend}
      aria-describedby={invalid ? describedById : undefined}
      className="flex flex-wrap gap-2"
    >
      {options.map((opt) => {
        const isOn = selected.includes(opt.value);
        const controlRole = mode === "multi" ? "checkbox" : "radio";
        return (
          <button
            key={opt.value}
            type="button"
            role={controlRole}
            aria-checked={isOn}
            onClick={() => onToggle(opt.value)}
            onKeyDown={(e) => {
              if (e.key === " " || e.key === "Enter") {
                e.preventDefault();
                onToggle(opt.value);
              }
            }}
            // .chip-select carries the stamped affordance + the ochre selected
            // BORDER and underline RULE (both >=3:1 UI affordances) and we add the
            // explicit glyph, so selection is signaled three ways and never by
            // color alone. The label text itself stays ink-strong (12px is small
            // text, so brick-on-paper-1 at 4.21:1 would miss AA; ink-strong on
            // paper-1 is 14.3:1). This matches the TimeWindowToggle house pattern.
            className={cn("chip-select", isOn && "selected")}
            aria-label={opt.label}
          >
            <span
              aria-hidden="true"
              className={cn(
                "inline-flex items-center text-[var(--color-brick)]",
                isOn ? "opacity-100" : "opacity-0",
              )}
            >
              {mode === "multi" ? <FilledSquareGlyph size={9} /> : <CheckGlyph size={9} />}
            </span>
            <span
              className={cn(
                "text-[var(--color-ink-strong)]",
                opt.mono && "font-mono normal-case tracking-normal",
              )}
            >
              {opt.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
