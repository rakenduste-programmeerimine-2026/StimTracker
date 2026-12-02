import { describe, expect, it } from "vitest";
import { DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE, parseCursor, parsePageRequest } from "@/lib/intake/page";

const ID = "0A1B2C3D-4E5F-4A6B-8C7D-9E0F1A2B3C4D";

describe("parseCursor", () => {
  it("reads the time and id of the last intake", () => {
    expect(parseCursor({ takenAt: "2026-11-25T16:05:00+02:00", id: ID })).toEqual({
      takenAt: "2026-11-25T14:05:00.000Z",
      id: ID.toLowerCase(),
    });
  });

  it("refuses anything that is not a real cursor", () => {
    for (const value of [
      null,
      "2026-11-25T14:05:00.000Z",
      { takenAt: "2026-11-25T14:05:00", id: ID },
      { takenAt: "2026-11-25T14:05:00.000Z", id: "1" },
      { takenAt: "2026-11-25T14:05:00.000Z)", id: ID },
      { takenAt: "2026-11-25T14:05:00.000Z", id: `${ID},id.gt.0` },
    ]) {
      expect(parseCursor(value), JSON.stringify(value)).toBeNull();
    }
  });
});

describe("parsePageRequest", () => {
  it("gives the first page with the default size", () => {
    expect(parsePageRequest(undefined)).toEqual({ cursor: null, limit: DEFAULT_PAGE_SIZE });
    expect(parsePageRequest({})).toEqual({ cursor: null, limit: DEFAULT_PAGE_SIZE });
    expect(parsePageRequest({ before: null, limit: 20 })).toEqual({ cursor: null, limit: 20 });
  });

  it("gives a later page from the cursor", () => {
    expect(parsePageRequest({ before: { takenAt: "2026-11-25T14:05:00.000Z", id: ID } })).toEqual({
      cursor: { takenAt: "2026-11-25T14:05:00.000Z", id: ID.toLowerCase() },
      limit: DEFAULT_PAGE_SIZE,
    });
  });

  it("refuses a page size outside 1 to the maximum", () => {
    for (const limit of [0, -1, 2.5, MAX_PAGE_SIZE + 1, "50", Number.NaN]) {
      expect(parsePageRequest({ limit }), String(limit)).toBeNull();
    }
    expect(parsePageRequest({ limit: MAX_PAGE_SIZE })?.limit).toBe(MAX_PAGE_SIZE);
  });

  it("refuses a broken cursor instead of starting over", () => {
    expect(parsePageRequest({ before: { takenAt: "yesterday", id: ID } })).toBeNull();
  });
});
