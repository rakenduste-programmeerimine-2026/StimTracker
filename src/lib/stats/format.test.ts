import { describe, expect, it } from "vitest";
import { changeLabel, daysLabel, weekdayShort, weekLabel } from "@/lib/stats/format";

describe("weekdayShort", () => {
  it("uses Estonian weekday initials", () => {
    // 23.11.2026 is a Monday
    expect([23, 24, 25, 26, 27, 28, 29].map((d) => weekdayShort(new Date(2026, 10, d)))).toEqual([
      "E", "T", "K", "N", "R", "L", "P",
    ]);
  });
});

describe("weekLabel", () => {
  it("names the month once inside one month", () => {
    expect(weekLabel(new Date(2026, 10, 22), new Date(2026, 10, 28))).toBe("22.–28. nov");
  });

  it("names both months across a month boundary", () => {
    expect(weekLabel(new Date(2026, 10, 28), new Date(2026, 11, 4))).toBe("28. nov – 4. dets");
  });
});

describe("changeLabel", () => {
  it("shows the change in percent with a sign", () => {
    expect(changeLabel(0.25, 500)).toBe("+25% eelmisest nädalast");
    expect(changeLabel(-0.4, 300)).toBe("−40% eelmisest nädalast");
  });

  it("calls small changes the same", () => {
    expect(changeLabel(0.03, 500)).toBe("sama mis eelmisel nädalal");
  });

  it("handles an empty week before", () => {
    expect(changeLabel(null, 200)).toBe("eelmisel nädalal polnud midagi");
    expect(changeLabel(null, 0)).toBe("");
  });
});

describe("daysLabel", () => {
  it("uses singular for one day", () => {
    expect(daysLabel(1)).toBe("1 päev");
    expect(daysLabel(3)).toBe("3 päeva");
  });
});

describe("in English", () => {
  it("uses English words and day-month order", () => {
    expect(weekdayShort(new Date(2026, 10, 23), "en")).toBe("Mo");
    expect(weekLabel(new Date(2026, 10, 22), new Date(2026, 10, 28), "en")).toBe("22–28 Nov");
    expect(weekLabel(new Date(2026, 10, 28), new Date(2026, 11, 4), "en")).toBe("28 Nov – 4 Dec");
    expect(changeLabel(0.25, 500, "en")).toBe("+25% from the week before");
    expect(changeLabel(0.01, 500, "en")).toBe("same as the week before");
    expect(daysLabel(1, "en")).toBe("1 day");
    expect(daysLabel(3, "en")).toBe("3 days");
  });
});
