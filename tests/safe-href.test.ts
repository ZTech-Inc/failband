// tests/safe-href.test.ts
// Unit tests for lib/safe-href.ts

import { describe, it, expect } from "vitest";
import { safeHref } from "../lib/safe-href";

describe("safeHref - accepted schemes and forms", () => {
  it("accepts https:// URLs", () => {
    expect(safeHref("https://example.com")).toBe("https://example.com");
  });

  it("accepts http:// URLs", () => {
    expect(safeHref("http://example.com/path")).toBe("http://example.com/path");
  });

  it("accepts mailto: links", () => {
    expect(safeHref("mailto:hi@example.com")).toBe("mailto:hi@example.com");
  });

  it("accepts root-relative paths starting with /", () => {
    expect(safeHref("/about")).toBe("/about");
  });

  it("accepts anchor fragments starting with #", () => {
    expect(safeHref("#section-1")).toBe("#section-1");
  });

  it("accepts relative paths starting with ./", () => {
    expect(safeHref("./image.png")).toBe("./image.png");
  });

  it("accepts parent-relative paths starting with ../", () => {
    expect(safeHref("../other/page")).toBe("../other/page");
  });

  it("trims leading and trailing whitespace before checking", () => {
    expect(safeHref("  https://example.com  ")).toBe("https://example.com");
  });

  it("accepts a complex https URL with query and fragment", () => {
    expect(safeHref("https://docs.example.com/api?v=2#methods")).toBe(
      "https://docs.example.com/api?v=2#methods"
    );
  });
});

describe("safeHref - rejected schemes", () => {
  it("rejects javascript: (XSS vector)", () => {
    expect(safeHref("javascript:alert(1)")).toBeNull();
  });

  it("rejects javascript: with uppercase", () => {
    expect(safeHref("JAVASCRIPT:alert(1)")).toBeNull();
  });

  it("rejects data: URIs", () => {
    expect(safeHref("data:text/html,<h1>hi</h1>")).toBeNull();
  });

  it("rejects vbscript:", () => {
    expect(safeHref("vbscript:MsgBox(1)")).toBeNull();
  });

  it("rejects file: scheme", () => {
    expect(safeHref("file:///etc/passwd")).toBeNull();
  });

  it("rejects ftp: scheme (not on allowlist)", () => {
    expect(safeHref("ftp://example.com/file")).toBeNull();
  });

  it("rejects bare non-URL strings that are not recognizable relative paths", () => {
    expect(safeHref("not a url at all")).toBeNull();
  });

  it("rejects empty string", () => {
    expect(safeHref("")).toBeNull();
  });
});
