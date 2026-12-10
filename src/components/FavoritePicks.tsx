"use client";

import { useState } from "react";
import { dismissFavoritesError, loadFavorites, removeFavorite, useFavorites } from "@/lib/favorites/store";
import type { Favorite } from "@/lib/favorites/types";
import { useI18n } from "@/lib/i18n/LangProvider";
import { formatMg, SUBSTANCE_LABEL } from "@/lib/intake/labels";
import styles from "./FavoritePicks.module.css";

type Props = {
  onPick: (favorite: Favorite) => void;
};

// "Lemmikud" on the Add page: the user's favorite products, one tap each.
// "Muuda" switches the buttons to removing instead.
export default function FavoritePicks({ onPick }: Props) {
  const { status, favorites, error } = useFavorites();
  const [editing, setEditing] = useState(false);
  const { t, lang } = useI18n();

  // Nothing to show yet: no flicker while loading.
  if (status === "idle" || status === "loading") return null;

  const isEditing = editing && favorites.length > 0;

  return (
    <section className={styles.favorites} aria-labelledby="favorites-title">
      <div className={styles.head}>
        <h2 id="favorites-title" className={styles.heading}>
          {t("Lemmikud")}
        </h2>
        {favorites.length > 0 && (
          <button type="button" className={styles.edit} onClick={() => setEditing((on) => !on)} aria-pressed={isEditing}>
            {isEditing ? t("Valmis") : t("Muuda")}
          </button>
        )}
      </div>

      {status === "error" ? (
        <div className={styles.problem} role="alert">
          <p>{error && t(error)}</p>
          <button type="button" onClick={() => void loadFavorites()}>
            {t("Proovi uuesti")}
          </button>
        </div>
      ) : (
        error && (
          <div className={styles.problem} role="alert">
            <p>{t(error)}</p>
            <button type="button" onClick={dismissFavoritesError}>
              {t("Sulge")}
            </button>
          </div>
        )
      )}

      {status === "ready" && favorites.length === 0 && (
        <p className={styles.empty}>{t("Vajuta toote juures tähte, siis jääb see siia.")}</p>
      )}

      {favorites.length > 0 && (
        <ul className={styles.list}>
          {favorites.map((favorite) => {
            const what = `${t(favorite.label)}, ${formatMg(favorite.amountMg, lang)} ${t(SUBSTANCE_LABEL[favorite.substance]).toLowerCase()}`;
            return (
              <li key={favorite.id}>
                {isEditing ? (
                  <button
                    type="button"
                    className={`${styles.pick} ${styles.removing} ${styles[favorite.substance]}`}
                    onClick={() => void removeFavorite(favorite.id)}
                    aria-label={t("Eemalda lemmikutest: {name}", { name: what })}
                  >
                    <span className={styles.label}>{t(favorite.label)}</span>
                    <span className={styles.remove} aria-hidden="true">
                      {t("Eemalda")}
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    className={`${styles.pick} ${styles[favorite.substance]}`}
                    onClick={() => onPick(favorite)}
                    aria-label={t("Lisa {name}", { name: what })}
                  >
                    <span className={styles.label}>{t(favorite.label)}</span>
                    <span className={styles.amount}>{formatMg(favorite.amountMg, lang)}</span>
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
