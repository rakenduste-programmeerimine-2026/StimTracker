import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
vi.mock("@/app/intake/actions", async () => (await import("@/test/mockIntakeActions")).mockedActions);

import TodayView from "@/components/TodayView";
import type { Intake } from "@/lib/intake/types";

afterEach(cleanup);

const now = new Date(2026, 10, 25, 15, 0);
const intake = (substance: Intake["substance"], amountMg: number, hour: number): Intake => ({
  id: `${substance}-${hour}`,
  substance,
  amountMg,
  takenAt: new Date(2026, 10, 25, hour).toISOString(),
  label: substance,
});

describe("TodayView", () => {
  it("shows an empty state with a link to add", () => {
    render(<TodayView intakes={[]} now={now} />);
    expect(screen.getByText("Täna pole veel midagi lisatud.")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Lisa esimene" }).getAttribute("href")).toBe("/add");
  });

  it("shows today's total in the cylinder and what is in the body on the bar", () => {
    render(<TodayView intakes={[intake("caffeine", 160, 10), intake("caffeine", 80, 15)]} now={now} />);

    const caffeine = screen.getByRole("article", { name: "Kofeiin" });
    // 240 mg taken today, no limit set: on the 500 mg scale
    expect(within(caffeine).getByRole("meter").getAttribute("aria-valuetext")).toBe("240 / 500 mg");
    expect(within(caffeine).getByText("Kordi täna").nextSibling?.textContent).toBe("2");
    // 160 mg 5 h ago -> 80 mg, plus 80 mg just now = 160 mg in the body
    expect(screen.getByRole("meter", { name: "Kofeiin kehas praegu" }).getAttribute("aria-valuetext")).toBe(
      "160 mg, üle uneks sobiva",
    );

    const nicotine = screen.getByRole("article", { name: "Nikotiin" });
    expect(within(nicotine).getByText("täna pole lisatud")).toBeTruthy();
    expect(screen.queryByText("Täna pole veel midagi lisatud.")).toBeNull();
  });

  it("explains that the numbers are an estimate", () => {
    render(<TodayView intakes={[]} now={now} />);
    expect(screen.getByText(/ei ole meditsiiniline nõuanne/)).toBeTruthy();
  });

  it("shows how far today's intake is from the daily limit", () => {
    render(
      <TodayView
        intakes={[intake("caffeine", 160, 10), intake("caffeine", 200, 14), intake("nicotine", 3, 12)]}
        now={now}
        settings={{ caffeineLimitMg: 400, nicotineLimitMg: 20 }}
      />,
    );

    const caffeine = screen.getByRole("article", { name: "Kofeiin" });
    expect(within(caffeine).getByRole("meter").getAttribute("aria-valuetext")).toBe("360 / 400 mg");
    expect(within(caffeine).getByText("40 mg limiidini")).toBeTruthy();

    const nicotine = screen.getByRole("article", { name: "Nikotiin" });
    expect(within(nicotine).getByText("17 mg limiidini")).toBeTruthy();
  });

  it("says how much the limit was exceeded", () => {
    render(<TodayView intakes={[intake("caffeine", 450, 10)]} now={now} settings={{ caffeineLimitMg: 400, nicotineLimitMg: null }} />);
    const caffeine = screen.getByRole("article", { name: "Kofeiin" });
    expect(within(caffeine).getByText("50 mg üle limiidi")).toBeTruthy();
    // No nicotine limit: nothing about a limit under it
    const nicotine = screen.getByRole("article", { name: "Nikotiin" });
    expect(within(nicotine).queryByText(/limiidi/)).toBeNull();
  });

  it("says when the caffeine will be low enough for sleep", () => {
    // 160 mg in the body at 15:00 -> 50 mg after 5 * log2(3.2) h = 8 h 23 min
    render(<TodayView intakes={[intake("caffeine", 160, 10), intake("caffeine", 80, 15)]} now={now} />);
    expect(screen.getByRole("heading", { name: "Uneks valmis kell 23:25" })).toBeTruthy();
  });

  it("says caffeine is already low", () => {
    render(<TodayView intakes={[intake("caffeine", 40, 9)]} now={now} />);
    expect(screen.getByRole("heading", { name: "Uneks valmis" })).toBeTruthy();
    expect(screen.getByText(/see ei tohiks und segada/)).toBeTruthy();
  });

  it("does not talk about sleep without caffeine today", () => {
    render(<TodayView intakes={[intake("nicotine", 3, 12)]} now={now} />);
    expect(screen.queryByRole("heading", { name: /Uneks valmis/ })).toBeNull();
  });

  it("draws the day only for substances taken today", () => {
    render(<TodayView intakes={[intake("caffeine", 100, 9)]} now={now} />);
    const section = screen.getByRole("region", { name: "Päeva jooksul" });
    const charts = within(section).getAllByRole("img");
    expect(charts).toHaveLength(1);
    expect(charts[0].getAttribute("aria-label")).toMatch(/^Kofeiin kehas täna/);
  });

  it("draws nothing on an empty day", () => {
    render(<TodayView intakes={[]} now={now} />);
    expect(screen.queryByRole("region", { name: "Päeva jooksul" })).toBeNull();
  });

  it("still shows yesterday's late coffee after midnight", () => {
    const late = { id: "late", substance: "caffeine" as const, amountMg: 200, label: "Kohv", takenAt: new Date(2026, 10, 24, 23).toISOString() };
    render(<TodayView intakes={[late]} now={new Date(2026, 10, 25, 0, 30)} />);
    expect(screen.getByText("eilsest alles")).toBeTruthy();
    expect(screen.queryByText("Täna pole veel midagi lisatud.")).toBeNull();
    expect(screen.getByRole("heading", { name: /^Uneks valmis/ })).toBeTruthy();
    expect(screen.getByRole("region", { name: "Päeva jooksul" })).toBeTruthy();
  });
});
