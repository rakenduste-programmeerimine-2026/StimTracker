import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import SubstanceCard from "@/components/SubstanceCard";
import type { SubstanceSummary } from "@/lib/intake/today";

afterEach(cleanup);

const summary = (substance: SubstanceSummary["substance"], takenMg: number, remainingMg = takenMg / 2): SubstanceSummary => ({
  substance,
  count: 2,
  takenMg,
  remainingMg,
  remainingShare: remainingMg / takenMg,
  carriedMg: 0,
});

describe("SubstanceCard", () => {
  it("fills with today's total on the daily limit's scale", () => {
    const { container } = render(<SubstanceCard summary={summary("caffeine", 300)} limitMg={400} />);
    const gauge = screen.getByRole("meter", { name: "Kofeiin: täna kokku" });
    expect(gauge.getAttribute("aria-valuetext")).toBe("300 / 400 mg");
    expect((container.querySelector("[style*=height]") as HTMLElement).style.height).toBe("75%");
    expect(screen.getByText("100 mg limiidini")).toBeTruthy();
    expect(gauge.textContent).toContain("400 limiit");
  });

  it("uses a default scale without a limit", () => {
    render(<SubstanceCard summary={summary("nicotine", 9, 2.9)} />);
    const gauge = screen.getByRole("meter", { name: "Nikotiin: täna kokku" });
    expect(gauge.getAttribute("aria-valuetext")).toBe("9 / 20 mg");
    expect(gauge.textContent).not.toContain("limiit");
    expect(screen.queryByText(/limiidini/)).toBeNull();
  });

  it("shows nicotine in the body as text under the cylinder", () => {
    render(<SubstanceCard summary={summary("nicotine", 9, 2.9)} />);
    expect(screen.getByText("kehas praegu").textContent).toBe("kehas praegu 2,9 mg");
  });

  it("marks a cylinder over the limit", () => {
    const { container } = render(<SubstanceCard summary={summary("caffeine", 460)} limitMg={400} />);
    expect(screen.getByText("60 mg üle limiidi")).toBeTruthy();
    expect((container.querySelector("[style*=height]") as HTMLElement).style.height).toBe("100%");
  });
});
