"use client";

import { useLang } from "@/lib/i18n/LangProvider";
import styles from "./ThemeToggle.module.css";

// The flag of the current language; a tap switches to the other one.
// Drawn as SVG, because Windows shows flag emoji as two letters.
// The label is in the language it switches to, so whoever needs the
// switch can read it.
export default function LanguageToggle() {
  const { lang, setLang } = useLang();
  const next = lang === "et" ? "en" : "et";

  return (
    <button
      type="button"
      className={styles.toggle}
      onClick={() => setLang(next)}
      aria-label={next === "en" ? "Switch to English" : "Vaheta eesti keelele"}
      title={next === "en" ? "Switch to English" : "Vaheta eesti keelele"}
      lang={next}
    >
      {lang === "et" ? <EstonianFlag /> : <BritishFlag />}
    </button>
  );
}

function EstonianFlag() {
  return (
    <svg className={styles.flag} viewBox="0 0 33 21" aria-hidden="true" data-flag="et">
      <rect width="33" height="7" fill="#0072ce" />
      <rect y="7" width="33" height="7" fill="#000" />
      <rect y="14" width="33" height="7" fill="#fff" />
    </svg>
  );
}

function BritishFlag() {
  return (
    <svg className={styles.flag} viewBox="0 0 60 30" aria-hidden="true" data-flag="en">
      <clipPath id="lang-uk-clip">
        <path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z" />
      </clipPath>
      <path d="M0,0 v30 h60 v-30 z" fill="#012169" />
      <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6" />
      <path d="M0,0 L60,30 M60,0 L0,30" clipPath="url(#lang-uk-clip)" stroke="#c8102e" strokeWidth="4" />
      <path d="M30,0 v30 M0,15 h60" stroke="#fff" strokeWidth="10" />
      <path d="M30,0 v30 M0,15 h60" stroke="#c8102e" strokeWidth="6" />
    </svg>
  );
}
