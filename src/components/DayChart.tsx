import { useI18n } from "@/lib/i18n/LangProvider";
import type { CurvePoint, DayCurve } from "@/lib/intake/curve";
import { formatAmount, formatMg, SUBSTANCE_LABEL } from "@/lib/intake/labels";
import { SLEEP_CAFFEINE_MG } from "@/lib/intake/sleep";
import type { Substance } from "@/lib/intake/substances";
import styles from "./DayChart.module.css";

// Drawing area in SVG units; the SVG scales to the card's width.
const W = 320;
const H = 150;
const LEFT = 30; // room for the mg labels
const RIGHT = 8;
const TOP = 14; // room for the "praegu" label
const BOTTOM = 18; // room for the hours
const PLOT_W = W - LEFT - RIGHT;
const PLOT_H = H - TOP - BOTTOM;
const DAY_MS = 24 * 60 * 60 * 1000;
const HOURS = [0, 3, 6, 9, 12, 15, 18, 21, 24];

type Props = {
  substance: Substance;
  curve: DayCurve;
  now: Date;
  // Today's doses, marked on the time axis.
  doses?: readonly { takenAt: Date; amountMg: number }[];
};

function time(at: Date, locale: string): string {
  return at.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" });
}

// A round top for the scale, split in four: 363 mg -> 400 (100, 200, 300),
// 6 mg -> 8 (2, 4, 6).
export function niceScale(peakMg: number): { top: number; step: number } {
  const target = Math.max(peakMg, 1) / 4;
  const power = 10 ** Math.floor(Math.log10(target));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= target)!;
  return { top: step * 4, step };
}

// How much was in the body over the day: solid up to now, dashed after now
// (if nothing more is taken), on a grid of hours and mg. Each substance has
// its own scale, because caffeine is counted in hundreds of mg and nicotine
// in single mg. Caffeine also shows the 50 mg sleep line.
export default function DayChart({ substance, curve, now, doses = [] }: Props) {
  const { t, lang, locale } = useI18n();
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const isCaffeine = substance === "caffeine";
  // Caffeine's scale reaches at least past the sleep line, so it is always drawn.
  const { top, step } = niceScale(isCaffeine ? Math.max(curve.peakMg, SLEEP_CAFFEINE_MG * 1.5) : curve.peakMg);
  const xAt = (ms: number) => LEFT + ((ms - midnight) / DAY_MS) * PLOT_W;
  const yAt = (mg: number) => TOP + PLOT_H - (Math.min(mg, top) / top) * PLOT_H;
  const x = (p: CurvePoint) => xAt(p.at.getTime());
  const line = (pts: CurvePoint[]) => pts.map((p, i) => `${i === 0 ? "M" : "L"}${x(p).toFixed(1)},${yAt(p.mg).toFixed(1)}`).join(" ");

  const past = line(curve.past);
  const bottom = TOP + PLOT_H;
  const area = curve.past.length > 0 ? `${past} L${x(curve.past.at(-1)!).toFixed(1)},${bottom} L${LEFT},${bottom} Z` : "";
  const nowX = xAt(now.getTime());
  const current = curve.past.at(-1)?.mg ?? 0;

  const peak = curve.past.reduce<CurvePoint | null>((best, p) => (!best || p.mg > best.mg ? p : best), null);
  const name = t(SUBSTANCE_LABEL[substance]);
  const summary =
    peak && peak.mg > 0
      ? t("{name} kehas täna: kõige rohkem {peak} kell {time}, praegu {now}.", {
          name,
          peak: formatMg(peak.mg, lang),
          time: time(peak.at, locale),
          now: formatMg(current, lang),
        })
      : t("{name} kehas täna: 0 mg.", { name });
  const levels = [1, 2, 3, 4].map((i) => i * step);
  const todayDoses = doses.filter((d) => d.takenAt.getTime() >= midnight && d.takenAt.getTime() <= now.getTime());
  const gradient = `day-fill-${substance}`;

  return (
    <figure className={`${styles.chart} ${styles[substance]}`}>
      <figcaption className={styles.caption}>
        <span className={styles.name}>{name}</span>
        <span className={styles.peak}>{t("kuni {mg} mg", { mg: formatAmount(curve.peakMg, lang) })}</span>
      </figcaption>
      <svg className={styles.plot} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={summary}>
        <defs>
          <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" className={styles.fillTop} />
            <stop offset="100%" className={styles.fillBottom} />
          </linearGradient>
        </defs>

        {/* Hour grid: every 3 hours, stronger every 6. */}
        {HOURS.map((h) => {
          const gx = LEFT + (h / 24) * PLOT_W;
          return (
            <g key={h}>
              <line className={h % 6 === 0 ? styles.gridMajor : styles.grid} x1={gx} x2={gx} y1={TOP} y2={bottom} />
              <text className={styles.hour} x={gx} y={H - 4} textAnchor="middle">
                {String(h).padStart(2, "0")}
              </text>
            </g>
          );
        })}

        {/* mg grid with its amounts on the left. */}
        {levels.map((mg) => (
          <g key={mg}>
            <line className={styles.grid} x1={LEFT} x2={W - RIGHT} y1={yAt(mg)} y2={yAt(mg)} />
            <text className={styles.amount} x={LEFT - 4} y={yAt(mg) + 3} textAnchor="end">
              {formatAmount(mg, lang)}
            </text>
          </g>
        ))}
        <line className={styles.axis} x1={LEFT} x2={W - RIGHT} y1={bottom} y2={bottom} />
        <text className={styles.amount} x={LEFT - 4} y={bottom + 3} textAnchor="end">
          0
        </text>

        {isCaffeine && (
          <g>
            <line className={styles.sleep} x1={LEFT} x2={W - RIGHT} y1={yAt(SLEEP_CAFFEINE_MG)} y2={yAt(SLEEP_CAFFEINE_MG)} />
            <text className={styles.sleepLabel} x={LEFT + 4} y={yAt(SLEEP_CAFFEINE_MG) - 3}>
              {t("uni {mg} mg", { mg: SLEEP_CAFFEINE_MG })}
            </text>
          </g>
        )}

        <path className={styles.area} d={area} fill={`url(#${gradient})`} />
        <path className={styles.past} d={past} />
        <path className={styles.future} d={line(curve.future)} />

        {/* Each dose: a mark on the time axis. */}
        {todayDoses.map((d) => (
          <path
            key={d.takenAt.getTime()}
            className={styles.dose}
            d={`M${xAt(d.takenAt.getTime()).toFixed(1)},${bottom - 1} l-4,6 h8 z`}
          />
        ))}

        {/* Now: a line, a dot on the curve and today's value. */}
        <line className={styles.now} x1={nowX} x2={nowX} y1={TOP} y2={bottom} />
        <text className={styles.nowLabel} x={nowX} y={TOP - 4} textAnchor={nowX > W - 60 ? "end" : nowX < LEFT + 30 ? "start" : "middle"}>
          {t("praegu {mg} mg", { mg: formatAmount(current, lang) })}
        </text>
        <circle className={styles.dot} cx={nowX} cy={yAt(current)} r={3.5} />
      </svg>
    </figure>
  );
}
