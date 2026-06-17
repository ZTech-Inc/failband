"use client";

// components/playground/provider-picker.tsx
//
// The add-provider picker. Per briefs/playground.md open-question 1, the default
// is a keyboard-operable menu, escalating to a CENTERED MODAL if it would clip.
// The control rail is dense and narrow (down to 375px) and the choice is a
// focused "pick one to add" moment, so this ships as the centered modal pattern
// (Base UI Dialog: backdrop dim, focus trap, Escape, click-outside, mobile
// sheet) rather than an anchored popover that would spill behind the header.
// Each row is a stamped equipment row with the provider's modeled stats.

import * as React from "react";
import { PlusIcon } from "lucide-react";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogBody,
} from "@/components/ui/dialog";
import type { ProviderOption } from "@/lib/playground/failover-machine";
import { seedById } from "@/lib/playground/failover-machine";
import { cn } from "@/lib/utils";

export function ProviderPicker({
  options,
  inBand,
  onAdd,
  disabled,
}: {
  options: ProviderOption[];
  inBand: Set<string>;
  onAdd: (providerId: string) => void;
  disabled?: boolean;
}) {
  const [open, setOpen] = React.useState(false);
  const available = options.filter((o) => !inBand.has(o.providerId));
  const allAdded = available.length === 0;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        disabled={disabled || allAdded}
        className={cn(
          "inline-flex h-11 w-full items-center justify-center gap-1.5",
          "rounded-[4px] border border-dashed border-[var(--color-rule)]",
          "bg-[var(--color-paper-0)] text-[var(--color-ink)]",
          "font-[var(--font-archivo)] text-[0.6875rem] font-semibold uppercase tracking-[0.06em]",
          "transition-colors duration-[120ms]",
          "hover:border-[var(--color-ink)] hover:bg-[var(--color-paper-1)]",
          "focus-visible:outline-2 focus-visible:outline-[var(--color-brick)] focus-visible:outline-offset-2",
          "disabled:cursor-not-allowed disabled:border-[var(--color-neutral-3)] disabled:text-[var(--color-muted)] disabled:pointer-events-none"
        )}
      >
        <PlusIcon className="size-3.5" aria-hidden="true" />
        {allAdded ? "All providers added" : "Add provider"}
      </DialogTrigger>

      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add a provider to the band</DialogTitle>
          <DialogDescription>
            Each provider carries its modeled block height, p50 latency, and cost per request. The router ranks them by block height, then latency, then cost.
          </DialogDescription>
        </DialogHeader>
        <DialogBody className="max-h-[60vh] overflow-y-auto px-0 py-0">
          <ul role="list" className="divide-y divide-[var(--color-rule)]">
            {available.map((o) => {
              const seed = seedById(o.providerId);
              return (
                <li key={o.providerId}>
                  <button
                    type="button"
                    onClick={() => {
                      onAdd(o.providerId);
                      // Close once the band is otherwise complete; otherwise keep
                      // open so the reader can add several in a row.
                      if (available.length <= 1) setOpen(false);
                    }}
                    className={cn(
                      "flex w-full items-center justify-between gap-4 px-6 py-3 text-left",
                      "transition-colors duration-[120ms]",
                      "hover:bg-[var(--color-paper-1)]",
                      "focus-visible:outline-2 focus-visible:outline-[var(--color-brick)] focus-visible:outline-offset-[-2px]"
                    )}
                  >
                    <span className="flex flex-col gap-0.5">
                      <span className="font-mono text-[0.875rem] text-[var(--color-ink)]">{o.nodeId}</span>
                      {seed && (
                        <span className="font-mono text-[0.6875rem] text-[var(--color-muted)]">
                          blk {seed.blockHeight.toLocaleString("en-US")} · {seed.p50Ms}ms · {seed.costNote}
                        </span>
                      )}
                    </span>
                    <span className="inline-flex items-center gap-1 font-[var(--font-archivo)] text-[0.625rem] font-semibold uppercase tracking-[0.06em] text-[var(--color-brick)]">
                      <PlusIcon className="size-3" aria-hidden="true" />
                      Add
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </DialogBody>
      </DialogContent>
    </Dialog>
  );
}
