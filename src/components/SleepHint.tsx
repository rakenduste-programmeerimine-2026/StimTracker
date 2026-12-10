import { useI18n } from "@/lib/i18n/LangProvider";
import { caffeineLowAt, SLEEP_CAFFEINE_MG, sleepTimeLabel } from "@/lib/intake/sleep";
import styles from "./SleepHint.module.css";

type Props = {
  // Caffeine estimated to be in the body now.
  remainingMg: number;
  now: Date;
};

// "Uneks valmis kell 23:10": when the caffeine drops below the sleep
// threshold if nothing more is taken.
export default function SleepHint({ remainingMg, now }: Props) {
  const at = caffeineLowAt(remainingMg, now);
  const { t, lang } = useI18n();

  return (
    <section className={styles.hint} aria-labelledby="sleep-title">
      <svg className={styles.icon} width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M20.5 14.5A8.5 8.5 0 1 1 9.5 3.5a7 7 0 0 0 11 11Z" />
      </svg>
      <div>
        <h2 id="sleep-title" className={styles.title}>
          {at ? t("Uneks valmis {time}", { time: sleepTimeLabel(at, now, lang) }) : t("Uneks valmis")}
        </h2>
        <p className={styles.text}>
          {at
            ? t("Siis on kofeiini alla {mg} mg, kui rohkem ei joo.", { mg: SLEEP_CAFFEINE_MG })
            : t("Kofeiini on alla {mg} mg, see ei tohiks und segada.", { mg: SLEEP_CAFFEINE_MG })}
        </p>
      </div>
    </section>
  );
}
