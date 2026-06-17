import * as React from "react";
import { NavBar } from "@/components/ui/nav-bar";
import { Footer } from "@/components/ui/footer";

// DarkSurface: the operator-surface frame for /status. Establishes the dark theme scope
// ([data-theme="dark"]) so every descendant resolves the dk-* tokens (the shared NavBar and
// Footer already invert via their dark: variants), and fills the viewport with the dark
// ground so no warm-paper body background bleeds at the edges. This is the DARK operator
// console; there is no user-facing theme toggle (client-decisions section 4).

export function DarkSurface({ children }: { children: React.ReactNode }) {
  return (
    <div
      data-theme="dark"
      className="flex min-h-dvh flex-1 flex-col bg-dk-ground text-dk-text"
    >
      <NavBar activeLabel="Status" />
      <main className="flex flex-1 flex-col">{children}</main>
      <Footer />
    </div>
  );
}
