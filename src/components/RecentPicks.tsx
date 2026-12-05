"use client";

import FavoriteStar from "@/components/FavoriteStar";
import { formatMg, SUBSTANCE_LABEL } from "@/lib/intake/labels";
import type { RecentPick } from "@/lib/intake/recent";
import styles from "./RecentPicks.module.css";

type Props = {
  picks: readonly RecentPick[];
  onPick: (pick: RecentPick) => void;
  // With these, each amount gets a star to keep it among the favorites.
  isFavorite?: (pick: RecentPick) => boolean;
  onToggleFavorite?: (pick: RecentPick) => void;
};

// One tap to add again something the user added by hand before.
export default function RecentPicks({ picks, onPick, isFavorite, onToggleFavorite }: Props) {
  if (picks.length === 0) return null;

  return (
    <section className={styles.recent} aria-labelledby="recent-title">
      <h2 id="recent-title" className={styles.heading}>
        Viimati lisatud
      </h2>
      <div className={styles.list}>
        {picks.map((pick) => (
          <span key={`${pick.substance}-${pick.label}-${pick.amountMg}`} className={styles.item}>
            <button
              type="button"
              className={`${styles.chip} ${styles[pick.substance]}`}
              onClick={() => onPick(pick)}
              aria-label={`Lisa uuesti ${pick.label}, ${formatMg(pick.amountMg)} ${SUBSTANCE_LABEL[pick.substance].toLowerCase()}`}
            >
              <span className={styles.label}>{pick.label}</span>
              <span className={styles.amount}>{formatMg(pick.amountMg)}</span>
            </button>
            {onToggleFavorite && (
              <FavoriteStar
                name={`${pick.label}, ${formatMg(pick.amountMg)}`}
                on={isFavorite?.(pick) ?? false}
                onToggle={() => onToggleFavorite(pick)}
              />
            )}
          </span>
        ))}
      </div>
    </section>
  );
}
