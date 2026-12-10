import { useI18n } from "@/lib/i18n/LangProvider";
import { formatMg, SUBSTANCE_LABEL } from "@/lib/intake/labels";
import type { Substance } from "@/lib/intake/substances";
import type { DayTotals } from "@/lib/stats/daily";
import { dayLong, weekdayShort } from "@/lib/stats/format";
import styles from "./WeekChart.module.css";

// Must match .chart height in WeekChart.module.css; the label row under the
// bars (weekday letter + gap) takes LABEL_ROW of it.
const CHART_HEIGHT = 140;
const LABEL_ROW = 22;

type Props = {
  substance: Substance;
  days: readonly DayTotals[];
  limitMg: number | null;
  today: Date;
};

// Seven bars, one per day. The scale fits the biggest day or the limit,
// whichever is higher, so the limit line always stays inside the chart.
export default function WeekChart({ substance, days, limitMg, today }: Props) {
  const { t, lang } = useI18n();
  const values = days.map((d) => d.totals[substance].mg);
  const scale = Math.max(...values, limitMg ?? 0, 1);
  const barHeight = (mg: number) => `${(mg / scale) * 100}%`;

  return (
    <div style={{ position: "relative" }}>
      <ol className={`${styles.chart} ${styles[substance] ?? ""}`} aria-label={t("{name} päevade kaupa", { name: t(SUBSTANCE_LABEL[substance]) })}>
        {days.map(({ day }, i) => {
          const mg = values[i];
          const over = limitMg !== null && mg > limitMg;
          const isToday = day.toDateString() === today.toDateString();
          const className = [styles.day, mg === 0 && styles.empty, over && styles.over, isToday && styles.today]
            .filter(Boolean)
            .join(" ");
          return (
            <li
              key={day.getTime()}
              className={className}
              aria-label={`${dayLong(day, lang)}: ${formatMg(mg, lang)}${over ? t(", üle limiidi") : ""}`}
            >
              <div className={styles.barArea}>
                <div className={styles.bar} style={{ height: barHeight(mg) }} />
              </div>
              <span className={styles.label} aria-hidden="true">
                {weekdayShort(day, lang)}
              </span>
            </li>
          );
        })}
      </ol>
      {limitMg !== null && (
        <div
          className={styles.limit}
          style={{ bottom: LABEL_ROW + (limitMg / scale) * (CHART_HEIGHT - LABEL_ROW) }}
          aria-hidden="true"
        >
          <span className={styles.limitLabel}>{t("limiit {mg}", { mg: formatMg(limitMg, lang) })}</span>
        </div>
      )}
    </div>
  );
}
