"use client";

import Link from "next/link";
import DayChart from "@/components/DayChart";
import SleepHint from "@/components/SleepHint";
import SubstanceCard from "@/components/SubstanceCard";
import { useNow } from "@/lib/hooks/useNow";
import { dayCurve } from "@/lib/intake/curve";
import { loadIntakes, useIntakes } from "@/lib/intake/store";
import { summarizeToday, todaysIntakes } from "@/lib/intake/today";
import type { Intake } from "@/lib/intake/types";
import { useSettings } from "@/lib/settings/store";
import { limitFor, type Settings } from "@/lib/settings/types";
import styles from "./TodayView.module.css";

type Props = {
  // Injected in tests; the page uses the live store and clock.
  intakes?: readonly Intake[];
  now?: Date;
  settings?: Settings;
};

export default function TodayView(props: Props) {
  const store = useIntakes();
  const savedSettings = useSettings().settings;
  const settings = props.settings ?? savedSettings;
  const liveNow = useNow();
  const intakes = props.intakes ?? store.intakes;
  const status = props.intakes ? "ready" : store.status;
  const now = props.now ?? liveNow;

  // Until the clock is known on the client, render only the heading so the
  // server HTML and the first client render are identical.
  if (!now) {
    return <h1 className={styles.title}>Täna</h1>;
  }

  const summaries = summarizeToday(intakes, now);
  const nothingToday = status === "ready" && summaries.every((s) => s.count === 0);
  const caffeine = summaries.find((s) => s.substance === "caffeine");

  return (
    <>
      <h1 className={styles.title}>Täna</h1>
      <p className={styles.date}>
        {now.toLocaleDateString("et-EE", { weekday: "long", day: "numeric", month: "long" })}
      </p>

      {(status === "idle" || status === "loading") && (
        <p className={styles.status} role="status">
          Laen tänaseid kirjeid…
        </p>
      )}

      {status === "error" && (
        <div className={styles.loadError} role="alert">
          <p>{store.error}</p>
          <button type="button" onClick={() => void loadIntakes()}>
            Proovi uuesti
          </button>
        </div>
      )}

      <div className={styles.gauges}>
        {summaries.map((summary) => (
          <SubstanceCard key={summary.substance} summary={summary} limitMg={limitFor(settings, summary.substance)} />
        ))}
      </div>

      {caffeine && caffeine.count > 0 && <SleepHint remainingMg={caffeine.remainingMg} now={now} />}

      {summaries.some((s) => s.count > 0) && (
        <section className={styles.curves} aria-labelledby="curves-title">
          <h2 id="curves-title" className={styles.sectionTitle}>
            Päeva jooksul
          </h2>
          {summaries
            .filter((s) => s.count > 0)
            .map((s) => {
              const doses = todaysIntakes(intakes, now)
                .filter((i) => i.substance === s.substance)
                .map((i) => ({ amountMg: i.amountMg, takenAt: new Date(i.takenAt) }));
              return <DayChart key={s.substance} substance={s.substance} curve={dayCurve(doses, s.substance, now)} now={now} />;
            })}
          <p className={styles.legend}>Katkendjoon näitab, kuidas kogus langeb, kui rohkem ei lisa.</p>
        </section>
      )}

      {nothingToday && (
        <div className={styles.empty}>
          <p>Täna pole veel midagi lisatud.</p>
          <Link href="/add" className={styles.cta}>
            Lisa esimene
          </Link>
        </div>
      )}

      <p className={styles.note}>
        Kehas oleva koguse hinnang põhineb keskmistel poolestusaegadel (kofeiin 5 h, nikotiin 2 h). See on
        ligikaudne ja ei ole meditsiiniline nõuanne.
      </p>
    </>
  );
}
