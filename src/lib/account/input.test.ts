import { describe, expect, it } from "vitest";
import { parseDeleteConfirmation } from "@/lib/account/input";

describe("parseDeleteConfirmation", () => {
  it("accepts the confirmation word", () => {
    expect(parseDeleteConfirmation({ confirm: "KUSTUTA" })).toEqual({ ok: true });
  });

  it("does not mind case or spaces around it", () => {
    expect(parseDeleteConfirmation({ confirm: "  kustuta " }).ok).toBe(true);
  });

  it("refuses anything else", () => {
    for (const confirm of ["", "jah", "KUSTUTA KÕIK", "KUSTUT", null, undefined]) {
      expect(parseDeleteConfirmation({ confirm })).toEqual({
        ok: false,
        errors: { confirm: "Kinnitamiseks kirjuta KUSTUTA." },
      });
    }
  });

  it("refuses a file instead of text", () => {
    expect(parseDeleteConfirmation({ confirm: new File(["KUSTUTA"], "x.txt") }).ok).toBe(false);
  });
});
