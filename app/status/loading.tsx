import { DarkSurface } from "@/components/status/dark-surface";
import { ConsoleSkeleton } from "@/components/status/console-skeleton";

// Route-level loading fallback for /status: the dark console skeleton (briefs/status.md 6.1).
// Shown while the server component reads the band's health snapshot. Static (no shimmer),
// reduced-motion safe, with no layout shift when the populated board replaces it.
export default function StatusLoading() {
  return (
    <DarkSurface>
      <ConsoleSkeleton />
    </DarkSurface>
  );
}
