import { describe, expect, it } from "vitest";
import { gaugeScale, limitStatus } from "@/lib/settings/limits";

describe("limitStatus", () => {
  it("has no level without a limit", () => {
    expect(limitStatus(300, null)).toEqual({ level: "none", limitMg: null, share: null, leftMg: 0, overMg: 0 });
  });

  it("is ok well under the limit", () => {
    expect(limitStatus(100, 400)).toMatchObject({ level: "ok", share: 0.25, leftMg: 300, overMg: 0 });
  });

  it("warns from 80% of the limit", () => {
    expect(limitStatus(319, 400).level).toBe("ok");
    expect(limitStatus(320, 400).level).toBe("near");
    expect(limitStatus(400, 400)).toMatchObject({ level: "near", leftMg: 0 });
  });

  it("is over above the limit", () => {
    expect(limitStatus(420, 400)).toMatchObject({ level: "over", leftMg: 0, overMg: 20 });
  });
});

describe("gaugeScale", () => {
  it("is 500 mg caffeine and 50 mg nicotine by default", () => {
    expect(gaugeScale("caffeine", null)).toBe(500);
    expect(gaugeScale("nicotine", null)).toBe(50);
  });

  it("keeps the default for a lower limit", () => {
    expect(gaugeScale("caffeine", 400)).toBe(500);
  });

  it("raises the top to the next step for a higher limit", () => {
    expect(gaugeScale("caffeine", 640)).toBe(700);
    expect(gaugeScale("nicotine", 60)).toBe(60);
  });
});
