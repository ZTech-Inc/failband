"use client";

import { useSyncExternalStore } from "react";

// useMounted: returns false on the server (and on the very first client paint),
// true on every subsequent client render. Uses useSyncExternalStore so React
// can track the server/client snapshot boundary without a setState-in-effect.
//
// Server snapshot: always false (nothing is mounted on the server).
// Client snapshot: always true (the store never changes; subscribing is a no-op).
// This produces the correct SSR-safe behavior: the server and first client paint
// both render the settled static markup, then React re-renders with mounted=true
// and the animation layer starts.

const subscribe = () => () => {};

export function useMounted(): boolean {
  return useSyncExternalStore(subscribe, () => true, () => false);
}
