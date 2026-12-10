import { afterEach, describe, expect, it } from "vitest";
import { clearRecentPicks, MAX_RECENT, readRecentPicks, RECENT_STORAGE_KEY, withPick } from "@/lib/intake/recent";

const monster = { substance: "caffeine" as const, amountMg: 160, label: "Battery" };
const pouch = { substance: "nicotine" as const, amountMg: 11, label: "Garant Extreme" };

afterEach(() => window.localStorage.clear());

describe("withPick", () => {
  it("puts the newest first and does not repeat", () => {
    const list = withPick(withPick(withPick([], monster), pouch), { ...monster, label: " battery " });
    expect(list.map((p) => p.label)).toEqual([" battery ", "Garant Extreme"]);
  });

  it("keeps only the last few", () => {
    let list = withPick([], monster);
    for (let mg = 1; mg <= MAX_RECENT + 2; mg++) list = withPick(list, { ...pouch, amountMg: mg });
    expect(list).toHaveLength(MAX_RECENT);
    expect(list[0].amountMg).toBe(MAX_RECENT + 2);
  });

  it("skips amounts that already have a preset button", () => {
    expect(withPick([], { substance: "caffeine", amountMg: 63, label: "Espresso" })).toEqual([]);
  });
});

describe("readRecentPicks", () => {
  it("reads what was saved and drops broken entries", () => {
    window.localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify([monster, { substance: "beer", amountMg: 5, label: "x" }, null]));
    expect(readRecentPicks()).toEqual([monster]);
  });

  it("copes with garbage in storage", () => {
    window.localStorage.setItem(RECENT_STORAGE_KEY, "{not json");
    expect(readRecentPicks()).toEqual([]);
  });

  it("is empty after clearing", () => {
    window.localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify([monster]));
    clearRecentPicks();
    expect(readRecentPicks()).toEqual([]);
  });
});

describe("resetIntakeStore", () => {
  it("forgets the previous user's recent amounts on this device", async () => {
    const { resetIntakeStore } = await import("@/lib/intake/store");
    window.localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify([monster]));
    resetIntakeStore();
    expect(readRecentPicks()).toEqual([]);
  });
});
