"use client";

import FavoriteStar from "@/components/FavoriteStar";
import { PRESETS, type Preset } from "@/lib/intake/presets";
import { SUBSTANCES } from "@/lib/intake/substances";
import { SUBSTANCE_LABEL } from "@/lib/intake/labels";
import styles from "./PresetButtons.module.css";

type Props = {
  onPick: (preset: Preset) => void;
  // With these, each product card gets a star to keep it among the favorites.
  isFavorite?: (preset: Preset) => boolean;
  onToggleFavorite?: (preset: Preset) => void;
};

export default function PresetButtons({ onPick, isFavorite, onToggleFavorite }: Props) {
  return (
    <div>
      {SUBSTANCES.map((substance) => (
        <section
          key={substance}
          className={`${styles.group} ${styles[substance]}`}
          aria-labelledby={`presets-${substance}`}
        >
          <h3 id={`presets-${substance}`} className={styles.heading}>
            {SUBSTANCE_LABEL[substance]}
          </h3>
          <div className={styles.grid}>
            {PRESETS.filter((preset) => preset.substance === substance).map((preset) => (
              <div key={preset.id} className={styles.card}>
                <button
                  type="button"
                  className={onToggleFavorite ? `${styles.button} ${styles.withStar}` : styles.button}
                  onClick={() => onPick(preset)}
                  aria-label={`Lisa ${preset.label}, ${preset.amountMg} mg`}
                >
                  <span className={styles.label}>{preset.label}</span>
                  <span className={styles.size}>{preset.size}</span>
                  <span className={styles.amount}>
                    {preset.amountMg}
                    <span className={styles.unit}>mg</span>
                  </span>
                </button>
                {onToggleFavorite && (
                  <span className={styles.star}>
                    <FavoriteStar
                      name={`${preset.label}, ${preset.amountMg} mg`}
                      on={isFavorite?.(preset) ?? false}
                      onToggle={() => onToggleFavorite(preset)}
                    />
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
