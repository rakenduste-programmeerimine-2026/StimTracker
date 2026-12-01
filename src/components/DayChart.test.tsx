import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import DayChart from "@/components/DayChart";
import { dayCurve } from "@/lib/intake/curve";

afterEach(cleanup);

const now = new Date(2026, 11, 1, 15, 0);

describe("DayChart", () => {
  it("describes the day for screen readers", () => {
    const curve = dayCurve([{ amountMg: 100, takenAt: new Date(2026, 11, 1, 9) }], "caffeine", now);
    render(<DayChart substance="caffeine" curve={curve} now={now} />);
    expect(screen.getByRole("img").getAttribute("aria-label")).toBe(
      "Kofeiin kehas täna: kõige rohkem 100 mg kell 09:00, praegu 44 mg.",
    );
    expect(screen.getByText("kuni 100 mg")).toBeTruthy();
  });

  it("works for a day without doses", () => {
    render(<DayChart substance="nicotine" curve={dayCurve([], "nicotine", now)} now={now} />);
    expect(screen.getByRole("img").getAttribute("aria-label")).toBe("Nikotiin kehas täna: 0 mg.");
  });
});
