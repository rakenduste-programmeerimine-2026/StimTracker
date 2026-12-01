import { describe, expect, it } from "vitest";
import { safeNextPath } from "@/lib/auth/next";

describe("safeNextPath", () => {
  it("keeps a page of the app with its query", () => {
    expect(safeNextPath("/history")).toBe("/history");
    expect(safeNextPath("/stats?week=prev")).toBe("/stats?week=prev");
    expect(safeNextPath("/settings#password")).toBe("/settings#password");
  });

  it("goes home when there is nothing to go back to", () => {
    for (const raw of [undefined, null, "", 42, ["/history"]]) expect(safeNextPath(raw)).toBe("/");
  });

  it("never leaves the site", () => {
    for (const raw of [
      "https://evil.example",
      "//evil.example",
      "//evil.example/history",
      "/\\evil.example",
      "\\\\evil.example",
      "/\\/evil.example",
      "http:evil.example",
      "javascript:alert(1)",
      "/%0a/evil.example",
      "/\t/evil.example",
      " /history",
      "history",
    ]) {
      const path = safeNextPath(raw);
      expect(new URL(path, "https://app.example").origin, raw).toBe("https://app.example");
    }
  });

  it("does not loop back to the login page", () => {
    expect(safeNextPath("/login")).toBe("/");
    expect(safeNextPath("/login?next=/login")).toBe("/");
  });

  it("refuses very long values", () => {
    expect(safeNextPath(`/${"a".repeat(600)}`)).toBe("/");
  });

  it("normalises dot segments", () => {
    expect(safeNextPath("/history/../settings")).toBe("/settings");
  });
});
