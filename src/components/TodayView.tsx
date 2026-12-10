"use client";

import Link from "next/link";
import { Fragment } from "react";
import CaffeineBodyBar from "@/components/CaffeineBodyBar";
import DayChart from "@/components/DayChart";
import QuickFavorites from "@/components/QuickFavorites";
import SleepHint from "@/components/SleepHint";
import SubstanceCard from "@/components/SubstanceCard";
import { useNow } from "@/lib/hooks/useNow";
import { useI18n } from "@/lib/i18n/LangProvider";
import { dayCurve } from "@/lib/intake/curve";
import { loadIntakes, useIntakes } from "@/lib/intake/store";
import { summarizeToday } from "@/lib/intake/today";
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
  const { t, locale } = useI18n();
  const savedSettings = useSettings().settings;
  const settings = props.settings ?? savedSettings;
  // Read the clock again whenever the intakes change, so one just added counts.
  const liveNow = useNow(60_000, store.intakes);
  const intakes = props.intakes ?? store.intakes;
  const status = props.intakes ? "ready" : store.status;
  const now = props.now ?? liveNow;

  // Until the clock is known on the client, render only the heading so the
  // server HTML and the first client render are identical.
  if (!now) {
    return <h1 className={styles.title}>{t("Täna")}</h1>;
  }

  const summaries = summarizeToday(intakes, now);
  // Something taken today, or still in the body from yesterday.
  const active = summaries.filter((s) => s.count > 0 || s.carriedMg > 0);
  const nothingToday = status === "ready" && active.length === 0;
  const caffeine = active.find((s) => s.substance === "caffeine");

  return (
    <>
      <h1 className={styles.title}>{t("Täna")}</h1>
      <p className={styles.date}>
        {now.toLocaleDateString(locale, {
          weekday: "long",
          day: "numeric",
          month: "long",
        })}
      </p>

      {(status === "idle" || status === "loading") && (
        <p className={styles.status} role="status">
          {t("Laen tänaseid kirjeid…")}
        </p>
      )}

      {status === "error" && (
        <div className={styles.loadError} role="alert">
          <p>{store.error && t(store.error)}</p>
          <button type="button" onClick={() => void loadIntakes()}>
            {t("Proovi uuesti")}
          </button>
        </div>
      )}

      {/* Caffeine cylinder | caffeine in the body now | nicotine cylinder */}
      <div className={styles.gauges}>
        {summaries.map((summary) => (
          <Fragment key={summary.substance}>
            <SubstanceCard summary={summary} limitMg={limitFor(settings, summary.substance)} />
            {summary.substance === "caffeine" && <CaffeineBodyBar remainingMg={summary.remainingMg} />}
          </Fragment>
        ))}
      </div>
      <p className={styles.gaugeKey}>
        {t(
          "Silinder: täna kokku, katkendjoon on sinu päevalimiit. Keskmine riba: kofeiin kehas praegu (alla 50 mg ei sega und, üle 200 mg on rohkem kui üks ohutu doos).",
        )}
      </p>

      {/* Live page only: tests pass their own intakes and no favorites. */}
      {!props.intakes && status === "ready" && <QuickFavorites />}

      {caffeine && <SleepHint remainingMg={caffeine.remainingMg} now={now} />}

      {active.length > 0 && (
        <section className={styles.curves} aria-labelledby="curves-title">
          <h2 id="curves-title" className={styles.sectionTitle}>
            {t("Päeva jooksul")}
          </h2>
          {active.map((s) => {
            // Yesterday's doses too, so the curve starts at what was left at midnight.
            const doses = intakes
              .filter((i) => i.substance === s.substance)
              .map((i) => ({
                amountMg: i.amountMg,
                takenAt: new Date(i.takenAt),
              }));
            return (
              <DayChart
                key={s.substance}
                substance={s.substance}
                curve={dayCurve(doses, s.substance, now)}
                now={now}
                doses={doses}
              />
            );
          })}
          <p className={styles.legend}>
            {t("Pidev joon: kehas kuni praeguseni. Katkendjoon: kuidas kogus langeb, kui rohkem ei lisa. Kolmnurgad: lisamise ajad.")}
          </p>
        </section>
      )}

      {nothingToday && (
        <div className={styles.empty}>
          <p>{t("Täna pole veel midagi lisatud.")}</p>
          <Link href="/add" className={styles.cta}>
            {t("Lisa esimene")}
          </Link>
        </div>
      )}

      <p className={styles.note}>
        {t(
          "Kehas oleva koguse hinnang põhineb keskmistel poolestusaegadel (kofeiin 5 h, nikotiin 2 h). See on ligikaudne ja ei ole meditsiiniline nõuanne.",
        )}
      </p>
    </>
  );
}
