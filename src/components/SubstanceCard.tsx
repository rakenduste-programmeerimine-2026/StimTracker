import { useI18n } from "@/lib/i18n/LangProvider";
import { caffeineZone } from "@/lib/intake/bodyZone";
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
  const { t, lang } = useI18n();
  const name = t(SUBSTANCE_LABEL[substance]);
  const mg = (value: number) => formatMg(value, lang);
  const amount = (value: number) => formatAmount(value, lang);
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
              {amount(mg)}
            </li>
          ))}
        </ul>
        <div
          className={styles.gauge}
          role="meter"
          aria-label={t("{name}: täna kokku", { name })}
          aria-valuemin={0}
          aria-valuemax={scaleMg}
          aria-valuenow={Math.round(takenMg)}
          aria-valuetext={`${amount(takenMg)} / ${mg(limit.limitMg ?? scaleMg)}`}
        >
          {takenMg > 0 && <div className={styles.fill} style={{ height: at(takenMg) }} />}
          {limit.limitMg !== null && (
            <div className={over ? `${styles.limitLine} ${styles.limitOver}` : styles.limitLine} style={{ bottom: at(limit.limitMg) }} />
          )}
          {/* A HUD readout: label, today's total, and the limit or scale top. */}
          <div className={styles.reading}>
            <span className={styles.caption}>
              {count > 0
                ? t("täna kokku")
                : carriedMg > 0
                  ? t("eilsest alles")
                  : t("täna pole lisatud")}
            </span>
            <span className={styles.value}>{amount(takenMg)}</span>
            <span className={styles.scale}>/ {mg(limit.limitMg ?? scaleMg)}</span>
          </div>
          <h2 id={`card-${substance}`} className={styles.name}>
            {name}
          </h2>
        </div>
      </div>
      {/* Under the cylinder, centred on it: the same two figures for both
          substances, and how far the day is from the limit. */}
      <div className={styles.statsWrap}>
        <div className={styles.stats}>
          <dl className={styles.figures}>
            <div>
              <dt>{t("Kehas")}</dt>
              {/* Caffeine: in the colour of its zone on the bar beside it. */}
              <dd className={substance === "caffeine" ? styles[`zone-${caffeineZone(remainingMg)}`] : undefined}>
                {mg(remainingMg)}
              </dd>
            </div>
            <div>
              <dt>{t("Kordi")}</dt>
              <dd>{count}</dd>
            </div>
          </dl>
          {limit.limitMg !== null && (
            <p className={`${styles.limitText} ${styles[limit.level] ?? ""}`}>
              {over
                ? t("{mg} üle limiidi", { mg: mg(limit.overMg) })
                : t("{mg} limiidini", { mg: mg(limit.leftMg) })}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}
