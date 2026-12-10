import { formatAmount, formatMg } from "@/lib/intake/labels";
import { BODY_BAR_TOP_MG, caffeineZone, SINGLE_DOSE_CAFFEINE_MG, ZONE_TEXT, type BodyZone } from "@/lib/intake/bodyZone";
import { SLEEP_CAFFEINE_MG } from "@/lib/intake/sleep";
import styles from "./CaffeineBodyBar.module.css";

type Props = {
  // Caffeine estimated to be in the body now.
  remainingMg: number;
};

// One cell per 10 mg.
const CELL_MG = 10;

// Top to bottom: red above 200 mg, amber 50–200 mg, green up to 50 mg.
const BLOCKS: readonly { zone: BodyZone; from: number; to: number }[] = [
  { zone: "high", from: SINGLE_DOSE_CAFFEINE_MG, to: BODY_BAR_TOP_MG },
  { zone: "awake", from: SLEEP_CAFFEINE_MG, to: SINGLE_DOSE_CAFFEINE_MG },
  { zone: "sleep", from: 0, to: SLEEP_CAFFEINE_MG },
];

// Each cell's hue shifts a little from the one below, like the segments of a
// gauge dial: green at the bottom, through yellow and orange, red at the top.
export function cellHue(mg: number): number {
  if (mg < SLEEP_CAFFEINE_MG) return 145 - (mg / SLEEP_CAFFEINE_MG) * 35; // 145 → 110
  if (mg < SINGLE_DOSE_CAFFEINE_MG) {
    return 58 - ((mg - SLEEP_CAFFEINE_MG) / (SINGLE_DOSE_CAFFEINE_MG - SLEEP_CAFFEINE_MG)) * 30; // 58 → 28
  }
  return 18 - ((mg - SINGLE_DOSE_CAFFEINE_MG) / (BODY_BAR_TOP_MG - SINGLE_DOSE_CAFFEINE_MG)) * 18; // 18 → 0
}

// The thin column between the Today cylinders: caffeine in the body right
// now, as three outlined blocks of 10 mg cells with the thresholds between
// them. Cells light up to the current level; the number under the column
// takes the colour of the block it is in.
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
        {BLOCKS.map((block, i) => {
          const cells = (block.to - block.from) / CELL_MG;
          // Top cell first.
          const starts = Array.from({ length: cells }, (_, c) => block.to - (c + 1) * CELL_MG);
          return (
            <div key={block.zone} className={styles.blockWrap} style={{ flexGrow: cells }}>
              <div className={`${styles.block} ${styles[block.zone]}`}>
                <div className={styles.cells}>
                  {starts.map((start) => (
                    <span
                      key={start}
                      className={remainingMg > start ? `${styles.cell} ${styles.lit}` : styles.cell}
                      style={{ "--hue": cellHue(start + CELL_MG / 2) } as React.CSSProperties}
                    />
                  ))}
                </div>
              </div>
              {i < BLOCKS.length - 1 && (
                <span className={styles.mark} aria-hidden="true">
                  {block.from}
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
