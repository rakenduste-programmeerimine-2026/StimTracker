import { LOCALE, type Lang } from "@/lib/i18n/lang";
import { HALF_LIFE_HOURS } from "@/lib/intake/substances";

// When is there little enough caffeine left to fall asleep easily?
// About 50 mg (half an espresso) is a common rule of thumb; like the rest of
// the estimate it is a rough guide, not medical advice.
export const SLEEP_CAFFEINE_MG = 50;

const MS_PER_HOUR = 60 * 60 * 1000;
const ROUND_TO_MS = 5 * 60 * 1000;

// The moment the caffeine now in the body drops to `thresholdMg`, assuming
// nothing more is taken. Every dose shrinks at the same rate, so the total
// does too: remaining(t) = remainingNow * 0.5^(hours / halfLife).
// Returns null when the level is already at or below the threshold.
// Rounded up to the next 5 minutes, so the time is never too early.
export function caffeineLowAt(remainingMg: number, now: Date, thresholdMg = SLEEP_CAFFEINE_MG): Date | null {
  if (!Number.isFinite(remainingMg) || remainingMg <= thresholdMg) return null;
  const hours = HALF_LIFE_HOURS.caffeine * Math.log2(remainingMg / thresholdMg);
  const at = now.getTime() + hours * MS_PER_HOUR;
  return new Date(Math.ceil(at / ROUND_TO_MS) * ROUND_TO_MS);
}

function sameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

// "kell 23:10", "homme kell 01:20", or for later days "laup 4. dets kell 09:05".
// In English "at 23:10", "tomorrow at 01:20", "Sat 4 Dec at 09:05".
export function sleepTimeLabel(at: Date, now: Date, lang: Lang = "et"): string {
  const en = lang === "en";
  const time = at.toLocaleTimeString(LOCALE[lang], { hour: "2-digit", minute: "2-digit" });
  if (sameDay(at, now)) return en ? `at ${time}` : `kell ${time}`;
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  if (sameDay(at, tomorrow)) return en ? `tomorrow at ${time}` : `homme kell ${time}`;
  const day = at.toLocaleDateString(LOCALE[lang], { weekday: "short", day: "numeric", month: "short" });
  return en ? `${day} at ${time}` : `${day} kell ${time}`;
}
