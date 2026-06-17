import type { Metadata } from "next";
import Link from "next/link";
import { NavBar } from "@/components/ui/nav-bar";
import { Footer } from "@/components/ui/footer";
import { getAdapter } from "@/lib/data";
import { flattenNav, navItemHref } from "@/components/docs/docs-model";

export const metadata: Metadata = {
  title: "Page not in the band - Failband Docs",
  description: "That documentation page is not here. Here is how to get where you meant to go.",
};

// The docs content-not-found state (briefs/docs.md state 9): a calm, in-voice page
// rendered inside the docs chrome (the nav persists), styled like an honest
// incident entry rather than a bare framework 404. It says what happened and what
// to do, and links to the index and the nearest real pages.
export default async function DocsNotFound() {
  const groups = await getAdapter().listDocNav();
  const pages = flattenNav(groups).filter((p) => !p.inProgress);

  return (
    <>
      <NavBar activeLabel="Docs" />
      <main className="flex-1 border-t border-[var(--color-rule)]">
        <div className="mx-auto w-full max-w-[48rem] px-[clamp(1rem,5vw,4rem)] py-[var(--space-3)]">
          {/* Stamped EJECTED-style severity tag (glyph + label, not color alone). */}
          <span
            className="inline-flex items-center gap-1.5 rounded-[2px] border border-[var(--color-signal-red)] px-2 py-1 text-[var(--color-signal-red)]"
            role="status"
            aria-label="Not found"
          >
            <svg viewBox="0 0 12 12" className="size-[10px]" aria-hidden="true">
              <rect x="1.4" y="1.4" width="9.2" height="9.2" fill="none" stroke="currentColor" strokeWidth="1.3" />
              <path d="M3.7 3.7 L8.3 8.3 M8.3 3.7 L3.7 8.3" stroke="currentColor" strokeWidth="1.3" />
            </svg>
            <span className="font-[var(--font-archivo)] text-[0.625rem] font-semibold uppercase tracking-[0.08em]">
              Not found
            </span>
          </span>

          <h1 className="mt-4 font-[var(--font-archivo)] text-[var(--text-headline)] font-bold leading-tight tracking-[-0.01em] text-[var(--color-ink-strong)]">
            That page is not in the band.
          </h1>
          <p className="mt-4 max-w-[64ch] font-serif text-[var(--text-body)] leading-[1.65] text-[var(--color-ink)]">
            The documentation page you asked for does not exist, or it moved. Nothing
            is broken; the rest of the handbook is right here. Start from the overview,
            or jump straight to one of the pages below.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/docs"
              className="btn-press btn-press-primary"
              data-variant="primary"
            >
              Docs overview
            </Link>
            <Link
              href="/docs/quickstart"
              className="btn-press btn-press-secondary"
              data-variant="secondary"
            >
              Quickstart
            </Link>
          </div>

          <div className="mt-8 border-t border-[var(--color-rule)] pt-5">
            <p className="font-[var(--font-archivo)] text-[0.625rem] font-semibold uppercase tracking-[0.1em] text-[var(--color-muted)]">
              Pages that exist
            </p>
            <ul className="mt-3 grid grid-cols-1 gap-px sm:grid-cols-2">
              {pages.map((p) => (
                <li key={p.slug}>
                  <Link
                    href={navItemHref(p.slug)}
                    className="block rounded-[2px] px-1 py-2 font-[var(--font-archivo)] text-[0.875rem] link-underline-draw"
                  >
                    {p.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
