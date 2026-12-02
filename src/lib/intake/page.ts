import { parseIntakeId, parseIsoTime } from "@/lib/intake/input";

// Paging through the history, newest first. Each page ends with a cursor
// (the time and id of its last intake); the next request sends it back and
// gets the intakes after it. Unlike "skip the first 50", a cursor does not
// shift when an intake is added or deleted between two pages.

export const DEFAULT_PAGE_SIZE = 50;
export const MAX_PAGE_SIZE = 100;

export type IntakeCursor = { takenAt: string; id: string };

// What the history page sends: no cursor for the first page.
export type IntakePageRequest = { before?: IntakeCursor | null; limit?: number };

export type ParsedPageRequest = { cursor: IntakeCursor | null; limit: number };

// The cursor comes back from the browser, so it is checked like any other
// input: a real time with a zone and a real id, nothing else.
export function parseCursor(value: unknown): IntakeCursor | null {
  if (typeof value !== "object" || value === null) return null;
  const v = value as Record<string, unknown>;
  const takenAt = parseIsoTime(v.takenAt);
  const id = parseIntakeId(v.id);
  if (!takenAt || !id) return null;
  return { takenAt: takenAt.toISOString(), id };
}

export function parsePageRequest(input: unknown): ParsedPageRequest | null {
  const v = typeof input === "object" && input !== null ? (input as Record<string, unknown>) : {};

  let limit = DEFAULT_PAGE_SIZE;
  if (v.limit !== undefined) {
    if (typeof v.limit !== "number" || !Number.isInteger(v.limit) || v.limit < 1 || v.limit > MAX_PAGE_SIZE) {
      return null;
    }
    limit = v.limit;
  }

  if (v.before === undefined || v.before === null) return { cursor: null, limit };
  const cursor = parseCursor(v.before);
  return cursor ? { cursor, limit } : null;
}
