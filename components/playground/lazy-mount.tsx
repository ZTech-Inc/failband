"use client";

// components/playground/lazy-mount.tsx
//
// Mounts heavy client children only once the region scrolls near the viewport,
// so the light page shell (header, honesty note, legend) paints before the two
// instrument state machines boot (motion-plan performance budget). A reserved
// min-height placeholder prevents layout shift; the placeholder reads as a
// quiet stamped panel, not a blank gap.

import * as React from "react";
import { useMounted } from "@/lib/use-mounted";

export function LazyMount({
  children,
  minHeight = 480,
  label,
}: {
  children: React.ReactNode;
  minHeight?: number;
  label?: string;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  // clientReady: false on the server and first client paint (server snapshot),
  // true on the next client render. This is the hydration-safe gate that tells
  // us the IntersectionObserver can safely run.
  const clientReady = useMounted();
  // intersected tracks whether the element has scrolled into view.
  const [intersected, setIntersected] = React.useState(false);

  React.useEffect(() => {
    if (!clientReady || intersected) return;
    // If IntersectionObserver is unavailable (very old engine), mount immediately.
    if (typeof IntersectionObserver === "undefined") {
      const rafId = requestAnimationFrame(() => setIntersected(true));
      return () => cancelAnimationFrame(rafId);
    }
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setIntersected(true);
          io.disconnect();
        }
      },
      { rootMargin: "200px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [clientReady, intersected]);

  const mounted = clientReady && intersected;

  return (
    <div ref={ref} style={mounted ? undefined : { minHeight }}>
      {mounted ? (
        children
      ) : (
        <div
          className="flex items-center justify-center rounded-[6px] border border-dashed border-[var(--color-rule)] bg-[var(--color-paper-1)]"
          style={{ minHeight }}
          aria-hidden="true"
        >
          <span className="font-[var(--font-archivo)] text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-[var(--color-muted)]">
            {label ?? "Instrument loading"}
          </span>
        </div>
      )}
    </div>
  );
}
