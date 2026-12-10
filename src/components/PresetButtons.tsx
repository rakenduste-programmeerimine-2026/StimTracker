"use client";

import FavoriteStar from "@/components/FavoriteStar";
import { useI18n } from "@/lib/i18n/LangProvider";
import { formatAmount, formatMg, SUBSTANCE_LABEL } from "@/lib/intake/labels";
import { PRESET_GROUPS, PRESETS, type Preset } from "@/lib/intake/presets";
import { SUBSTANCES } from "@/lib/intake/substances";
import styles from "./PresetButtons.module.css";

type Props = {
  onPick: (preset: Preset) => void;
  // With these, each product card gets a star to keep it among the favorites.
  isFavorite?: (preset: Preset) => boolean;
  onToggleFavorite?: (preset: Preset) => void;
};

export default function PresetButtons({ onPick, isFavorite, onToggleFavorite }: Props) {
  const { t, lang } = useI18n();
  function grid(presets: readonly Preset[]) {
    return (
      <div className={styles.grid}>
        {presets.map((preset) => (
          <div key={preset.id} className={styles.card}>
            <button
              type="button"
              className={onToggleFavorite ? `${styles.button} ${styles.withStar}` : styles.button}
              onClick={() => onPick(preset)}
              aria-label={t("Lisa {name}, {mg}", { name: t(preset.label), mg: formatMg(preset.amountMg, lang) })}
            >
              <span className={styles.label}>{t(preset.label)}</span>
              <span className={styles.size}>
                {/* "500 ml · 32 mg/100 ml": size and strength on lines of their own */}
                {preset.size.split(" · ").map((part) => (
                  <span key={part}>{t(part)}</span>
                ))}
              </span>
              <span className={styles.amount}>
                {formatAmount(preset.amountMg, lang)}
                <span className={styles.unit}>mg</span>
              </span>
            </button>
            {onToggleFavorite && (
              <span className={styles.star}>
                <FavoriteStar
                  name={`${t(preset.label)}, ${formatMg(preset.amountMg, lang)}`}
                  on={isFavorite?.(preset) ?? false}
                  onToggle={() => onToggleFavorite(preset)}
                />
              </span>
            )}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div>
      {SUBSTANCES.map((substance) => {
        const presets = PRESETS.filter((preset) => preset.substance === substance);
        return (
          <section
            key={substance}
            className={`${styles.group} ${styles[substance]}`}
            aria-labelledby={`presets-${substance}`}
          >
            <h3 id={`presets-${substance}`} className={styles.heading}>
              {t(SUBSTANCE_LABEL[substance])}
            </h3>
            {PRESET_GROUPS[substance].map((group) => (
              <section key={group.id} className={styles.subgroup} aria-labelledby={`presets-${group.id}`}>
                <h4 id={`presets-${group.id}`} className={styles.subheading}>
                  {t(group.label)}
                </h4>
                {grid(presets.filter((preset) => preset.group === group.id))}
              </section>
            ))}
          </section>
        );
      })}
    </div>
  );
}
