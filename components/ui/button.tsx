"use client";

import * as React from "react";
import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

// Failband Button: all visual properties reference DESIGN.md tokens.
// Primary: ochre (#B74B22) fill, paper-0 text, 4px radius, Archivo label style.
// Secondary: paper-0 fill, 1px ink border, Archivo label style.
// Uses .btn-press hover/press behavior (from globals.css) via the variant classnames.

const buttonVariants = cva(
  // Base: Archivo label style, 4px radius, cursor pointer, no shadow (Hairline-Not-Shadow rule)
  [
    "inline-flex items-center justify-center gap-1.5 shrink-0 whitespace-nowrap",
    "font-[var(--font-archivo)] text-[0.6875rem] font-semibold uppercase tracking-[0.06em] leading-none",
    "rounded-[4px] cursor-pointer select-none border",
    "transition-[background-color,color,border-color,transform]",
    "duration-[120ms] [transition-timing-function:cubic-bezier(0.2,0,0,1)]",
    "focus-visible:outline-2 focus-visible:outline-[var(--color-brick)] focus-visible:outline-offset-2",
    "disabled:cursor-not-allowed disabled:pointer-events-none",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  ],
  {
    variants: {
      variant: {
        // Primary CTA: ochre fill, paper-0 text; used sparingly so it stays the loudest thing.
        primary: [
          "bg-[var(--color-brick)] text-[var(--color-paper-0)] border-transparent",
          "hover:bg-[var(--color-brick-pressed)]",
          "active:translate-y-px",
          "disabled:bg-[var(--color-neutral-3)] disabled:text-[var(--color-ink)] disabled:border-transparent",
        ],
        // Secondary: quiet companion; paper-0 + 1px ink border
        secondary: [
          "bg-[var(--color-paper-0)] text-[var(--color-ink)] border-[var(--color-ink)]",
          "hover:bg-[var(--color-paper-1)]",
          "active:translate-y-px",
          "disabled:bg-[var(--color-neutral-3)] disabled:text-[var(--color-ink)] disabled:border-transparent",
        ],
        // Ghost: no background/border, used for icon buttons and close controls
        ghost: [
          "bg-transparent text-[var(--color-ink)] border-transparent",
          "hover:bg-[var(--color-paper-1)]",
          "active:translate-y-px",
          "disabled:text-[var(--color-neutral-3)]",
        ],
        // Destructive: signal-red, for genuinely destructive actions only
        destructive: [
          "bg-[var(--color-signal-red)] text-[var(--color-paper-0)] border-transparent",
          "hover:opacity-90",
          "active:translate-y-px",
          "disabled:bg-[var(--color-neutral-3)] disabled:text-[var(--color-ink)] disabled:border-transparent",
        ],
        // Link: ochre text link with underline-draw (used inside prose / UI copy)
        link: [
          "bg-transparent text-[var(--color-brick)] border-transparent",
          "underline-offset-2 hover:underline",
          "active:text-[var(--color-brick-pressed)]",
        ],
        // Default kept for shadcn compatibility; maps to primary
        default: [
          "bg-[var(--color-brick)] text-[var(--color-paper-0)] border-transparent",
          "hover:bg-[var(--color-brick-pressed)]",
          "active:translate-y-px",
          "disabled:bg-[var(--color-neutral-3)] disabled:text-[var(--color-ink)] disabled:border-transparent",
        ],
        outline: [
          "bg-[var(--color-paper-0)] text-[var(--color-ink)] border-[var(--color-ink)]",
          "hover:bg-[var(--color-paper-1)]",
          "active:translate-y-px",
          "disabled:bg-[var(--color-neutral-3)] disabled:text-[var(--color-ink)] disabled:border-transparent",
        ],
      },
      size: {
        default: "h-[42px] px-[22px] py-[12px]",
        xs: "h-[30px] px-3 py-1.5 text-[0.625rem]",
        sm: "h-[34px] px-4 py-2 text-[0.625rem]",
        lg: "h-[50px] px-7 py-[14px]",
        icon: "size-[42px] p-0",
        "icon-sm": "size-[34px] p-0",
        "icon-xs": "size-[26px] p-0",
        "icon-lg": "size-[50px] p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

function Button({
  className,
  variant,
  size,
  render,
  nativeButton,
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  // When a `render` override is supplied (e.g. render={<Link href="..." />}) the
  // rendered element is not a native <button>, so we tell Base UI to skip the
  // "nativeButton prop is true but a non-button element is rendered" check by
  // defaulting nativeButton to false. The caller can still override by passing
  // nativeButton explicitly.
  const resolvedNativeButton = nativeButton ?? (render != null ? false : undefined);
  return (
    <ButtonPrimitive
      data-slot="button"
      render={render}
      nativeButton={resolvedNativeButton}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
