import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  SETTINGS_LOAD_FAILED,
  SETTINGS_NOT_SIGNED_IN,
  SETTINGS_OUT_OF_RANGE,
  SETTINGS_SAVE_FAILED,
  settingsDbErrorMessage,
} from "@/lib/settings/errors";

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("settingsDbErrorMessage", () => {
  it("asks to sign in when row level security refuses", () => {
    expect(settingsDbErrorMessage({ code: "42501", message: "permission denied" }, "load")).toBe(SETTINGS_NOT_SIGNED_IN);
    expect(settingsDbErrorMessage({ code: "42501", message: "permission denied" }, "save")).toBe(SETTINGS_NOT_SIGNED_IN);
  });

  it("explains a limit the table does not accept", () => {
    expect(settingsDbErrorMessage({ code: "23514", message: "violates check" }, "save")).toBe(SETTINGS_OUT_OF_RANGE);
  });

  it("never shows the raw message for other errors", () => {
    expect(settingsDbErrorMessage({ code: "XX000", message: "internal error at row 7" }, "save")).toBe(SETTINGS_SAVE_FAILED);
    expect(settingsDbErrorMessage({ message: "fetch failed" }, "load")).toBe(SETTINGS_LOAD_FAILED);
  });

  it("logs the raw error on the server", () => {
    settingsDbErrorMessage({ code: "XX000", message: "internal error" }, "load");
    expect(console.error).toHaveBeenCalledWith("[settings] load failed", "XX000", "internal error");
  });
});
