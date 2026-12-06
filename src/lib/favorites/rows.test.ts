import { describe, expect, it } from "vitest";
import { rowToFavorite, rowsToFavorites, toFavoriteInsert } from "@/lib/favorites/rows";

const ID = "0a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d";
const row = { id: ID, substance: "caffeine", label: "Monster", amount_mg: 160, created_at: "2026-12-05T10:00:00+00:00" };

describe("rowToFavorite", () => {
  it("turns a table row into a Favorite", () => {
    expect(rowToFavorite(row)).toEqual({
      id: ID,
      substance: "caffeine",
      label: "Monster",
      amountMg: 160,
      createdAt: "2026-12-05T10:00:00.000Z",
    });
  });

  it("reads a numeric amount sent as text", () => {
    expect(rowToFavorite({ ...row, amount_mg: "1.5" as unknown as number })?.amountMg).toBe(1.5);
  });

  it("skips rows the app cannot show", () => {
    expect(rowToFavorite({ ...row, substance: "alcohol" })).toBeNull();
    expect(rowToFavorite({ ...row, created_at: "not a time" })).toBeNull();
    expect(rowsToFavorites([row, { ...row, substance: "alcohol" }])).toHaveLength(1);
  });
});

describe("toFavoriteInsert", () => {
  it("sends only the product, never a user id or time", () => {
    expect(toFavoriteInsert({ substance: "nicotine", label: "Snus", amountMg: 8 })).toEqual({
      substance: "nicotine",
      label: "Snus",
      amount_mg: 8,
    });
  });
});
