"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

// EndpointUrl: the concrete artifact in the intro band (briefs/gateway.md section
// 5.1, 7). The "one URL" claim shown not told: the endpoint host in mono with a
// copy affordance. Clicking copies the raw URL and shows a brief in-voice "copied"
// acknowledgement (the copy-confirm micro-state, motion-plan 5.1), consistent with
// the site's copyable-code grammar. Keyboard-operable, 44px target, reduced-motion
// shows the swap instantly.

export function EndpointUrl({
  url,
  className,
}: {
  url: string;
  className?: string;
}) {
  const [copied, setCopied] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard blocked: leave the label as-is rather than a silent lie.
      // The URL is selectable in the code element, so the reader can copy by hand.
    }
  }

  return (
    <div
      className={cn(
        "inline-flex max-w-full items-stretch overflow-hidden rounded-[4px] border border-[var(--color-rule)] bg-[var(--color-paper-1)]",
        className,
      )}
    >
      <code className="flex min-w-0 items-center overflow-x-auto px-3 py-2.5 font-mono text-[0.8125rem] leading-none text-[var(--color-ink-strong)]">
        {url}
      </code>
      <button
        type="button"
        onClick={handleCopy}
        className="copy-press shrink-0 border-l border-[var(--color-rule)]"
        aria-label={copied ? "Endpoint URL copied" : "Copy the endpoint URL"}
      >
        <span aria-hidden>{copied ? "COPIED" : "COPY"}</span>
        {/* polite announcement for assistive tech */}
        <span className="sr-only" aria-live="polite">
          {copied ? "Copied to clipboard" : ""}
        </span>
      </button>
    </div>
  );
}
