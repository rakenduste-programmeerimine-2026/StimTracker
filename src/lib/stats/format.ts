// Estonian labels for the weekly statistics page.

// Monday = "E" ... Sunday = "P", indexed by Date.getDay() (0 = Sunday).
const WEEKDAY_SHORT = ["P", "E", "T", "K", "N", "R", "L"];

export function weekdayShort(day: Date): string {
  return WEEKDAY_SHORT[day.getDay()];
}

// "esmaspäev, 23. nov"
export function dayLong(day: Date): string {
  return day.toLocaleDateString("et-EE", { weekday: "long", day: "numeric", month: "short" });
}

// "22.–28. nov" or "28. nov – 4. dets" when the week spans two months.
export function weekLabel(from: Date, to: Date): string {
  const month = (d: Date) => d.toLocaleDateString("et-EE", { month: "short" });
  if (from.getMonth() === to.getMonth() && from.getFullYear() === to.getFullYear()) {
    return `${from.getDate()}.–${to.getDate()}. ${month(to)}`;
  }
  return `${from.getDate()}. ${month(from)} – ${to.getDate()}. ${month(to)}`;
}

// Change against the week before, e.g. "+25% eelmisest nädalast".
// Small changes (under 5%) read as "sama mis eelmisel nädalal".
export function changeLabel(share: number | null, totalMg: number): string {
  if (share === null) return totalMg > 0 ? "eelmisel nädalal polnud midagi" : "";
  const percent = Math.round(share * 100);
  if (Math.abs(percent) < 5) return "sama mis eelmisel nädalal";
  return `${percent > 0 ? "+" : "−"}${Math.abs(percent)}% eelmisest nädalast`;
}

export function daysLabel(count: number): string {
  return count === 1 ? "1 päev" : `${count} päeva`;
}
