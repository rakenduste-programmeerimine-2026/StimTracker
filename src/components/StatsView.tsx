"use client";

import WeekChart from "@/components/WeekChart";
import { useNow } from "@/lib/hooks/useNow";
import { formatAmount, formatMg, SUBSTANCE_LABEL } from "@/lib/intake/labels";
import { SUBSTANCES, type Substance } from "@/lib/intake/substances";
import { useSettings } from "@/lib/settings/store";
import { limitFor, type Settings } from "@/lib/settings/types";
import { changeLabel, dayLong, daysLabel, weekLabel } from "@/lib/stats/format";
import type { DailyLimits } from "@/lib/stats/limits";
import { useWeekStats, type WeekStats } from "@/lib/stats/useWeekStats";
import { useMemo } from "react";
import styles from "./StatsView.module.css";

type Props = {
  // Injected in tests; the page uses the live clock and saved settings.
  now?: Date;
  settings?: Settings;
};

export default function StatsView(props: Props) {
  const liveNow = useNow();
  const now = props.now ?? liveNow;
  const savedSettings = useSettings().settings;
  const settings = props.settings ?? savedSettings;

  // Until the clock is known on the client, show only the heading, so the
  // server HTML and the first client render match.
  if (!now) return <h1 className={styles.title}>Nädal</h1>;
  return <StatsContent now={now} settings={settings} />;
}

function StatsContent({ now, settings }: { now: Date; settings: Settings }) {
  const limits = useMemo<DailyLimits>(
    () => ({ caffeine: limitFor(settings, "caffeine"), nicotine: limitFor(settings, "nicotine") }),
    [settings],
  );
  const state = useWeekStats(now, limits);

  return (
    <>
      <h1 className={styles.title}>Nädal</h1>
      {state.status === "ready" && (
        <p className={styles.range}>{weekLabel(state.stats.week.from, state.stats.week.to)}</p>
      )}

      {state.status === "loading" && (
        <p className={styles.status} role="status">
          Laen nädala kirjeid…
        </p>
      )}

      {state.status === "error" && (
        <div className={styles.loadError} role="alert">
          <p>{state.error}</p>
          <button type="button" onClick={state.retry}>
            Proovi uuesti
          </button>
        </div>
      )}

      {state.status === "ready" && <WeekContent stats={state.stats} limits={limits} now={now} />}
    </>
  );
}

function WeekContent({ stats, limits, now }: { stats: WeekStats; limits: DailyLimits; now: Date }) {
  const nothing = SUBSTANCES.every((s) => stats.summary[s].count === 0);
  return (
    <>
      {nothing && <p className={styles.empty}>Sel nädalal pole veel midagi lisatud.</p>}
      {SUBSTANCES.map((substance) => (
        <SubstanceWeek key={substance} substance={substance} stats={stats} limitMg={limits[substance]} now={now} />
      ))}
    </>
  );
}

function SubstanceWeek({
  substance,
  stats,
  limitMg,
  now,
}: {
  substance: Substance;
  stats: WeekStats;
  limitMg: number | null;
  now: Date;
}) {
  const summary = stats.summary[substance];
  const over = stats.overLimit[substance];
  const change = changeLabel(stats.change[substance].share, summary.totalMg);
  const name = SUBSTANCE_LABEL[substance];

  return (
    <section className={`${styles.card} ${styles[substance] ?? ""}`} aria-labelledby={`week-${substance}`}>
      <div className={styles.cardHead}>
        <h2 id={`week-${substance}`} className={styles.cardTitle}>
          {name}
        </h2>
        <span className={styles.total}>
          {formatAmount(summary.totalMg)}
          <span className={styles.unit}>mg</span>
        </span>
      </div>
      {change && <p className={styles.change}>{change}</p>}

      <WeekChart substance={substance} days={stats.days} limitMg={limitMg} today={now} />

      <dl className={styles.facts}>
        <div>
          <dt>Päevas keskmiselt</dt>
          <dd>{formatMg(summary.averageMg)}</dd>
        </div>
        <div>
          <dt>Kõige rohkem</dt>
          <dd>{summary.peak ? `${formatMg(summary.peak.mg)}, ${dayLong(summary.peak.day)}` : "–"}</dd>
        </div>
        <div>
          <dt>Päevi, mil tarbisid</dt>
          <dd>{summary.activeDays} / 7</dd>
        </div>
        {over && (
          <div>
            <dt>Üle limiidi ({formatMg(over.limitMg)})</dt>
            <dd className={over.overDays > 0 ? styles.overLimit : undefined}>{daysLabel(over.overDays)}</dd>
          </div>
        )}
      </dl>
    </section>
  );
}
