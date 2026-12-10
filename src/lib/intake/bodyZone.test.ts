import { describe, expect, it } from "vitest";
import { caffeineZone } from "@/lib/intake/bodyZone";

describe("caffeineZone", () => {
  it("is calm up to the sleep threshold", () => {
    expect(caffeineZone(0)).toBe("sleep");
    expect(caffeineZone(50)).toBe("sleep");
  });

  it("is awake up to a single safe dose", () => {
    expect(caffeineZone(50.1)).toBe("awake");
    expect(caffeineZone(200)).toBe("awake");
  });

  it("is high above a single safe dose", () => {
    expect(caffeineZone(201)).toBe("high");
  });
});
