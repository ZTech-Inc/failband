import * as React from "react";
import { cn } from "@/lib/utils";

// Section: the field-manual page section.
// Renders a vertical block with:
//   - A stamped-caps numbered eyebrow label (optional, e.g. "01" or "THE STUDIO")
//   - A ruled 1px top border separating it from the prior section
//   - Generous vertical rhythm (breathing / marketing density)
//   - An optional `as` override for semantic correctness (section, div, article...)
//
// Design canon: numbered sections in 11px tracked-caps Archivo label style;
// ruled hairline dividers (never shadow); depth from tonal ground steps.
// No padding applied to left/right; Container handles gutters.

type SectionElement = "section" | "div" | "article" | "aside";

interface SectionProps extends React.HTMLAttributes<HTMLElement> {
  /** Rendered HTML element (default: "section"). */
  as?: SectionElement;
  /** Short stamped-caps eyebrow, e.g. "01" or "FAILBAND LABS". Omit for unadorned sections. */
  eyebrow?: string;
  /** When true, renders a 1px rule above the section (default: true). */
  ruled?: boolean;
  /** When true, removes the default vertical rhythm padding (compose manually). */
  bare?: boolean;
}

function Section({
  as: Tag = "section",
  eyebrow,
  ruled = true,
  bare = false,
  className,
  children,
  ...props
}: SectionProps) {
  return (
    <Tag
      data-slot="section"
      className={cn(
        // Ruled divider above every section
        ruled && "border-t border-[var(--color-rule)]",
        // Default vertical rhythm: breathing / marketing density
        !bare && "py-[clamp(3rem,6vw,5rem)]",
        className
      )}
      {...props}
    >
      {eyebrow && (
        <p
          data-slot="section-eyebrow"
          className={cn(
            // Stamped 11px tracked-caps label style (client-decisions stamped microtype)
            "font-[var(--font-archivo)] text-[0.6875rem] font-semibold uppercase tracking-[0.1em]",
            "text-[var(--color-muted)] leading-none",
            "mb-[clamp(1rem,2.5vw,1.75rem)]"
          )}
          aria-hidden="true"
        >
          {eyebrow}
        </p>
      )}
      {children}
    </Tag>
  );
}

export { Section };
export type { SectionProps };
