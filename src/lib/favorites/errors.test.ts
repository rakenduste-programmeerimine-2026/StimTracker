import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  FAVORITE_DELETE_FAILED,
  FAVORITE_SAVE_FAILED,
  FAVORITES_LOAD_FAILED,
  FAVORITES_NOT_SIGNED_IN,
  favoriteDbErrorMessage,
} from "@/lib/favorites/errors";
import { FAVORITE_EXISTS } from "@/lib/favorites/types";

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("favoriteDbErrorMessage", () => {
  it("asks to sign in when row level security refuses", () => {
    expect(favoriteDbErrorMessage({ code: "42501", message: "permission denied" }, "list")).toBe(FAVORITES_NOT_SIGNED_IN);
  });

  it("says the product is already a favorite on a unique violation", () => {
    expect(favoriteDbErrorMessage({ code: "23505", message: "duplicate key" }, "add")).toBe(FAVORITE_EXISTS);
  });

  it("gives a general message for each action", () => {
    const error = { code: "XX000", message: "boom" };
    expect(favoriteDbErrorMessage(error, "list")).toBe(FAVORITES_LOAD_FAILED);
    expect(favoriteDbErrorMessage(error, "add")).toBe(FAVORITE_SAVE_FAILED);
    expect(favoriteDbErrorMessage(error, "delete")).toBe(FAVORITE_DELETE_FAILED);
  });

  it("logs the raw error on the server and never returns it", () => {
    const message = favoriteDbErrorMessage({ code: "XX000", message: "secret detail" }, "add");
    expect(console.error).toHaveBeenCalledWith("[favorites] add failed", "XX000", "secret detail");
    expect(message).not.toContain("secret detail");
  });
});
