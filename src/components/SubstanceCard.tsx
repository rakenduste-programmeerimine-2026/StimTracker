import { formatAmount, formatMg, SUBSTANCE_LABEL } from "@/lib/intake/labels";
import type { SubstanceSummary } from "@/lib/intake/today";
import { gaugeScale, limitStatus, SCALE_STEPS } from "@/lib/settings/limits";
import styles from "./SubstanceCard.module.css";

// A measuring cylinder for today's total: it fills over the day and does not
// drain. The scale is 0–500 mg caffeine and 0–50 mg nicotine, marked in
// fifths outside the cylinder; a daily limit is a dashed line across it.
// What is in the body now is shown elsewhere: for caffeine by the bar
// between the cylinders, for nicotine in a line below.
type Props = {
  summary: SubstanceSummary;
  // Daily limit from the settings page, null for none.
  limitMg?: number | null;
};

export default function SubstanceCard({ summary, limitMg = null }: Props) {
  const { substance, count, takenMg, remainingMg, carriedMg } = summary;
  const name = SUBSTANCE_LABEL[substance];
  const limit = limitStatus(takenMg, limitMg);
  const scaleMg = gaugeScale(substance, limit.limitMg);
  const at = (mg: number) => `${Math.min(1, mg / scaleMg) * 100}%`;
  const over = limit.level === "over";
  // Marks at each fifth, not at the top.
  const marks = Array.from({ length: SCALE_STEPS - 1 }, (_, i) => (scaleMg / SCALE_STEPS) * (i + 1));

  return (
    <article
      className={`${styles.card} ${styles[substance]}`}
      aria-labelledby={`card-${substance}`}
    >
      <div className={styles.scaleWrap}>
        <ul className={styles.ticks} aria-hidden="true">
          {marks.map((mg) => (
            <li key={mg} style={{ bottom: at(mg) }}>
              {formatAmount(mg)}
            </li>
          ))}
        </ul>
        <div
          className={styles.gauge}
          role="meter"
          aria-label={`${name}: täna kokku`}
          aria-valuemin={0}
          aria-valuemax={scaleMg}
          aria-valuenow={Math.round(takenMg)}
          aria-valuetext={
            limit.limitMg !== null
              ? `${formatAmount(takenMg)} / ${formatMg(limit.limitMg)}`
              : formatMg(takenMg)
          }
        >
          {takenMg > 0 && <div className={styles.fill} style={{ height: at(takenMg) }} />}
          {limit.limitMg !== null && (
            <div className={over ? `${styles.limitLine} ${styles.limitOver}` : styles.limitLine} style={{ bottom: at(limit.limitMg) }} />
          )}
          <div className={styles.reading}>
            <span className={styles.value}>
              {formatAmount(takenMg)}
              <span className={styles.scale}>
                {limit.limitMg !== null ? `/ ${formatMg(limit.limitMg)}` : "mg"}
              </span>
            </span>
            <span className={styles.caption}>
              {count > 0
                ? "täna kokku"
                : carriedMg > 0
                  ? "eilsest alles"
                  : "Täna pole veel lisatud."}
            </span>
          </div>
          <h2 id={`card-${substance}`} className={styles.name}>
            {name}
          </h2>
        </div>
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
