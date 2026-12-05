import { describe, expect, it } from "vitest";
import { sameProduct } from "@/lib/favorites/types";

describe("sameProduct", () => {
  const monster = { substance: "caffeine" as const, amountMg: 160, label: "Monster" };

  it("ignores case and spaces in the name", () => {
    expect(sameProduct(monster, { ...monster, label: " monster " })).toBe(true);
  });

  it("tells apart other amounts and substances", () => {
    expect(sameProduct(monster, { ...monster, amountMg: 80 })).toBe(false);
    expect(sameProduct(monster, { ...monster, substance: "nicotine" })).toBe(false);
  });
});
