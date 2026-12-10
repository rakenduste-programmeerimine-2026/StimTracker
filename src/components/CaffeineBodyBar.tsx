import { formatAmount, formatMg } from "@/lib/intake/labels";
import { BODY_BAR_TOP_MG, caffeineZone, SINGLE_DOSE_CAFFEINE_MG, ZONE_TEXT, type BodyZone } from "@/lib/intake/bodyZone";
import { SLEEP_CAFFEINE_MG } from "@/lib/intake/sleep";
import styles from "./CaffeineBodyBar.module.css";

type Props = {
  // Caffeine estimated to be in the body now.
  remainingMg: number;
};

// Top to bottom: red above 200 mg, amber 50–200 mg, green up to 50 mg.
const SEGMENTS: readonly { zone: BodyZone; from: number; to: number }[] = [
  { zone: "high", from: SINGLE_DOSE_CAFFEINE_MG, to: BODY_BAR_TOP_MG },
  { zone: "awake", from: SLEEP_CAFFEINE_MG, to: SINGLE_DOSE_CAFFEINE_MG },
  { zone: "sleep", from: 0, to: SLEEP_CAFFEINE_MG },
];

// The thin column between the Today cylinders: caffeine in the body right
// now, as three stacked blocks with the thresholds between them. Each block
// fills up to the current level; the number under it takes the colour of the
// block the level is in.
export default function CaffeineBodyBar({ remainingMg }: Props) {
  const zone = caffeineZone(remainingMg);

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
      >
        {SEGMENTS.map((segment, i) => {
          const filled = Math.min(1, Math.max(0, (remainingMg - segment.from) / (segment.to - segment.from)));
          return (
            <div key={segment.zone} className={styles.segmentWrap} style={{ flexGrow: segment.to - segment.from }}>
              <div className={`${styles.segment} ${styles[segment.zone]}`}>
                <div className={styles.fill} style={{ height: `${filled * 100}%` }} />
              </div>
              {i < SEGMENTS.length - 1 && (
                <span className={styles.mark} aria-hidden="true">
                  {segment.from}
                </span>
              )}
            </div>
          );
        })}
      </div>
      <span className={styles.value} aria-hidden="true">
        {formatAmount(remainingMg)}
      </span>
    </div>
  );
}
