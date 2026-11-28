import { describe, expect, it } from "vitest";
import type { Intake } from "@/lib/intake/types";
import { buildWeekStats } from "@/lib/stats/useWeekStats";

const now = new Date(2026, 10, 28, 15, 0); // Saturday
const at = (day: number, hour = 9) => new Date(2026, 10, day, hour).toISOString();
const intake = (substance: Intake["substance"], amountMg: number, takenAt: string): Intake => ({
  id: `${substance}-${takenAt}`,
  substance,
  amountMg,
  takenAt,
  label: substance,
});

describe("buildWeekStats", () => {
  const intakes = [
    intake("caffeine", 200, at(22)),
    intake("caffeine", 500, at(25)),
    intake("caffeine", 100, at(28)),
    intake("nicotine", 3, at(26)),
    // The week before: 21.11 and earlier
    intake("caffeine", 400, at(20)),
    intake("caffeine", 9999, at(10)), // outside both weeks
  ];
  const stats = buildWeekStats(intakes, now, { caffeine: 400, nicotine: null });

  it("covers today and the six days before", () => {
    expect(stats.days.map((d) => d.day.getDate())).toEqual([22, 23, 24, 25, 26, 27, 28]);
  });

  it("sums the week per substance", () => {
    expect(stats.summary.caffeine).toMatchObject({ totalMg: 800, count: 3, activeDays: 3 });
    expect(stats.summary.caffeine.peak?.mg).toBe(500);
    expect(stats.summary.nicotine.totalMg).toBe(3);
  });

  it("compares with the week before", () => {
    expect(stats.change.caffeine).toEqual({ diffMg: 400, share: 1 });
    expect(stats.change.nicotine.share).toBeNull();
  });

  it("counts the days over the limit", () => {
    expect(stats.overLimit.caffeine?.overDays).toBe(1);
    expect(stats.overLimit.nicotine).toBeNull();
  });
});
