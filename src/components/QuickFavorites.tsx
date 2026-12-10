"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useFavorites } from "@/lib/favorites/store";
import type { Favorite } from "@/lib/favorites/types";
import { formatAmount, formatMg, SUBSTANCE_LABEL } from "@/lib/intake/labels";
import { presetFor } from "@/lib/intake/presets";
import { addIntake } from "@/lib/intake/store";
import styles from "./QuickFavorites.module.css";

const CONFIRM_MS = 4000;

// The favorites on the Today page, right under the gauges, so the usual
// coffee or pouch can be logged without leaving it. Each favorite is a full
// row with its size; the button below leads to the Add page, where products
// are starred.
export default function QuickFavorites() {
  const { status, favorites } = useFavorites();
  const [added, setAdded] = useState<string | null>(null);

  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(null), CONFIRM_MS);
    return () => clearTimeout(timer);
  }, [added]);

  if (status !== "ready") return null;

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
        Lemmikud
      </h2>
      {favorites.length === 0 ? (
        <p className={styles.hint}>Pane Lisa lehel tootele täht, siis saad selle siit ühe vajutusega lisada.</p>
      ) : (
        <ul className={styles.list}>
          {favorites.map((favorite) => {
            const detail = presetFor(favorite)?.size ?? SUBSTANCE_LABEL[favorite.substance];
            return (
              <li key={favorite.id}>
                <button
                  type="button"
                  className={`${styles.row} ${styles[favorite.substance]}`}
                  onClick={() => void add(favorite)}
                  aria-label={`Lisa ${favorite.label}, ${formatMg(favorite.amountMg)} ${SUBSTANCE_LABEL[favorite.substance].toLowerCase()}`}
                >
                  <span className={styles.text}>
                    <span className={styles.label}>{favorite.label}</span>
                    <span className={styles.detail}>{detail}</span>
                  </span>
                  <span className={styles.amount}>
                    {formatAmount(favorite.amountMg)}
                    <span className={styles.unit}>mg</span>
                  </span>
                  <span className={styles.plus} aria-hidden="true">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <p className={styles.added} role="status">
        {added}
      </p>
      <Link href="/add" className={styles.manage}>
        Lisa lemmikuid
      </Link>
    </section>
  );
}
