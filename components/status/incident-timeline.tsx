import * as React from "react";
import { cn } from "@/lib/utils";
import type { Incident, Provider, ProviderStatus } from "@/lib/data/types";
import { StatusGlyph } from "@/components/operator/status-pill";
import { fmtIncidentTime, fmtDuration } from "./format";

// IncidentTimeline: a reverse-chronological ruled list of honest incident entries
// (briefs/status.md section 5.4). mono timestamps, a stamped severity tag (glyph + label),
// and a plain one-to-two-line procedural description. The OPEN incident(s) at the top name
// the exact provider(s) the table shows degraded/ejected and describe the reroute, so the
// table and the timeline are one story. Resolved incidents follow with honest durations.

// Severity -> the glyph state + signal class. RESOLVED reads as a healthy (recovered) stamp.
const SEV: Record<
  Incident["severity"],
  { status: ProviderStatus; label: string; cls: string }
> = {
  DEGRADED: { status: "degraded", label: "DEGRADED", cls: "text-signal-amber" },
  EJECTED: { status: "ejected", label: "EJECTED", cls: "text-signal-red" },
  PROBING: { status: "probing", label: "PROBING", cls: "text-signal-info" },
  RESOLVED: { status: "healthy", label: "RESOLVED", cls: "text-signal-green" },
};

function providerName(id: string, providers: Provider[]): string {
  return providers.find((p) => p.id === id)?.name ?? id;
}

function SeverityStamp({ severity }: { severity: Incident["severity"] }) {
  const sev = SEV[severity];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-[2px] border px-2 py-1",
        "font-archivo text-[0.625rem] font-semibold uppercase tracking-[0.08em] leading-none",
        "border-current bg-dk-panel",
        sev.cls,
      )}
      role="status"
      aria-label={sev.label.charAt(0) + sev.label.slice(1).toLowerCase()}
    >
      <StatusGlyph status={sev.status} />
      <span aria-hidden="true">{sev.label}</span>
    </span>
  );
}

function IncidentRow({
  incident,
  providers,
}: {
  incident: Incident;
  providers: Provider[];
}) {
  const open = incident.resolvedAt === null;
  return (
    <li
      className={cn(
        "grid grid-cols-1 gap-x-5 gap-y-2 border-t border-dk-grid px-4 py-3.5",
        "sm:grid-cols-[8.5rem_auto]",
        open && "bg-dk-panel/40",
      )}
    >
      {/* Left rail: stamp + timing */}
      <div className="flex flex-col gap-1.5">
        <SeverityStamp severity={incident.severity} />
        <div className="flex flex-col gap-0.5">
          <span className="font-mono text-[0.6875rem] leading-tight text-dk-muted">
            {fmtIncidentTime(incident.startedAt)}
          </span>
          <span className="font-mono text-[0.625rem] leading-tight text-dk-muted">
            {open ? (
              <span className="text-signal-info">OPEN</span>
            ) : (
              <>dur {fmtDuration(incident.startedAt, incident.resolvedAt)}</>
            )}
          </span>
        </div>
      </div>

      {/* Right: provider + procedural summary */}
      <div className="flex flex-col gap-1">
        <span className="font-mono text-[0.75rem] leading-none text-dk-text">
          {providerName(incident.provider, providers)}
        </span>
        <p className="font-mono text-[0.75rem] leading-relaxed text-dk-muted">
          {incident.summary}
        </p>
      </div>
    </li>
  );
}

export function IncidentTimeline({
  incidents,
  providers,
}: {
  incidents: Incident[];
  providers: Provider[];
}) {
  // Reverse-chronological, open first (the adapter already returns this order, but enforce it
  // here so the panel is correct regardless of source).
  const ordered = React.useMemo(
    () =>
      [...incidents].sort((a, b) => {
        const aOpen = a.resolvedAt === null ? 1 : 0;
        const bOpen = b.resolvedAt === null ? 1 : 0;
        if (aOpen !== bOpen) return bOpen - aOpen;
        return b.startedAt.localeCompare(a.startedAt);
      }),
    [incidents],
  );

  const openCount = ordered.filter((i) => i.resolvedAt === null).length;

  return (
    <section aria-label="Incident timeline">
      <div className="flex items-center justify-between px-4 pt-5 pb-2">
        <h2 className="font-archivo text-[0.8125rem] font-semibold uppercase tracking-[0.08em] text-dk-text">
          Incident timeline
        </h2>
        <span className="font-mono text-[0.6875rem] text-dk-muted">
          {openCount > 0 ? (
            <span className="text-signal-amber">{openCount} open</span>
          ) : (
            "all resolved"
          )}
        </span>
      </div>

      {ordered.length === 0 ? (
        <p className="border-t border-dk-grid px-4 py-6 font-mono text-[0.75rem] text-dk-muted">
          No incidents recorded in this window. The band has served without an
          eject or a sustained degrade.
        </p>
      ) : (
        <ul role="list" className="flex flex-col">
          {ordered.map((inc) => (
            <IncidentRow key={inc.id} incident={inc} providers={providers} />
          ))}
        </ul>
      )}
    </section>
  );
}
