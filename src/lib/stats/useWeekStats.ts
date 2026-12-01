import { useCallback, useEffect, useMemo, useState } from "react";
import { listIntakes } from "@/app/intake/actions";
import type { Substance } from "@/lib/intake/substances";
import type { Intake } from "@/lib/intake/types";
import { compareWeeks, previousWeekRange, type WeekChange } from "@/lib/stats/compare";
import { dailyTotals, type DayTotals } from "@/lib/stats/daily";
import { daysOverLimit, type DailyLimits, type LimitDays } from "@/lib/stats/limits";
import { summarizeWeek, type WeekSummary } from "@/lib/stats/summary";
import { weekRange, type WeekRange } from "@/lib/stats/week";

// Loads this week and the week before in one listIntakes call (14 days) and
// turns them into everything the statistics page shows, using the
// calculations in src/lib/stats/.

export const STATS_OFFLINE = "Ühendus serveriga katkes. Kontrolli internetiühendust ja proovi uuesti.";
// The server allows a dose up to a minute in the future (phone clocks).
const CLOCK_SLACK_MS = 60 * 1000;

export type WeekStats = {
  week: WeekRange;
  days: DayTotals[];
  summary: Record<Substance, WeekSummary>;
  change: Record<Substance, WeekChange>;
  overLimit: Record<Substance, LimitDays | null>;
};

export type WeekStatsState =
  | { status: "loading" }
  | { status: "error"; error: string }
  | { status: "ready"; stats: WeekStats };

export function buildWeekStats(intakes: readonly Intake[], now: Date, limits: DailyLimits): WeekStats {
  const week = weekRange(now);
  const previous = previousWeekRange(week);
  const days = dailyTotals(intakes, week.days);
  const summary = summarizeWeek(days);
  const change = compareWeeks(summary, summarizeWeek(dailyTotals(intakes, previous.days)));
  return { week, days, summary, change, overLimit: daysOverLimit(days, limits) };
}

type Loaded = { status: "loading" } | { status: "error"; error: string } | { status: "ready"; intakes: Intake[] };

export function useWeekStats(now: Date, limits: DailyLimits): WeekStatsState & { retry: () => void } {
  const [loaded, setLoaded] = useState<Loaded>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  // Reload when the day changes, not on every clock tick.
  const dayKey = now.toDateString();

  useEffect(() => {
    let cancelled = false;
    const week = weekRange(now);
    const from = previousWeekRange(week).from;
    const to = new Date(week.to.getTime() + CLOCK_SLACK_MS);

    setLoaded({ status: "loading" });
    listIntakes(from.toISOString(), to.toISOString())
      .then((result) => {
        if (cancelled) return;
        setLoaded(result.ok ? { status: "ready", intakes: result.intakes } : { status: "error", error: result.message });
      })
      .catch(() => {
        if (!cancelled) setLoaded({ status: "error", error: STATS_OFFLINE });
      });
    return () => {
      cancelled = true;
    };
    // `now` is read once per day (dayKey) and per retry (attempt).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dayKey, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  const state = useMemo<WeekStatsState>(() => {
    if (loaded.status !== "ready") return loaded;
    return { status: "ready", stats: buildWeekStats(loaded.intakes, now, limits) };
  }, [loaded, now, limits]);

  return { ...state, retry };
}
