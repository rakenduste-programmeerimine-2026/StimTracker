import { describe, expect, it } from "vitest";
import { dayCurve } from "@/lib/intake/curve";

const now = new Date(2026, 11, 1, 15, 0);
const midnight = new Date(2026, 11, 1).getTime();
const dose = (amountMg: number, hour: number) => ({ amountMg, takenAt: new Date(2026, 11, 1, hour) });

describe("dayCurve", () => {
  it("is flat at zero without doses", () => {
    const curve = dayCurve([], "caffeine", now);
    expect(curve.peakMg).toBe(0);
    expect(curve.past.every((p) => p.mg === 0)).toBe(true);
  });

  it("covers the day from midnight through now to the next midnight", () => {
    const curve = dayCurve([dose(100, 9)], "caffeine", now);
    expect(curve.past[0].at.getTime()).toBe(midnight);
    expect(curve.past.at(-1)!.at).toEqual(now);
    expect(curve.future[0].at).toEqual(now);
    expect(curve.future.at(-1)!.at.getTime()).toBe(new Date(2026, 11, 2).getTime());
  });

  it("jumps up at a dose and falls by half each half-life", () => {
    const curve = dayCurve([dose(100, 9)], "caffeine", now);
    const at = (hour: number) => curve.past.find((p) => p.at.getTime() === new Date(2026, 11, 1, hour).getTime())!.mg;
    expect(curve.past.find((p) => p.at.getTime() === new Date(2026, 11, 1, 9).getTime() - 1)!.mg).toBe(0);
    expect(at(9)).toBeCloseTo(100);
    expect(at(14)).toBeCloseTo(50);
    expect(curve.peakMg).toBeCloseTo(100);
  });

  it("keeps falling after now when nothing more is taken", () => {
    const curve = dayCurve([dose(100, 9)], "caffeine", now);
    const mgs = curve.future.map((p) => p.mg);
    expect(mgs.every((mg, i) => i === 0 || mg <= mgs[i - 1])).toBe(true);
  });

  it("leaves out doses after now", () => {
    const curve = dayCurve([dose(100, 18)], "caffeine", now);
    expect(curve.peakMg).toBe(0);
  });

  it("starts at what is left from yesterday", () => {
    const late = { amountMg: 200, takenAt: new Date(2026, 10, 30, 23) };
    const curve = dayCurve([late], "caffeine", now);
    expect(curve.past[0].mg).toBeCloseTo(200 * 0.5 ** (1 / 5));
  });
});
