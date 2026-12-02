"use client";

import Link from "next/link";
import { useState } from "react";
import { useNow } from "@/lib/hooks/useNow";
import { groupByDay, type HistoryDay } from "@/lib/intake/history";
import { formatMg, SUBSTANCE_LABEL } from "@/lib/intake/labels";
import { isPending, loadIntakes, loadOlder, removeIntake, useIntakes } from "@/lib/intake/store";
import { SUBSTANCES } from "@/lib/intake/substances";
import { startOfLocalDay } from "@/lib/intake/today";
import type { Intake } from "@/lib/intake/types";
import styles from "./HistoryView.module.css";

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("et-EE", { hour: "2-digit", minute: "2-digit" });
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;

// "Täna", "Eile" or e.g. "esmaspäev, 30. november".
function dayLabel(day: Date, today: Date): string {
  const daysAgo = Math.round((today.getTime() - day.getTime()) / MS_PER_DAY);
  if (daysAgo === 0) return "Täna";
  if (daysAgo === 1) return "Eile";
  return day.toLocaleDateString("et-EE", { weekday: "long", day: "numeric", month: "long" });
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

  if (!now) {
    return <h1 className={styles.title}>Ajalugu</h1>;
  }

  function confirmDelete(id: string) {
    void removeIntake(id);
    setConfirmingId(null);
  }

  function row(intake: Intake) {
    const description = `${intake.label}, ${formatMg(intake.amountMg)} kell ${formatTime(intake.takenAt)}`;
    return (
      <li
        key={intake.id}
        className={intake.substance === "nicotine" ? `${styles.item} ${styles.nicotineItem}` : styles.item}
      >
        <span className={styles.time}>{formatTime(intake.takenAt)}</span>
        <span className={styles.what}>
          <span className={styles.label}>{intake.label}</span>
          <span className={styles.amount}>
            {formatMg(intake.amountMg)} {SUBSTANCE_LABEL[intake.substance].toLowerCase()}
          </span>
        </span>
        <span className={styles.actions}>
          {isPending(intake.id) ? (
            <span className={styles.saving}>Salvestan…</span>
          ) : confirmingId === intake.id ? (
            <>
              <button
                type="button"
                className={styles.confirm}
                onClick={() => confirmDelete(intake.id)}
                aria-label={`Kinnita: kustuta ${description}`}
              >
                Kustuta
              </button>
              <button type="button" className={styles.cancel} onClick={() => setConfirmingId(null)}>
                Loobu
              </button>
            </>
          ) : (
            <button
              type="button"
              className={styles.delete}
              onClick={() => setConfirmingId(intake.id)}
              aria-label={`Kustuta ${description}`}
            >
              Kustuta
            </button>
          )}
        </span>
      </li>
    );
  }

  if (status === "error") {
    return (
      <>
        <h1 className={styles.title}>Ajalugu</h1>
        <div className={styles.loadError} role="alert">
          <p>{error}</p>
          <button type="button" onClick={() => void loadIntakes()}>
            Proovi uuesti
          </button>
        </div>
      </>
    );
  }

  if (status !== "ready") {
    return (
      <>
        <h1 className={styles.title}>Ajalugu</h1>
        <p className={styles.empty} role="status">
          Laen kirjeid…
        </p>
      </>
    );
  }

  const today = startOfLocalDay(now);
  const days = historyDays([...intakes, ...older.intakes], now);

  return (
    <>
      <h1 className={styles.title}>Ajalugu</h1>

      {days.map((day) => {
        const headingId = `day-${day.day.getTime()}`;
        const label = dayLabel(day.day, today);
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
                      {formatMg(day.totalMg[substance])} {SUBSTANCE_LABEL[substance].toLowerCase()}
                    </span>
                  ))}
                </p>
              )}
            </div>
            {day.intakes.length === 0 ? (
              <p className={styles.empty}>
                Täna pole veel midagi lisatud. <Link href="/add">Lisa</Link>
              </p>
            ) : (
              <ul className={styles.list} aria-label={`${label}: kirjed`}>
                {day.intakes.map(row)}
              </ul>
            )}
          </section>
        );
      })}

      <div className={styles.more}>
        {older.status === "error" ? (
          <div className={styles.loadError} role="alert">
            <p>{older.error}</p>
            <button type="button" onClick={() => void loadOlder(now)}>
              Proovi uuesti
            </button>
          </div>
        ) : older.hasMore ? (
          <button
            type="button"
            className={styles.moreButton}
            onClick={() => void loadOlder(now)}
            disabled={older.status === "loading"}
          >
            {older.status === "loading" ? "Laen…" : "Näita vanemaid"}
          </button>
        ) : (
          <p className={styles.end}>Vanemaid kirjeid pole.</p>
        )}
      </div>
    </>
  );
}
