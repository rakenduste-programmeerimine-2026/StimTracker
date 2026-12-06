import { describe, expect, it } from "vitest";
import { parseNewFavorite } from "@/lib/favorites/input";

const monster = { substance: "caffeine", amountMg: 160, label: "Monster" };

describe("parseNewFavorite", () => {
  it("accepts a product and trims its name", () => {
    expect(parseNewFavorite({ ...monster, label: "  Monster  " })).toEqual(monster);
    expect(parseNewFavorite({ substance: "nicotine", amountMg: 1.5, label: "Snus" })).toEqual({
      substance: "nicotine",
      amountMg: 1.5,
      label: "Snus",
    });
  });

  it("keeps only the three fields, never a user id", () => {
    expect(parseNewFavorite({ ...monster, user_id: "someone-else", id: "x" })).toEqual(monster);
  });

  it("refuses an unknown substance", () => {
    expect(parseNewFavorite({ ...monster, substance: "alcohol" })).toBeNull();
    expect(parseNewFavorite({ ...monster, substance: undefined })).toBeNull();
  });

  it("refuses amounts that are not a positive number within the limit", () => {
    for (const amountMg of [0, -5, Number.NaN, Number.POSITIVE_INFINITY, "160", null]) {
      expect(parseNewFavorite({ ...monster, amountMg })).toBeNull();
    }
    expect(parseNewFavorite({ ...monster, amountMg: 1000 })).not.toBeNull();
    expect(parseNewFavorite({ ...monster, amountMg: 1001 })).toBeNull();
    expect(parseNewFavorite({ substance: "nicotine", amountMg: 101, label: "Snus" })).toBeNull();
  });

  it("refuses an empty, too long or multi-line name", () => {
    expect(parseNewFavorite({ ...monster, label: "   " })).toBeNull();
    expect(parseNewFavorite({ ...monster, label: "a".repeat(61) })).toBeNull();
    expect(parseNewFavorite({ ...monster, label: "a".repeat(60) })).not.toBeNull();
    expect(parseNewFavorite({ ...monster, label: "Mon\nster" })).toBeNull();
    expect(parseNewFavorite({ ...monster, label: 42 })).toBeNull();
  });

  it("refuses anything that is not an object", () => {
    expect(parseNewFavorite(null)).toBeNull();
    expect(parseNewFavorite("Monster")).toBeNull();
  });
});
