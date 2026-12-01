import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import WeekChart from "@/components/WeekChart";
import { dailyTotals } from "@/lib/stats/daily";
import { weekRange } from "@/lib/stats/week";
import type { Intake } from "@/lib/intake/types";

afterEach(cleanup);

const now = new Date(2026, 10, 28, 15, 0);
const intake = (day: number, amountMg: number): Intake => ({
  id: String(day),
  substance: "caffeine",
  amountMg,
  takenAt: new Date(2026, 10, day, 9).toISOString(),
  label: "Kohv",
});

function renderChart(limitMg: number | null) {
  const days = dailyTotals([intake(23, 200), intake(25, 500)], weekRange(now).days);
  render(<WeekChart substance="caffeine" days={days} limitMg={limitMg} today={now} />);
  return within(screen.getByRole("list", { name: "Kofeiin päevade kaupa" })).getAllByRole("listitem");
}

describe("WeekChart", () => {
  it("has one bar per day, oldest first, with readable labels", () => {
    const bars = renderChart(null);
    expect(bars).toHaveLength(7);
    expect(bars[0].getAttribute("aria-label")).toMatch(/^pühapäev, 22\. nov.*: 0 mg$/);
    expect(bars[1].getAttribute("aria-label")).toMatch(/: 200 mg$/);
    expect(bars.map((b) => b.textContent)).toEqual(["P", "E", "T", "K", "N", "R", "L"]);
  });

  it("marks days over the limit", () => {
    const bars = renderChart(400);
    expect(bars[3].getAttribute("aria-label")).toMatch(/500 mg, üle limiidi$/);
    expect(bars[1].getAttribute("aria-label")).not.toMatch(/üle limiidi/);
  });
});
