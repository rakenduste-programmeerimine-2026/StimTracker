"use client";

import Link from "next/link";
import { useState } from "react";
import { useNow } from "@/lib/hooks/useNow";
import { useI18n } from "@/lib/i18n/LangProvider";
import type { T } from "@/lib/i18n/translate";
import { groupByDay, type HistoryDay } from "@/lib/intake/history";
import { formatMg, SUBSTANCE_LABEL } from "@/lib/intake/labels";
import { isPending, loadIntakes, loadOlder, removeIntake, useIntakes } from "@/lib/intake/store";
import { SUBSTANCES } from "@/lib/intake/substances";
import { startOfLocalDay } from "@/lib/intake/today";
import type { Intake } from "@/lib/intake/types";
import styles from "./HistoryView.module.css";

function formatTime(iso: string, locale: string): string {
  return new Date(iso).toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" });
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;

// "Täna", "Eile" or e.g. "esmaspäev, 30. november".
function dayLabel(day: Date, today: Date, t: T, locale: string): string {
  const daysAgo = Math.round((today.getTime() - day.getTime()) / MS_PER_DAY);
  if (daysAgo === 0) return t("Täna");
  if (daysAgo === 1) return t("Eile");
  return day.toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long" });
}

// The backend's days (src/lib/intake/history.ts), with today always first so
// the page can say when nothing was added yet. An intake from after now (a
// phone clock slightly ahead) is not history yet.
function historyDays(intakes: readonly Intake[], now: Date): HistoryDay[] {
  const today = startOfLocalDay(now);
  const days = groupByDay(intakes.filter((i) => new Date(i.takenAt).getTime() <= now.getTime()));
  if (days[0]?.day.getTime() === today.getTime()) return days;
  return [{ day: today, intakes: [], totalMg: { caffeine: 0, nicotine: 0 } }, ...days];
}

type Props = {
  // Injected in tests so "now" is fixed.
  now?: Date;
};

// All intakes by day, newest first. Today and yesterday come with the Today
// page's data; older days load a page at a time with "Näita vanemaid".
export default function HistoryView(props: Props) {
  const { intakes, status, error, older } = useIntakes();
  const liveNow = useNow();
  const now = props.now ?? liveNow;
  // Id of the intake whose delete is waiting for confirmation.
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const { t, lang, locale } = useI18n();
  const time = (iso: string) => formatTime(iso, locale);
  const mg = (value: number) => formatMg(value, lang);

  if (!now) {
    return <h1 className={styles.title}>{t("Ajalugu")}</h1>;
  }

  function confirmDelete(id: string) {
    void removeIntake(id);
    setConfirmingId(null);
  }

  function row(intake: Intake) {
    const description = t("{name}, {mg} kell {time}", { name: t(intake.label), mg: mg(intake.amountMg), time: time(intake.takenAt) });
    return (
      <li
        key={intake.id}
        className={intake.substance === "nicotine" ? `${styles.item} ${styles.nicotineItem}` : styles.item}
      >
        <span className={styles.time}>{time(intake.takenAt)}</span>
        <span className={styles.what}>
          <span className={styles.label}>{t(intake.label)}</span>
          <span className={styles.amount}>
            {mg(intake.amountMg)} {t(SUBSTANCE_LABEL[intake.substance]).toLowerCase()}
          </span>
        </span>
        <span className={styles.actions}>
          {isPending(intake.id) ? (
            <span className={styles.saving}>{t("Salvestan…")}</span>
          ) : confirmingId === intake.id ? (
            <>
              <button
                type="button"
                className={styles.confirm}
                onClick={() => confirmDelete(intake.id)}
                aria-label={t("Kinnita: kustuta {name}", { name: description })}
              >
                {t("Kustuta")}
              </button>
              <button type="button" className={styles.cancel} onClick={() => setConfirmingId(null)}>
                {t("Loobu")}
              </button>
            </>
          ) : (
            <button
              type="button"
              className={styles.delete}
              onClick={() => setConfirmingId(intake.id)}
              aria-label={t("Kustuta {name}", { name: description })}
            >
              {t("Kustuta")}
            </button>
          )}
        </span>
      </li>
    );
  }

  if (status === "error") {
    return (
      <>
        <h1 className={styles.title}>{t("Ajalugu")}</h1>
        <div className={styles.loadError} role="alert">
          <p>{error && t(error)}</p>
          <button type="button" onClick={() => void loadIntakes()}>
            {t("Proovi uuesti")}
          </button>
        </div>
      </>
    );
  }

  if (status !== "ready") {
    return (
      <>
        <h1 className={styles.title}>{t("Ajalugu")}</h1>
        <p className={styles.empty} role="status">
          {t("Laen kirjeid…")}
        </p>
      </>
    );
  }

  const today = startOfLocalDay(now);
  const days = historyDays([...intakes, ...older.intakes], now);

  return (
    <>
      <h1 className={styles.title}>{t("Ajalugu")}</h1>

      {days.map((day) => {
        const headingId = `day-${day.day.getTime()}`;
        const label = dayLabel(day.day, today, t, locale);
        const totals = SUBSTANCES.filter((s) => day.totalMg[s] > 0);
        return (
          <section key={day.day.getTime()} className={styles.day} aria-labelledby={headingId}>
            <div className={styles.dayHead}>
              <h2 id={headingId} className={styles.dayTitle}>
                {label}
              </h2>
              {totals.length > 0 && (
                <p className={styles.totals}>
                  {totals.map((substance) => (
                    <span key={substance} className={styles[substance]}>
                      {mg(day.totalMg[substance])} {t(SUBSTANCE_LABEL[substance]).toLowerCase()}
                    </span>
                  ))}
                </p>
              )}
            </div>
            {day.intakes.length === 0 ? (
              <p className={styles.empty}>
                {t("Täna pole veel midagi lisatud.")} <Link href="/add">{t("Lisa")}</Link>
              </p>
            ) : (
              <ul className={styles.list} aria-label={t("{day}: kirjed", { day: label })}>
                {day.intakes.map(row)}
              </ul>
            )}
          </section>
        );
      })}

      <div className={styles.more}>
        {older.status === "error" ? (
          <div className={styles.loadError} role="alert">
            <p>{older.error && t(older.error)}</p>
            <button type="button" onClick={() => void loadOlder(now)}>
              {t("Proovi uuesti")}
            </button>
          </div>
        ) : older.hasMore ? (
          <button
            type="button"
            className={styles.moreButton}
            onClick={() => void loadOlder(now)}
            disabled={older.status === "loading"}
          >
            {older.status === "loading" ? t("Laen…") : t("Näita vanemaid")}
          </button>
        ) : (
          <p className={styles.end}>{t("Vanemaid kirjeid pole.")}</p>
        )}
      </div>
    </>
  );
}
