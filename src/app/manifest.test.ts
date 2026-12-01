import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import manifest from "./manifest";

describe("manifest", () => {
  it("opens the app full screen from the home screen", () => {
    const m = manifest();
    expect(m.name).toBe("StimTracker");
    expect(m.start_url).toBe("/");
    expect(m.display).toBe("standalone");
  });

  it("points only at icons that exist", () => {
    const icons = manifest().icons ?? [];
    expect(icons.length).toBeGreaterThan(0);
    for (const icon of icons) {
      expect(existsSync(path.join(process.cwd(), "public", icon.src))).toBe(true);
    }
  });

  it("has a maskable icon for Android", () => {
    expect(manifest().icons?.some((icon) => icon.purpose === "maskable")).toBe(true);
  });
});
