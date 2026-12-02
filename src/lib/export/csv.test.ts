import { describe, expect, it } from "vitest";
import { plainCell, toCsv } from "@/lib/export/csv";

describe("toCsv", () => {
  it("joins cells with semicolons and ends every line with CRLF", () => {
    expect(toCsv([["Aeg", "Kogus"], ["2026-11-25", "95"]])).toBe("Aeg;Kogus\r\n2026-11-25;95\r\n");
  });

  it("quotes cells with the delimiter, quotes or line breaks", () => {
    expect(toCsv([["Kohv; suur", 'Topelt "espresso"', "rida\nkaks"]])).toBe(
      '"Kohv; suur";"Topelt ""espresso""";"rida\nkaks"\r\n',
    );
  });

  it("leaves commas alone with the semicolon delimiter", () => {
    expect(toCsv([["1,5"]])).toBe("1,5\r\n");
  });

  it("can use another delimiter", () => {
    expect(toCsv([["1,5", "a"]], ",")).toBe('"1,5",a\r\n');
  });

  it("gives an empty string for no rows", () => {
    expect(toCsv([])).toBe("");
  });
});

describe("plainCell", () => {
  it("turns cells that a spreadsheet would run into plain text", () => {
    for (const cell of ['=HYPERLINK("https://evil.example","Kohv")', "+1+1", "-2+3", "@SUM(A1)", "\tKohv", "\r=1"]) {
      expect(plainCell(cell), cell).toBe(`'${cell}`);
    }
  });

  it("leaves ordinary cells alone", () => {
    for (const cell of ["Espresso", "95", "1,5", "2026-11-25 16:05", "Kohv = hea", ""]) {
      expect(plainCell(cell)).toBe(cell);
    }
  });

  it("is used for every cell of the CSV", () => {
    expect(toCsv([["=1+1", "ok"]])).toBe("'=1+1;ok\r\n");
  });
});
