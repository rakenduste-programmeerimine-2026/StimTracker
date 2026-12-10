import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import DayChart, { niceScale } from "@/components/DayChart";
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

  it("draws a grid with hours and mg, the sleep line and now", () => {
    const doses = [{ amountMg: 100, takenAt: new Date(2026, 11, 1, 9) }];
    render(<DayChart substance="caffeine" curve={dayCurve(doses, "caffeine", now)} now={now} doses={doses} />);
    const svg = screen.getByRole("img");
    const texts = [...svg.querySelectorAll("text")].map((t) => t.textContent);
    expect(texts).toEqual(expect.arrayContaining(["00", "03", "12", "24", "25", "50", "75", "100", "0", "uni 50 mg", "praegu 44 mg"]));
    // One dose mark
    expect(svg.querySelectorAll("path[class*=dose]")).toHaveLength(1);
  });

  it("has no sleep line for nicotine", () => {
    render(<DayChart substance="nicotine" curve={dayCurve([], "nicotine", now)} now={now} />);
    expect(screen.queryByText(/^uni/)).toBeNull();
  });
});

describe("niceScale", () => {
  it("rounds the top up and splits it in four", () => {
    expect(niceScale(363)).toEqual({ top: 400, step: 100 });
    expect(niceScale(6)).toEqual({ top: 8, step: 2 });
    expect(niceScale(0)).toEqual({ top: 1, step: 0.25 });
    expect(niceScale(90)).toEqual({ top: 100, step: 25 });
  });
});
