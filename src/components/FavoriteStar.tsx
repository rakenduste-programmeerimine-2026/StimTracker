"use client";

import { useT } from "@/lib/i18n/LangProvider";
import styles from "./FavoriteStar.module.css";

type Props = {
  // Name of the product, for the screen reader label.
  name: string;
  on: boolean;
  onToggle: () => void;
};

// Marks a product as a favorite, or unmarks it. A star outline when off,
// filled when on.
export default function FavoriteStar({ name, on, onToggle }: Props) {
  const t = useT();
  return (
    <button
      type="button"
      className={on ? `${styles.star} ${styles.on}` : styles.star}
      onClick={onToggle}
      aria-pressed={on}
      aria-label={on ? t("Eemalda lemmikutest: {name}", { name }) : t("Lisa lemmikuks: {name}", { name })}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M12 3.5l2.6 5.3 5.9.9-4.25 4.15 1 5.85L12 16.95 6.75 19.7l1-5.85L3.5 9.7l5.9-.9z"
          fill={on ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}
