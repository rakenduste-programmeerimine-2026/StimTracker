import { estimateInBody, type Dose } from "@/lib/intake/decay";
import type { Substance } from "@/lib/intake/substances";

export type CurvePoint = {
  at: Date;
  mg: number;
};

export type DayCurve = {
  // From midnight up to now: what the estimate was during the day.
  past: CurvePoint[];
  // From now to the next midnight, if nothing more is taken.
  future: CurvePoint[];
  // Largest value on the curve, for the chart's scale.
  peakMg: number;
};

const STEP_MS = 10 * 60 * 1000;

// Points every 10 minutes, plus one exactly at each dose (the jump) and at now.
// A dose adds its amount at once (see decay.ts), so just before a dose the
// curve is lower than just after it: both are kept so the jump is vertical.
function times(from: number, to: number, doses: readonly Dose[]): number[] {
  const set = new Set<number>();
  for (let t = from; t < to; t += STEP_MS) set.add(t);
  set.add(to);
  for (const dose of doses) {
    const t = dose.takenAt.getTime();
    if (t > from && t <= to) {
      set.add(t - 1);
      set.add(t);
    }
  }
  return [...set].sort((a, b) => a - b);
}

function points(doses: readonly Dose[], substance: Substance, from: number, to: number): CurvePoint[] {
  return times(from, to, doses).map((t) => ({
    at: new Date(t),
    mg: estimateInBody(doses, substance, new Date(t)).remainingMg,
  }));
}

// The day's estimate as a curve, for the chart on the Today page.
// Pass yesterday's doses too, so the curve starts at what was left at midnight.
export function dayCurve(doses: readonly Dose[], substance: Substance, now: Date): DayCurve {
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime();
  const nowMs = Math.min(Math.max(now.getTime(), midnight), nextMidnight);
  const taken = doses.filter((dose) => dose.takenAt.getTime() <= nowMs);

  const past = points(taken, substance, midnight, nowMs);
  const future = points(taken, substance, nowMs, nextMidnight);
  const peakMg = Math.max(0, ...past.map((p) => p.mg), ...future.map((p) => p.mg));
  return { past, future, peakMg };
}
