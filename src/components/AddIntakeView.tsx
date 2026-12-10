"use client";

import { useEffect, useState } from "react";
import FavoritePicks from "@/components/FavoritePicks";
import FavoriteStar from "@/components/FavoriteStar";
import IntakeForm from "@/components/IntakeForm";
import PresetButtons from "@/components/PresetButtons";
import RecentPicks from "@/components/RecentPicks";
import { addFavorite, findFavorite, removeFavorite, useFavorites } from "@/lib/favorites/store";
import type { Favorite, NewFavorite } from "@/lib/favorites/types";
import { useI18n } from "@/lib/i18n/LangProvider";
import { formatMg } from "@/lib/intake/labels";
import { useRecentPicks, type RecentPick } from "@/lib/intake/recent";
import { addIntake, removeIntake } from "@/lib/intake/store";
import type { Intake, NewIntake } from "@/lib/intake/types";
import styles from "./AddIntakeView.module.css";

const TOAST_MS = 5000;

export default function AddIntakeView() {
  const [lastAdded, setLastAdded] = useState<Intake | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [recent, remember] = useRecentPicks();
  const { t, lang } = useI18n();
  // Re-render when favorites change, so the stars stay right.
  useFavorites();

  useEffect(() => {
    if (!lastAdded) return;
    const timer = setTimeout(() => setLastAdded(null), TOAST_MS);
    return () => clearTimeout(timer);
  }, [lastAdded]);

  async function add(input: NewIntake) {
    const saved = await addIntake(input);
    // On failure the store shows an error banner instead.
    if (!saved) return;
    setLastAdded(saved);
    // Presets are skipped (they have their own buttons), hand-made amounts are kept.
    remember({ substance: saved.substance, amountMg: saved.amountMg, label: saved.label });
  }

  function addAgain(pick: RecentPick | Favorite) {
    void add({ substance: pick.substance, amountMg: pick.amountMg, label: pick.label, takenAt: new Date().toISOString() });
  }

  function toggleFavorite(product: NewFavorite) {
    const saved = findFavorite(product);
    if (saved) void removeFavorite(saved.id);
    else void addFavorite(product);
  }

  function undo() {
    if (lastAdded) void removeIntake(lastAdded.id);
    setLastAdded(null);
  }

  return (
    <>
      <h1 className={styles.title}>{t("Lisa")}</h1>

      <FavoritePicks onPick={addAgain} />

      <RecentPicks
        picks={recent}
        onPick={addAgain}
        isFavorite={(pick) => Boolean(findFavorite(pick))}
        onToggleFavorite={toggleFavorite}
      />

      <PresetButtons
        isFavorite={(preset) => Boolean(findFavorite(preset))}
        onToggleFavorite={(preset) =>
          toggleFavorite({ substance: preset.substance, amountMg: preset.amountMg, label: preset.label })
        }
        onPick={(preset) =>
          add({
            substance: preset.substance,
            amountMg: preset.amountMg,
            label: preset.label,
            takenAt: new Date().toISOString(),
          })
        }
      />

      <div className={styles.more}>
        <button
          type="button"
          className={styles.moreButton}
          aria-expanded={showForm}
          aria-controls="manual-intake"
          onClick={() => setShowForm((open) => !open)}
        >
          <span className={styles.moreLabel}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
            {t("Muu kogus või aeg")}
          </span>
          <svg className={styles.chevron} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
        {showForm && (
          <div id="manual-intake" className={styles.formWrap}>
            <IntakeForm onSubmit={(intake) => void add({ ...intake, takenAt: intake.takenAt.toISOString() })} />
          </div>
        )}
      </div>

      <div role="status" aria-live="polite">
        {lastAdded && (
          <div className={styles.toast}>
            <span className={styles.toastText}>
              {t("Lisatud: {name}, {mg}", { name: t(lastAdded.label), mg: formatMg(lastAdded.amountMg, lang) })}
            </span>
            <FavoriteStar
              name={`${t(lastAdded.label)}, ${formatMg(lastAdded.amountMg, lang)}`}
              on={Boolean(findFavorite(lastAdded))}
              onToggle={() => toggleFavorite(lastAdded)}
            />
            <button type="button" className={styles.undo} onClick={undo}>
              {t("Võta tagasi")}
            </button>
          </div>
        )}
      </div>
    </>
  );
}
