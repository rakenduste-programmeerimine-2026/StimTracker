import { estimateInBody, type BodyEstimate } from "@/lib/intake/decay";
import { SUBSTANCES, type Substance } from "@/lib/intake/substances";
import type { Intake } from "@/lib/intake/types";

// Midnight of `now`'s day in the user's own time zone.
export function startOfLocalDay(now: Date): Date {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

// Intakes taken today up to `now`, newest first.
export function todaysIntakes(intakes: readonly Intake[], now: Date): Intake[] {
  const from = startOfLocalDay(now).getTime();
  const to = now.getTime();
  return intakes
    .filter((intake) => {
      const t = new Date(intake.takenAt).getTime();
      return t >= from && t <= to;
    })
    .sort((a, b) => new Date(b.takenAt).getTime() - new Date(a.takenAt).getTime());
}

// How far back the Today page loads intakes: what was taken yesterday can
// still be in the body after midnight (caffeine from 23:00 is mostly there
// at 00:30). After a day only a few per cent of caffeine is left.
export const CARRY_OVER_DAYS = 1;

// Less than this left over from earlier days is treated as nothing.
const CARRY_OVER_MIN_MG = 0.5;

// Midnight CARRY_OVER_DAYS days before today: where the Today page's intakes start.
export function startOfRecentIntakes(now: Date): Date {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() - CARRY_OVER_DAYS);
}

export type SubstanceSummary = BodyEstimate & {
  substance: Substance;
  // Today's doses only: "Täna kokku", "Kordi" and the daily limit count these.
  count: number;
  // Part of remainingMg left over from earlier days.
  carriedMg: number;
};

function dosesOf(intakes: readonly Intake[], substance: Substance) {
  return intakes
    .filter((intake) => intake.substance === substance)
    .map((intake) => ({ amountMg: intake.amountMg, takenAt: new Date(intake.takenAt) }));
}

// One summary per substance for the Today page. takenMg and count are
// today's; remainingMg also includes what is left of earlier doses, so the
// estimate does not drop to zero at midnight. remainingShare is the part
// still in the body of everything that was in it today (left over at
// midnight + taken since).
export function summarizeToday(intakes: readonly Intake[], now: Date): SubstanceSummary[] {
  const midnight = startOfLocalDay(now);
  const today = todaysIntakes(intakes, now);
  const earlier = intakes.filter((intake) => new Date(intake.takenAt).getTime() < midnight.getTime());

  return SUBSTANCES.map((substance) => {
    const todayDoses = dosesOf(today, substance);
    const earlierDoses = dosesOf(earlier, substance);
    const own = estimateInBody(todayDoses, substance, now);

    const atMidnight = estimateInBody(earlierDoses, substance, midnight).remainingMg;
    const carriedIn = atMidnight >= CARRY_OVER_MIN_MG ? atMidnight : 0;
    const carriedMg = carriedIn > 0 ? estimateInBody(earlierDoses, substance, now).remainingMg : 0;

    const remainingMg = own.remainingMg + carriedMg;
    const base = own.takenMg + carriedIn;
    return {
      substance,
      count: todayDoses.length,
      takenMg: own.takenMg,
      remainingMg,
      remainingShare: base > 0 ? Math.min(1, remainingMg / base) : null,
      carriedMg,
    };
  });
}
