import type { CurvePoint, DayCurve } from "@/lib/intake/curve";
import { formatAmount, formatMg, SUBSTANCE_LABEL } from "@/lib/intake/labels";
import type { Substance } from "@/lib/intake/substances";
import styles from "./DayChart.module.css";

const WIDTH = 300;
const HEIGHT = 90;
const DAY_MS = 24 * 60 * 60 * 1000;
const HOURS = ["00", "06", "12", "18", "24"];

type Props = {
  substance: Substance;
  curve: DayCurve;
  now: Date;
};

function time(at: Date): string {
  return at.toLocaleTimeString("et-EE", { hour: "2-digit", minute: "2-digit" });
}

// How much was in the body over the day: solid up to now, dashed after now
// (if nothing more is taken). Each substance has its own scale, because
// caffeine is counted in hundreds of mg and nicotine in single mg.
export default function DayChart({ substance, curve, now }: Props) {
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const scale = curve.peakMg > 0 ? curve.peakMg : 1;
  const x = (p: CurvePoint) => ((p.at.getTime() - midnight) / DAY_MS) * WIDTH;
  const y = (p: CurvePoint) => HEIGHT - (p.mg / scale) * (HEIGHT - 4);
  const line = (pts: CurvePoint[]) => pts.map((p, i) => `${i === 0 ? "M" : "L"}${x(p).toFixed(1)},${y(p).toFixed(1)}`).join(" ");

  const past = line(curve.past);
  const area = curve.past.length > 0 ? `${past} L${x(curve.past.at(-1)!).toFixed(1)},${HEIGHT} L0,${HEIGHT} Z` : "";
  const nowX = ((now.getTime() - midnight) / DAY_MS) * WIDTH;

  const peak = curve.past.reduce<CurvePoint | null>((best, p) => (!best || p.mg > best.mg ? p : best), null);
  const current = curve.past.at(-1)?.mg ?? 0;
  const name = SUBSTANCE_LABEL[substance];
  const summary =
    peak && peak.mg > 0
      ? `${name} kehas täna: kõige rohkem ${formatMg(peak.mg)} kell ${time(peak.at)}, praegu ${formatMg(current)}.`
      : `${name} kehas täna: 0 mg.`;

  return (
    <figure className={`${styles.chart} ${styles[substance]}`}>
      <figcaption className={styles.caption}>
        <span className={styles.name}>{name}</span>
        <span className={styles.peak}>kuni {formatAmount(curve.peakMg)} mg</span>
      </figcaption>
      <svg
        className={styles.plot}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        preserveAspectRatio="none"
        role="img"
        aria-label={summary}
      >
        <path className={styles.area} d={area} />
        <path className={styles.past} d={past} />
        <path className={styles.future} d={line(curve.future)} />
        <line className={styles.now} x1={nowX} x2={nowX} y1={0} y2={HEIGHT} />
      </svg>
      <div className={styles.hours} aria-hidden="true">
        {HOURS.map((h) => (
          <span key={h}>{h}</span>
        ))}
      </div>
    </figure>
  );
}
