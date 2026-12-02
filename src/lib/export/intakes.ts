import { toCsv } from "@/lib/export/csv";
import { SUBSTANCE_LABEL } from "@/lib/intake/labels";
import type { Intake } from "@/lib/intake/types";

// The user's intakes as a CSV file. Times are given in UTC (exact) and in
// the user's own time zone (readable); the server runs in UTC, so the
// browser tells which zone that is (?tz=Europe/Tallinn).

export const DEFAULT_TIME_ZONE = "UTC";

// Byte order mark: without it Excel reads UTF-8 as an old code page and
// shows "Ã¤" instead of "ä".
export const CSV_BOM = "﻿";

// An IANA time zone name the runtime knows, in its standard spelling, or UTC.
export function parseTimeZone(raw: unknown): string {
  if (typeof raw !== "string" || raw.length === 0 || raw.length > 64) return DEFAULT_TIME_ZONE;
  try {
    return new Intl.DateTimeFormat("en-GB", { timeZone: raw }).resolvedOptions().timeZone;
  } catch {
    return DEFAULT_TIME_ZONE;
  }
}

// "2026-11-25 16:05" in the given zone: sorts well and every spreadsheet
// reads it as a date.
export function localTime(iso: string, timeZone: string): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(iso));
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")} ${part("hour")}:${part("minute")}`;
}

// Decimal comma, like the rest of the app.
function amount(mg: number): string {
  return String(mg).replace(".", ",");
}

export function intakesToCsv(intakes: readonly Intake[], timeZone: string): string {
  const header = ["Aeg (UTC)", `Kohalik aeg (${timeZone})`, "Aine", "Kogus (mg)", "Nimetus"];
  const rows = intakes.map((intake) => [
    intake.takenAt,
    localTime(intake.takenAt, timeZone),
    SUBSTANCE_LABEL[intake.substance],
    amount(intake.amountMg),
    intake.label,
  ]);
  return CSV_BOM + toCsv([header, ...rows]);
}
