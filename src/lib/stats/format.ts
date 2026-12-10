import { LOCALE, type Lang } from "@/lib/i18n/lang";

// Labels for the weekly statistics page, in Estonian (the default) or English.

// Monday = "E" ... Sunday = "P", indexed by Date.getDay() (0 = Sunday).
const WEEKDAY_SHORT: Record<Lang, string[]> = {
  et: ["P", "E", "T", "K", "N", "R", "L"],
  en: ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"],
};

export function weekdayShort(day: Date, lang: Lang = "et"): string {
  return WEEKDAY_SHORT[lang][day.getDay()];
}

// "esmaspäev, 23. nov" / "Monday 23 Nov"
export function dayLong(day: Date, lang: Lang = "et"): string {
  return day.toLocaleDateString(LOCALE[lang], { weekday: "long", day: "numeric", month: "short" });
}

// "22.–28. nov" or "28. nov – 4. dets" when the week spans two months.
// English: "22–28 Nov" or "28 Nov – 4 Dec".
export function weekLabel(from: Date, to: Date, lang: Lang = "et"): string {
  const month = (d: Date) => d.toLocaleDateString(LOCALE[lang], { month: "short" });
  const sameMonth = from.getMonth() === to.getMonth() && from.getFullYear() === to.getFullYear();
  if (lang === "en") {
    if (sameMonth) return `${from.getDate()}–${to.getDate()} ${month(to)}`;
    return `${from.getDate()} ${month(from)} – ${to.getDate()} ${month(to)}`;
  }
  if (sameMonth) return `${from.getDate()}.–${to.getDate()}. ${month(to)}`;
  return `${from.getDate()}. ${month(from)} – ${to.getDate()}. ${month(to)}`;
}

// Change against the week before, e.g. "+25% eelmisest nädalast".
// Small changes (under 5%) read as "sama mis eelmisel nädalal".
export function changeLabel(share: number | null, totalMg: number, lang: Lang = "et"): string {
  const en = lang === "en";
  if (share === null) {
    if (totalMg <= 0) return "";
    return en ? "nothing the week before" : "eelmisel nädalal polnud midagi";
  }
  const percent = Math.round(share * 100);
  if (Math.abs(percent) < 5) return en ? "same as the week before" : "sama mis eelmisel nädalal";
  const sign = percent > 0 ? "+" : "−";
  return en ? `${sign}${Math.abs(percent)}% from the week before` : `${sign}${Math.abs(percent)}% eelmisest nädalast`;
}

export function daysLabel(count: number, lang: Lang = "et"): string {
  if (lang === "en") return count === 1 ? "1 day" : `${count} days`;
  return count === 1 ? "1 päev" : `${count} päeva`;
}
