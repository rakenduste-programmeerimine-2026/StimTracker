// The languages of the UI. Estonian is the default and the source language:
// every text in the code is written in Estonian and translated on display
// (see translate.ts). No React imports here: server code uses this too.

export const LANGS = ["et", "en"] as const;
export type Lang = (typeof LANGS)[number];

export const DEFAULT_LANG: Lang = "et";

// Kept in a cookie, not localStorage, so the server renders the page in the
// chosen language and nothing flashes in Estonian first.
export const LANG_COOKIE = "stimtracker.lang";
// A year, renewed every time the user switches.
export const LANG_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

export function parseLang(value: unknown): Lang {
  return value === "en" ? "en" : DEFAULT_LANG;
}

// For toLocaleString and friends: dates, times and the decimal separator.
export const LOCALE: Record<Lang, string> = { et: "et-EE", en: "en-GB" };
