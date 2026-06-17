import * as React from "react";
import Link from "next/link";
import { ConsoleShell } from "./console-shell";
import { StatusGlyph } from "@/components/operator/status-pill";
import { RetryButton } from "./retry-button";

// The empty and error states for the status console. Both keep the console chrome (header +
// legend) so the page still reads as the status console (briefs/status.md section 6).

// ---- Empty state (acknowledge / value / action) ----
// On the live site the band is always populated; this is primarily a defensive/adapter state.
export function ConsoleEmpty() {
  return (
    <ConsoleShell lastUpdatedLabel="no band configured">
      <div className="flex flex-col items-start gap-4 px-4 py-12 sm:px-8">
        <span className="inline-flex items-center gap-1.5 rounded-[2px] border border-current bg-dk-panel px-2 py-1 font-archivo text-[0.625rem] font-semibold uppercase tracking-[0.08em] leading-none text-signal-info">
          <StatusGlyph status="probing" />
          <span aria-hidden="true">No band</span>
        </span>

        <div className="flex max-w-[52ch] flex-col gap-2">
          <h2 className="font-archivo text-[1.125rem] font-semibold leading-tight text-dk-text">
            No providers in this band yet.
          </h2>
          <p className="font-mono text-[0.8125rem] leading-relaxed text-dk-muted">
            The status console watches every provider in a band for health,
            latency, and 429-rate, and shows the composite uptime. Add a provider
            and its health starts reporting here.
          </p>
        </div>

        <Link
          href="/docs/quickstart"
          className="link-underline-draw font-archivo text-[0.8125rem] font-medium text-brick"
        >
          Define a band in the docs
        </Link>
      </div>
    </ConsoleShell>
  );
}

// ---- Error state (what / why / fix) ----
// The status page failing is itself an incident, and reads like one: a stamped EJECTED-style
// severity tag, an honest diagnostic, and a Retry. Not a generic error toast.
export function ConsoleError() {
  return (
    <ConsoleShell lastUpdatedLabel="feed unavailable">
      <div className="flex flex-col items-start gap-4 px-4 py-12 sm:px-8">
        <span className="inline-flex items-center gap-1.5 rounded-[2px] border border-current bg-dk-panel px-2 py-1 font-archivo text-[0.625rem] font-semibold uppercase tracking-[0.08em] leading-none text-signal-red">
          <StatusGlyph status="ejected" />
          <span aria-hidden="true">Feed down</span>
        </span>

        <div className="flex max-w-[54ch] flex-col gap-2">
          <h2 className="font-archivo text-[1.125rem] font-semibold leading-tight text-dk-text">
            The status feed is unavailable.
          </h2>
          <p className="font-mono text-[0.8125rem] leading-relaxed text-dk-muted">
            The console could not read the band&apos;s health snapshot. The band
            itself may still be serving traffic; this is the reporting surface
            failing, not necessarily the providers. Retry, or check the Gateway
            status.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <RetryButton />
          <Link
            href="/gateway"
            className="link-underline-draw font-archivo text-[0.8125rem] font-medium text-brick"
          >
            Check the Gateway status
          </Link>
        </div>
      </div>
    </ConsoleShell>
  );
}
