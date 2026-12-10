import { formatAmount, formatMg } from "@/lib/intake/labels";
import { BODY_BAR_TOP_MG, caffeineZone, SINGLE_DOSE_CAFFEINE_MG, ZONE_TEXT } from "@/lib/intake/bodyZone";
import { SLEEP_CAFFEINE_MG } from "@/lib/intake/sleep";
import styles from "./CaffeineBodyBar.module.css";

type Props = {
  // Caffeine estimated to be in the body now.
  remainingMg: number;
};

// The thin bar between the Today cylinders: caffeine in the body right now,
// green up to 50 mg (fine for sleep), amber up to 200 mg (one safe dose),
// red above. The colours fill only up to the current level.
export default function CaffeineBodyBar({ remainingMg }: Props) {
  const zone = caffeineZone(remainingMg);
  const at = (mg: number) => `${Math.min(1, mg / BODY_BAR_TOP_MG) * 100}%`;
  const level = at(remainingMg);

  return (
    <div className={`${styles.wrap} ${styles[zone]}`}>
      <div
        className={styles.bar}
        role="meter"
        aria-label="Kofeiin kehas praegu"
        aria-valuemin={0}
        aria-valuemax={BODY_BAR_TOP_MG}
        aria-valuenow={Math.round(remainingMg)}
        aria-valuetext={`${formatMg(remainingMg)}, ${ZONE_TEXT[zone]}`}
        style={{ "--sleep": at(SLEEP_CAFFEINE_MG), "--dose": at(SINGLE_DOSE_CAFFEINE_MG) } as React.CSSProperties}
      >
        <div className={styles.fill} style={{ height: level }} />
        <div className={styles.level} style={{ bottom: level }} />
        <span className={styles.mark} style={{ bottom: at(SLEEP_CAFFEINE_MG) }} aria-hidden="true">
          {SLEEP_CAFFEINE_MG}
        </span>
        <span className={styles.mark} style={{ bottom: at(SINGLE_DOSE_CAFFEINE_MG) }} aria-hidden="true">
          {SINGLE_DOSE_CAFFEINE_MG}
        </span>
      </div>
      <span className={styles.value} aria-hidden="true">
        {formatAmount(remainingMg)}
      </span>
    </div>
  );
}
