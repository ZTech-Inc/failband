"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

// RetryButton: re-runs the route's server fetch (the status feed) without a full reload.
// Used by the error state. A real <button> with the .btn-press affordance; on the dark
// surface the focus ring is the light dk-text ring (set globally for [data-theme="dark"]).

export function RetryButton({ label = "Retry" }: { label?: string }) {
  const router = useRouter();
  const [pending, setPending] = React.useState(false);

  return (
    <button
      type="button"
      data-variant="primary"
      className="btn-press btn-press-primary"
      disabled={pending}
      onClick={() => {
        setPending(true);
        router.refresh();
        // Clear the pending state shortly after; refresh resolves on the next render.
        window.setTimeout(() => setPending(false), 1200);
      }}
    >
      {pending ? "Retrying..." : label}
    </button>
  );
}
