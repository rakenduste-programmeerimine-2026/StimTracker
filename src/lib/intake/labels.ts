import { LOCALE, type Lang } from "@/lib/i18n/lang";
import type { Substance } from "@/lib/intake/substances";

// Display names in Estonian; translate with t() for the UI.
export const SUBSTANCE_LABEL: Record<Substance, string> = {
  caffeine: "Kofeiin",
  nicotine: "Nikotiin",
};

// "63 mg", "1,5 mg": whole milligrams from 10 mg up, otherwise one decimal
// at most (nicotine amounts are small). Decimal comma in Estonian, point in
// English.
export function formatMg(mg: number, lang: Lang = "et"): string {
  return `${formatAmount(mg, lang)} mg`;
}

// Just the number, for when "mg" is shown separately in a smaller size.
export function formatAmount(mg: number, lang: Lang = "et"): string {
  const digits = Math.abs(mg) >= 10 ? 0 : 1;
  return mg.toLocaleString(LOCALE[lang], { maximumFractionDigits: digits });
}
