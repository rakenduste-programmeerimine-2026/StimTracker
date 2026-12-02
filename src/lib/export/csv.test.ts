import { describe, expect, it } from "vitest";
import { toCsv } from "@/lib/export/csv";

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
