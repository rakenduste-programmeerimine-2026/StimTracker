import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Intake } from "@/lib/intake/types";
import { resetFakeIntakeActions } from "@/test/mockIntakeActions";

vi.mock("@/app/intake/actions", async () => (await import("@/test/mockIntakeActions")).mockedActions);

import StatsView from "@/components/StatsView";

const now = new Date(2026, 10, 28, 15, 0);
const at = (day: number) => new Date(2026, 10, day, 9).toISOString();
const intake = (substance: Intake["substance"], amountMg: number, day: number): Intake => ({
  id: `00000000-0000-4000-8000-${String(day).padStart(6, "0")}${String(amountMg).padStart(6, "0")}`,
  substance,
  amountMg,
  takenAt: at(day),
  label: substance,
});

beforeEach(() => {
  // Retry reloads with the real clock; keep it on the test's day.
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(now);
});
afterEach(() => {
  vi.useRealTimers();
  cleanup();
});

describe("StatsView", () => {
  it("shows the week's totals, change and days over the limit", async () => {
    resetFakeIntakeActions([
      intake("caffeine", 200, 23),
      intake("caffeine", 500, 25),
      intake("caffeine", 350, 18), // the week before
      intake("nicotine", 3, 26),
    ]);
    render(<StatsView now={now} settings={{ caffeineLimitMg: 400, nicotineLimitMg: null }} />);

    const caffeine = await screen.findByRole("region", { name: "Kofeiin" });
    expect(screen.getByText("22.–28. nov")).toBeTruthy();
    expect(caffeine.textContent).toContain("700mg");
    expect(within(caffeine).getByText("+100% eelmisest nädalast")).toBeTruthy();
    expect(within(caffeine).getByText("100 mg")).toBeTruthy(); // 700 / 7 days
    expect(within(caffeine).getByText("1 päev")).toBeTruthy(); // over 400 mg once
    expect(within(caffeine).getByText("2 / 7")).toBeTruthy();

    const nicotine = screen.getByRole("region", { name: "Nikotiin" });
    expect(within(nicotine).getByText("eelmisel nädalal polnud midagi")).toBeTruthy();
    expect(within(nicotine).queryByText(/Üle limiidi/)).toBeNull();
  });

  it("says so when the week is empty", async () => {
    resetFakeIntakeActions([]);
    render(<StatsView now={now} settings={{ caffeineLimitMg: null, nicotineLimitMg: null }} />);
    expect(await screen.findByText("Sel nädalal pole veel midagi lisatud.")).toBeTruthy();
  });

  it("offers a retry when loading fails", async () => {
    const db = resetFakeIntakeActions([intake("caffeine", 95, 28)]);
    db.failNext("throw");
    render(<StatsView now={now} settings={{ caffeineLimitMg: null, nicotineLimitMg: null }} />);

    expect((await screen.findByRole("alert")).textContent).toContain("Ühendus serveriga katkes");
    await userEvent.click(screen.getByRole("button", { name: "Proovi uuesti" }));
    const caffeine = await screen.findByRole("region", { name: "Kofeiin" });
    expect(caffeine.textContent).toContain("95mg");
  });
});
