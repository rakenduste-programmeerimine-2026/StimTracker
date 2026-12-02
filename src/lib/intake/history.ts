import { SUBSTANCES, type Substance } from "@/lib/intake/substances";
import { startOfLocalDay } from "@/lib/intake/today";
import type { Intake } from "@/lib/intake/types";

// The history page lists intakes under a heading per day. Days are the
// user's own calendar days (local midnight to midnight), worked out in the
// browser like everywhere else (see docs/DATABASE.md).

export type HistoryDay = {
  // Local midnight of the day.
  day: Date;
  // Newest first.
  intakes: Intake[];
  // Milligrams per substance that day, for the day heading.
  totalMg: Record<Substance, number>;
};

// Sums in whole thousandths of a milligram, so 0.1 + 0.2 is 0.3 and not
// 0.30000000000000004 on the screen.
function dayTotals(intakes: readonly Intake[]): Record<Substance, number> {
  const totals = Object.fromEntries(SUBSTANCES.map((s) => [s, 0])) as Record<Substance, number>;
  for (const intake of intakes) totals[intake.substance] += Math.round(intake.amountMg * 1000);
  for (const substance of SUBSTANCES) totals[substance] /= 1000;
  return totals;
}

function newestFirst(a: Intake, b: Intake): number {
  return new Date(b.takenAt).getTime() - new Date(a.takenAt).getTime();
}

// Groups intakes by local day, newest day first. Works on any mix of pages,
// so a newly loaded page can be added to what is already shown; an intake
// that comes twice (e.g. loaded on two pages) is listed once.
export function groupByDay(intakes: readonly Intake[]): HistoryDay[] {
  const seen = new Set<string>();
  const byDay = new Map<number, Intake[]>();
  for (const intake of [...intakes].sort(newestFirst)) {
    if (seen.has(intake.id)) continue;
    seen.add(intake.id);
    const day = startOfLocalDay(new Date(intake.takenAt)).getTime();
    const list = byDay.get(day);
    if (list) list.push(intake);
    else byDay.set(day, [intake]);
  }
  return [...byDay.entries()].map(([day, list]) => ({ day: new Date(day), intakes: list, totalMg: dayTotals(list) }));
}
