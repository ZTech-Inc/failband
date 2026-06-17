import * as React from "react";
import { cn } from "@/lib/utils";

// Container: max-width + horizontal gutters for the strict engineering grid.
// Provides the two track widths specified in client-decisions:
//   - default: the standard reading/marketing column (max ~1280px)
//   - prose: the measured 65-75ch reading column for docs/blog body
//   - wide: the widened reading column (~1440px) for data-heavy surfaces
//
// Gutters are fluid: clamp(1rem, 5vw, 4rem) so the grid breathes correctly
// at narrow (~375px), mid (~834px), and wide (~1440px).
//
// Container does NOT set vertical rhythm. Section does.
// Container does NOT set background. The enclosing surface does.

interface ContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Column width track (default: "default"). */
  track?: "default" | "prose" | "wide" | "full";
}

function Container({
  track = "default",
  className,
  children,
  ...props
}: ContainerProps) {
  return (
    <div
      data-slot="container"
      className={cn(
        "mx-auto w-full",
        // Fluid horizontal gutters: vary per track
        track === "full"
          ? "px-0"
          : "px-[clamp(1rem,5vw,4rem)]",
        // Max-width per track
        track === "default" && "max-w-[80rem]",   // 1280px
        track === "prose" && "max-w-[48rem]",     // ~768px; column capped by ch in prose
        track === "wide" && "max-w-[90rem]",      // 1440px
        track === "full" && "max-w-none",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export { Container };
export type { ContainerProps };
