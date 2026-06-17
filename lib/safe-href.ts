// lib/safe-href.ts
//
// Allowlist-based href sanitizer for inline prose link renderers (blog-prose.tsx,
// doc-inline.tsx). Accepts only safe schemes and relative paths; rejects javascript:,
// data:, vbscript:, and any other unlisted scheme by returning null. Callers must
// render the link text as plain text when the return value is null.
//
// Allowed:
//   - https:      external web links
//   - http:       external web links (legacy; still common in cited sources)
//   - mailto:     email links
//   - /           relative paths (internal routes)
//   - #           anchor fragments (same-page)
//   - ./  ../     relative file paths (for potential future use in docs)

const ALLOWED_PROTOCOLS = new Set(["https:", "http:", "mailto:"]);

/**
 * Returns the href unchanged if it is safe to use in an anchor, or null if
 * the scheme is not on the allowlist and the href is not a relative reference.
 */
export function safeHref(href: string): string | null {
  const trimmed = href.trim();
  // Relative references: /, #, ./, ../ are all safe (no scheme to exploit).
  if (
    trimmed.startsWith("/") ||
    trimmed.startsWith("#") ||
    trimmed.startsWith("./") ||
    trimmed.startsWith("../")
  ) {
    return trimmed;
  }
  // For anything else, extract the scheme and check the allowlist.
  // URL.canParse is available in Node 18.17+ and modern browsers; fall back to
  // a try/catch for older environments.
  try {
    const url = new URL(trimmed);
    if (ALLOWED_PROTOCOLS.has(url.protocol)) {
      return trimmed;
    }
    return null;
  } catch {
    // Not a valid absolute URL and not a recognized relative form: reject.
    return null;
  }
}
