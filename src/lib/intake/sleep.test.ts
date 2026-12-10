import { describe, expect, it } from "vitest";
import { estimateInBody } from "@/lib/intake/decay";
import { caffeineLowAt, SLEEP_CAFFEINE_MG, sleepTimeLabel } from "@/lib/intake/sleep";

const now = new Date(2026, 11, 1, 15, 0);

describe("caffeineLowAt", () => {
  it("is one half-life away when twice the threshold is left", () => {
    expect(caffeineLowAt(100, now)).toEqual(new Date(2026, 11, 1, 20, 0));
  });

  it("matches the decay estimate at that moment", () => {
    const doses = [
      { amountMg: 95, takenAt: new Date(2026, 11, 1, 8, 0) },
      { amountMg: 80, takenAt: new Date(2026, 11, 1, 14, 0) },
    ];
    const left = estimateInBody(doses, "caffeine", now).remainingMg;
    const at = caffeineLowAt(left, now)!;
    const later = estimateInBody(doses, "caffeine", at).remainingMg;
    expect(later).toBeLessThanOrEqual(SLEEP_CAFFEINE_MG);
    expect(later).toBeGreaterThan(SLEEP_CAFFEINE_MG - 1);
  });

  it("rounds up to the next five minutes", () => {
    const at = caffeineLowAt(120, now)!;
    expect(at.getMinutes() % 5).toBe(0);
    expect(at.getSeconds()).toBe(0);
  });

  it("has no time when the level is already low", () => {
    expect(caffeineLowAt(50, now)).toBeNull();
    expect(caffeineLowAt(0, now)).toBeNull();
  });
});

describe("sleepTimeLabel", () => {
  it("names the time on the same day", () => {
    expect(sleepTimeLabel(new Date(2026, 11, 1, 23, 10), now)).toBe("kell 23:10");
  });

  it("says tomorrow after midnight", () => {
    expect(sleepTimeLabel(new Date(2026, 11, 2, 1, 20), now)).toBe("homme kell 01:20");
  });

  it("names the day when it is further away", () => {
    expect(sleepTimeLabel(new Date(2026, 11, 3, 9, 5), now)).toMatch(/kell 09:05$/);
  });
});

describe("sleepTimeLabel in English", () => {
  it("says at and tomorrow", () => {
    const now = new Date(2026, 11, 1, 18, 0);
    expect(sleepTimeLabel(new Date(2026, 11, 1, 23, 10), now, "en")).toBe("at 23:10");
    expect(sleepTimeLabel(new Date(2026, 11, 2, 1, 20), now, "en")).toBe("tomorrow at 01:20");
  });
});
