import { formatAmount, formatMg, SUBSTANCE_LABEL } from "@/lib/intake/labels";
import type { SubstanceSummary } from "@/lib/intake/today";
import { DEFAULT_SCALE_MG, limitStatus } from "@/lib/settings/limits";
import styles from "./SubstanceCard.module.css";

// A measuring cylinder for today's total: it fills over the day and does not
// drain. Its top is the daily limit (or a default scale without one), with
// marks at each quarter. What is in the body now is shown elsewhere: for
// caffeine by the bar between the cylinders, for nicotine in a line below.
type Props = {
  summary: SubstanceSummary;
  // Daily limit from the settings page, null for none.
  limitMg?: number | null;
};

const QUARTERS = [1, 0.75, 0.5, 0.25];

export default function SubstanceCard({ summary, limitMg = null }: Props) {
  const { substance, count, takenMg, remainingMg, carriedMg } = summary;
  const name = SUBSTANCE_LABEL[substance];
  const limit = limitStatus(takenMg, limitMg);
  const scaleMg = limit.limitMg ?? DEFAULT_SCALE_MG[substance];
  const percent = Math.min(100, (takenMg / scaleMg) * 100);
  const over = limit.level === "over";

  return (
    <article
      className={`${styles.card} ${styles[substance]}`}
      aria-labelledby={`card-${substance}`}
    >
      <div
        className={over ? `${styles.gauge} ${styles.overGauge}` : styles.gauge}
        role="meter"
        aria-label={`${name}: täna kokku`}
        aria-valuemin={0}
        aria-valuemax={scaleMg}
        aria-valuenow={Math.round(takenMg)}
        aria-valuetext={`${formatAmount(takenMg)} / ${formatMg(scaleMg)}`}
      >
        {percent > 0 && (
          <div className={styles.fill} style={{ height: `${percent}%` }} />
        )}
        <div className={styles.reading}>
          <span className={styles.value}>
            {formatAmount(takenMg)}
            <span className={styles.scale}>/ {formatMg(scaleMg)}</span>
          </span>
          <span className={styles.caption}>
            {count > 0
              ? "täna kokku"
              : carriedMg > 0
                ? "eilsest alles"
                : "Täna pole veel lisatud."}
          </span>
        </div>
        <ul className={styles.ticks} aria-hidden="true">
          {QUARTERS.map((q) => (
            <li key={q} style={{ bottom: `${q * 100}%` }}>
              {formatAmount(scaleMg * q)}
              {q === 1 && limit.limitMg !== null && " limiit"}
            </li>
          ))}
        </ul>
        <h2 id={`card-${substance}`} className={styles.name}>
          {name}
        </h2>
      </div>
      <div className={styles.below}>
        {limit.limitMg !== null && (
          <p className={`${styles.limitText} ${styles[limit.level] ?? ""}`}>
            {over
              ? `${formatMg(limit.overMg)} üle limiidi`
              : `${formatMg(limit.leftMg)} limiidini`}
          </p>
        )}
        {substance === "nicotine" && (count > 0 || carriedMg > 0) && (
          <p>
            kehas praegu <strong className={styles.body}>{formatMg(remainingMg)}</strong>
          </p>
        )}
        {count > 0 && <p>{count === 1 ? "1 kord" : `${count} korda`}</p>}
      </div>
    </article>
  );
}
