import { describe, expect, it } from "vitest";
import { CSV_BOM, intakesToCsv, localTime, parseTimeZone } from "@/lib/export/intakes";
import type { Intake } from "@/lib/intake/types";

const espresso: Intake = {
  id: "11111111-1111-4111-8111-111111111111",
  substance: "caffeine",
  amountMg: 63,
  takenAt: "2026-11-25T14:05:00.000Z",
  label: "Espresso",
};
const snus: Intake = {
  id: "22222222-2222-4222-8222-222222222222",
  substance: "nicotine",
  amountMg: 1.5,
  takenAt: "2026-07-01T21:30:00.000Z",
  label: "Snus; mini",
};

describe("parseTimeZone", () => {
  it("accepts a known time zone in its standard spelling", () => {
    expect(parseTimeZone("Europe/Tallinn")).toBe("Europe/Tallinn");
    expect(parseTimeZone("europe/tallinn")).toBe("Europe/Tallinn");
  });

  it("falls back to UTC for anything else", () => {
    for (const raw of [undefined, null, "", "Mars/Olympus", "Europe/Tallinn<script>", "x".repeat(100), 3]) {
      expect(parseTimeZone(raw)).toBe("UTC");
    }
  });
});

describe("localTime", () => {
  it("shows the time in the user's zone, winter and summer", () => {
    expect(localTime("2026-11-25T14:05:00.000Z", "Europe/Tallinn")).toBe("2026-11-25 16:05");
    expect(localTime("2026-07-01T21:30:00.000Z", "Europe/Tallinn")).toBe("2026-07-02 00:30");
  });

  it("uses a 24-hour clock", () => {
    expect(localTime("2026-11-25T00:15:00.000Z", "UTC")).toBe("2026-11-25 00:15");
  });
});

describe("intakesToCsv", () => {
  const csv = intakesToCsv([espresso, snus], "Europe/Tallinn");
  const lines = csv.slice(CSV_BOM.length).split("\r\n");

  it("starts with a byte order mark for Excel", () => {
    expect(csv.startsWith(CSV_BOM)).toBe(true);
  });

  it("names the columns in Estonian, with the time zone", () => {
    expect(lines[0]).toBe("Aeg (UTC);Kohalik aeg (Europe/Tallinn);Aine;Kogus (mg);Nimetus");
  });

  it("writes one line per intake with a decimal comma", () => {
    expect(lines[1]).toBe("2026-11-25T14:05:00.000Z;2026-11-25 16:05;Kofeiin;63;Espresso");
    expect(lines[2]).toBe('2026-07-01T21:30:00.000Z;2026-07-02 00:30;Nikotiin;1,5;"Snus; mini"');
    expect(lines[3]).toBe("");
  });

  it("writes only the header when there is nothing to export", () => {
    expect(intakesToCsv([], "UTC")).toBe(`${CSV_BOM}Aeg (UTC);Kohalik aeg (UTC);Aine;Kogus (mg);Nimetus\r\n`);
  });
});
