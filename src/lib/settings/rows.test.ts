import { describe, expect, it } from "vitest";
import { rowToSettings, toSettingsRow, type SettingsRow } from "@/lib/settings/rows";

describe("rowToSettings", () => {
  it("converts a stored row", () => {
    expect(rowToSettings({ caffeine_limit_mg: 400, nicotine_limit_mg: null })).toEqual({
      caffeineLimitMg: 400,
      nicotineLimitMg: null,
    });
  });

  it("gives no limits when the user has no row yet", () => {
    expect(rowToSettings(null)).toEqual({ caffeineLimitMg: null, nicotineLimitMg: null });
  });

  it("does not hand out the shared NO_LIMITS object", () => {
    const settings = rowToSettings(null);
    settings.caffeineLimitMg = 400;
    expect(rowToSettings(null).caffeineLimitMg).toBeNull();
  });

  it("reads a numeric column that arrives as a string", () => {
    const row = { caffeine_limit_mg: "250", nicotine_limit_mg: "12" } as unknown as SettingsRow;
    expect(rowToSettings(row)).toEqual({ caffeineLimitMg: 250, nicotineLimitMg: 12 });
  });

  it("treats an unreadable limit as no limit", () => {
    const row = { caffeine_limit_mg: "abc", nicotine_limit_mg: 0 } as unknown as SettingsRow;
    expect(rowToSettings(row)).toEqual({ caffeineLimitMg: null, nicotineLimitMg: null });
  });
});

describe("toSettingsRow", () => {
  it("sends only the limit columns", () => {
    expect(toSettingsRow({ caffeineLimitMg: 400, nicotineLimitMg: null })).toEqual({
      caffeine_limit_mg: 400,
      nicotine_limit_mg: null,
    });
  });
});
