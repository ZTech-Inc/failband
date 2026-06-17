import type { Metadata } from "next";
import { getAdapter } from "@/lib/data";
import { DarkSurface } from "@/components/status/dark-surface";
import { StatusConsole } from "@/components/status/status-console";
import { ConsoleEmpty, ConsoleError } from "@/components/status/console-states";

export const metadata: Metadata = {
  title: "Status, Failband band",
  description:
    "The live operator console for the Failband failover band: per-provider health, composite uptime (honest 99.9x, never 100), p50 and p99 latency, RPS, 429-rate, and an honest incident timeline.",
};

// The status console reads a live snapshot, so it is always rendered fresh.
export const dynamic = "force-dynamic";

export default async function StatusPage() {
  const adapter = getAdapter();

  // Read the band's health snapshot. If the feed cannot be read, render the in-voice error
  // state inside the console chrome (the status page failing is itself an incident).
  let providers;
  let health;
  let incidents;
  try {
    [providers, health, incidents] = await Promise.all([
      adapter.listProviders(),
      adapter.getBandHealth(),
      adapter.listIncidents(),
    ]);
  } catch {
    return (
      <DarkSurface>
        <ConsoleError />
      </DarkSurface>
    );
  }

  // Defensive empty state: a fresh band with no providers configured.
  if (!providers || providers.length === 0) {
    return (
      <DarkSurface>
        <ConsoleEmpty />
      </DarkSurface>
    );
  }

  return (
    <DarkSurface>
      <StatusConsole
        providers={providers}
        health={health}
        incidents={incidents}
      />
    </DarkSurface>
  );
}
