// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { groupByDay } from "@/lib/intake/history";
import type { Intake } from "@/lib/intake/types";

// Days are local, so the tests run in a fixed zone with daylight saving.
beforeEach(() => {
  vi.stubEnv("TZ", "Europe/Tallinn");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

let next = 0;
function intake(takenAt: string, substance: Intake["substance"] = "caffeine", amountMg = 95): Intake {
  next += 1;
  return { id: `id-${next}`, substance, amountMg, takenAt, label: "Kohv" };
}

describe("groupByDay", () => {
  it("puts intakes under their local day, newest day and intake first", () => {
    const morning = intake("2026-11-25T07:00:00.000Z");
    const evening = intake("2026-11-25T18:00:00.000Z");
    const yesterday = intake("2026-11-24T12:00:00.000Z");

    const days = groupByDay([morning, yesterday, evening]);

    expect(days.map((d) => d.day.toDateString())).toEqual(["Wed Nov 25 2026", "Tue Nov 24 2026"]);
    expect(days[0].intakes).toEqual([evening, morning]);
    expect(days[1].intakes).toEqual([yesterday]);
  });

  it("uses the local midnight, not UTC", () => {
    // 23:30 UTC on the 24th is already 01:30 on the 25th in Tallinn.
    const lateUtc = intake("2026-11-24T23:30:00.000Z");

    expect(groupByDay([lateUtc])[0].day.toDateString()).toBe("Wed Nov 25 2026");
  });

  it("keeps the day of a daylight saving change together", () => {
    // 25 Oct 2026: clocks go back at 04:00 local time, the day has 25 hours.
    const early = intake("2026-10-24T21:30:00.000Z"); // 00:30 local
    const late = intake("2026-10-25T21:30:00.000Z"); // 23:30 local

    const days = groupByDay([early, late]);

    expect(days).toHaveLength(1);
    expect(days[0].day.getHours()).toBe(0);
  });

  it("lists an intake from two pages only once", () => {
    const coffee = intake("2026-11-25T07:00:00.000Z");

    expect(groupByDay([coffee, { ...coffee }])[0].intakes).toHaveLength(1);
  });

  it("adds up each substance per day", () => {
    const days = groupByDay([
      intake("2026-11-25T07:00:00.000Z", "caffeine", 95),
      intake("2026-11-25T09:00:00.000Z", "caffeine", 63),
      intake("2026-11-25T10:00:00.000Z", "nicotine", 1.5),
      intake("2026-11-24T10:00:00.000Z", "nicotine", 4),
    ]);

    expect(days[0].totalMg).toEqual({ caffeine: 158, nicotine: 1.5 });
    expect(days[1].totalMg).toEqual({ caffeine: 0, nicotine: 4 });
  });

  it("adds small amounts without floating point noise", () => {
    const days = groupByDay([
      intake("2026-11-25T07:00:00.000Z", "nicotine", 0.1),
      intake("2026-11-25T08:00:00.000Z", "nicotine", 0.2),
    ]);

    expect(days[0].totalMg.nicotine).toBe(0.3);
  });

  it("counts an intake from two pages only once in the total", () => {
    const coffee = intake("2026-11-25T07:00:00.000Z", "caffeine", 95);

    expect(groupByDay([coffee, { ...coffee }])[0].totalMg.caffeine).toBe(95);
  });

  it("gives no days for no intakes", () => {
    expect(groupByDay([])).toEqual([]);
  });
});
