"use client";

import WeekChart from "@/components/WeekChart";
import { useNow } from "@/lib/hooks/useNow";
import { useI18n } from "@/lib/i18n/LangProvider";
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
  const { t } = useI18n();

  // Until the clock is known on the client, show only the heading, so the
  // server HTML and the first client render match.
  if (!now) return <h1 className={styles.title}>{t("Nädal")}</h1>;
  return <StatsContent now={now} settings={settings} />;
}

function StatsContent({ now, settings }: { now: Date; settings: Settings }) {
  const limits = useMemo<DailyLimits>(
    () => ({ caffeine: limitFor(settings, "caffeine"), nicotine: limitFor(settings, "nicotine") }),
    [settings],
  );
  const state = useWeekStats(now, limits);
  const { t, lang } = useI18n();

  return (
    <>
      <h1 className={styles.title}>{t("Nädal")}</h1>
      {state.status === "ready" && (
        <p className={styles.range}>{weekLabel(state.stats.week.from, state.stats.week.to, lang)}</p>
      )}

      {state.status === "loading" && (
        <p className={styles.status} role="status">
          {t("Laen nädala kirjeid…")}
        </p>
      )}

      {state.status === "error" && (
        <div className={styles.loadError} role="alert">
          <p>{t(state.error)}</p>
          <button type="button" onClick={state.retry}>
            {t("Proovi uuesti")}
          </button>
        </div>
      )}

      {state.status === "ready" && <WeekContent stats={state.stats} limits={limits} now={now} />}
    </>
  );
}

function WeekContent({ stats, limits, now }: { stats: WeekStats; limits: DailyLimits; now: Date }) {
  const nothing = SUBSTANCES.every((s) => stats.summary[s].count === 0);
  const { t } = useI18n();
  return (
    <>
      {nothing && <p className={styles.empty}>{t("Sel nädalal pole veel midagi lisatud.")}</p>}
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
  const { t, lang } = useI18n();
  const change = changeLabel(stats.change[substance].share, summary.totalMg, lang);
  const name = t(SUBSTANCE_LABEL[substance]);
  const mg = (value: number) => formatMg(value, lang);

  return (
    <section className={`${styles.card} ${styles[substance] ?? ""}`} aria-labelledby={`week-${substance}`}>
      <div className={styles.cardHead}>
        <h2 id={`week-${substance}`} className={styles.cardTitle}>
          {name}
        </h2>
        <span className={styles.total}>
          {formatAmount(summary.totalMg, lang)}
          <span className={styles.unit}>mg</span>
        </span>
      </div>
      {change && <p className={styles.change}>{change}</p>}

      <WeekChart substance={substance} days={stats.days} limitMg={limitMg} today={now} />

      <dl className={styles.facts}>
        <div>
          <dt>{t("Päevas keskmiselt")}</dt>
          <dd>{mg(summary.averageMg)}</dd>
        </div>
        <div>
          <dt>{t("Kõige rohkem")}</dt>
          <dd>{summary.peak ? `${mg(summary.peak.mg)}, ${dayLong(summary.peak.day, lang)}` : "–"}</dd>
        </div>
        <div>
          <dt>{t("Päevi, mil tarbisid")}</dt>
          <dd>{summary.activeDays} / 7</dd>
        </div>
        {over && (
          <div>
            <dt>{t("Üle limiidi ({mg})", { mg: mg(over.limitMg) })}</dt>
            <dd className={over.overDays > 0 ? styles.overLimit : undefined}>{daysLabel(over.overDays, lang)}</dd>
          </div>
        )}
      </dl>
    </section>
  );
}
