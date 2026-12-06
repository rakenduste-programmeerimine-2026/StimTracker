"use client";

import { useEffect, useState } from "react";
import { useFavorites } from "@/lib/favorites/store";
import type { Favorite } from "@/lib/favorites/types";
import { formatMg, SUBSTANCE_LABEL } from "@/lib/intake/labels";
import { addIntake } from "@/lib/intake/store";
import styles from "./QuickFavorites.module.css";

const CONFIRM_MS = 4000;

// The favorites on the Today page, so the usual coffee or pouch can be logged
// without leaving it. Hidden until the user has favorites (they are managed
// on the Add page).
export default function QuickFavorites() {
  const { status, favorites } = useFavorites();
  const [added, setAdded] = useState<string | null>(null);

  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(null), CONFIRM_MS);
    return () => clearTimeout(timer);
  }, [added]);

  if (status !== "ready" || favorites.length === 0) return null;

  async function add(favorite: Favorite) {
    const saved = await addIntake({
      substance: favorite.substance,
      amountMg: favorite.amountMg,
      label: favorite.label,
      takenAt: new Date().toISOString(),
    });
    // On failure the intake store shows its error banner.
    if (saved) setAdded(`Lisatud: ${saved.label}, ${formatMg(saved.amountMg)}`);
  }

  return (
    <section className={styles.quick} aria-labelledby="quick-title">
      <h2 id="quick-title" className={styles.heading}>
        Lisa lemmik
      </h2>
      <ul className={styles.list}>
        {favorites.map((favorite) => (
          <li key={favorite.id}>
            <button
              type="button"
              className={`${styles.chip} ${styles[favorite.substance]}`}
              onClick={() => void add(favorite)}
              aria-label={`Lisa ${favorite.label}, ${formatMg(favorite.amountMg)} ${SUBSTANCE_LABEL[favorite.substance].toLowerCase()}`}
            >
              <span className={styles.label}>{favorite.label}</span>
              <span className={styles.amount}>{formatMg(favorite.amountMg)}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className={styles.added} role="status">
        {added}
      </p>
    </section>
  );
}
