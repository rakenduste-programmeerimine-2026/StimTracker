import { describe, expect, it } from "vitest";
import { startOfLocalDay, summarizeToday, todaysIntakes } from "@/lib/intake/today";
import type { Intake } from "@/lib/intake/types";

const at = (h: number, m = 0, day = 25) => new Date(2026, 10, day, h, m);
const intake = (id: string, substance: Intake["substance"], amountMg: number, takenAt: Date): Intake => ({
  id,
  substance,
  amountMg,
  takenAt: takenAt.toISOString(),
  label: id,
});

describe("startOfLocalDay", () => {
  it("returns local midnight", () => {
    expect(startOfLocalDay(at(15, 42))).toEqual(new Date(2026, 10, 25, 0, 0));
  });
});

describe("todaysIntakes", () => {
  const all = [
    intake("yesterday", "caffeine", 95, at(23, 30, 24)),
    intake("morning", "caffeine", 63, at(8)),
    intake("noon", "nicotine", 3, at(12)),
    intake("later", "caffeine", 95, at(18)),
  ];

  it("keeps only today's intakes up to now, newest first", () => {
    expect(todaysIntakes(all, at(15)).map((i) => i.id)).toEqual(["noon", "morning"]);
  });

  it("includes an intake taken exactly at midnight", () => {
    const midnight = intake("midnight", "caffeine", 10, at(0));
    expect(todaysIntakes([midnight], at(1)).map((i) => i.id)).toEqual(["midnight"]);
  });
});

describe("summarizeToday", () => {
  it("returns caffeine and nicotine even with no intakes", () => {
    expect(summarizeToday([], at(12))).toEqual([
      { substance: "caffeine", count: 0, takenMg: 0, remainingMg: 0, remainingShare: null, carriedMg: 0 },
      { substance: "nicotine", count: 0, takenMg: 0, remainingMg: 0, remainingShare: null, carriedMg: 0 },
    ]);
  });

  it("estimates what is left of today's doses", () => {
    const summary = summarizeToday([intake("a", "caffeine", 160, at(10)), intake("b", "nicotine", 4, at(13))], at(15));
    const [caffeine, nicotine] = summary;
    expect(caffeine.count).toBe(1);
    expect(caffeine.takenMg).toBe(160);
    expect(caffeine.remainingMg).toBeCloseTo(80); // 5 h = one caffeine half-life
    expect(nicotine.remainingMg).toBeCloseTo(2); // 2 h = one nicotine half-life
  });

  it("keeps yesterday's late coffee in the body after midnight", () => {
    // 200 mg at 23:00, at 00:30 1.5 h later: 200 * 0.5^(1.5/5) = 162 mg
    const [caffeine] = summarizeToday([intake("late", "caffeine", 200, at(23, 0, 24))], at(0, 30));
    expect(caffeine.count).toBe(0);
    expect(caffeine.takenMg).toBe(0);
    expect(caffeine.remainingMg).toBeCloseTo(162.45, 1);
    expect(caffeine.carriedMg).toBeCloseTo(162.45, 1);
    // Compared to what was in the body at midnight (174 mg)
    expect(caffeine.remainingShare).toBeCloseTo(0.5 ** (0.5 / 5), 3);
  });

  it("adds today's doses to what was left over", () => {
    const [caffeine] = summarizeToday(
      [intake("late", "caffeine", 200, at(23, 0, 24)), intake("morning", "caffeine", 95, at(8))],
      at(8),
    );
    expect(caffeine.count).toBe(1);
    expect(caffeine.takenMg).toBe(95);
    expect(caffeine.remainingMg).toBeCloseTo(95 + 200 * 0.5 ** (9 / 5), 1);
  });

  it("ignores crumbs from long ago", () => {
    const [caffeine] = summarizeToday([intake("old", "caffeine", 5, at(6, 0, 24))], at(12));
    expect(caffeine.carriedMg).toBe(0);
    expect(caffeine.remainingShare).toBeNull();
  });
});
