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
  it("fills with today's total on a 0–500 mg scale, the limit as a line", () => {
    const { container } = render(<SubstanceCard summary={summary("caffeine", 300)} limitMg={400} />);
    const gauge = screen.getByRole("meter", { name: "Kofeiin: täna kokku" });
    expect(gauge.getAttribute("aria-valuetext")).toBe("300 / 400 mg");
    expect(gauge.getAttribute("aria-valuemax")).toBe("500");
    expect((container.querySelector("[style*=height]") as HTMLElement).style.height).toBe("60%");
    expect((container.querySelector("[style*=bottom][class*=limitLine]") as HTMLElement).style.bottom).toBe("80%");
    expect(screen.getByText("100 mg limiidini")).toBeTruthy();
  });

  it("marks the scale in fifths outside the cylinder, not at the top", () => {
    render(<SubstanceCard summary={summary("nicotine", 9, 2.9)} />);
    const marks = screen.getByRole("article").querySelectorAll("li");
    expect([...marks].map((li) => li.textContent)).toEqual(["10", "20", "30", "40"]);
  });

  it("has no limit line or limit text without a limit", () => {
    const { container } = render(<SubstanceCard summary={summary("nicotine", 9, 2.9)} />);
    const gauge = screen.getByRole("meter", { name: "Nikotiin: täna kokku" });
    expect(gauge.getAttribute("aria-valuetext")).toBe("9 / 50 mg");
    expect(gauge.textContent).toContain("/ 50 mg");
    expect(container.querySelector("[class*=limitLine]")).toBeNull();
    expect(screen.queryByText(/limiidini/)).toBeNull();
  });

  it("shows the same two figures under each cylinder", () => {
    render(<SubstanceCard summary={summary("nicotine", 9, 2.9)} />);
    expect(screen.getByText("Kehas").nextSibling?.textContent).toBe("2,9 mg");
    expect(screen.getByText("Kordi").nextSibling?.textContent).toBe("2");
  });

  it("turns the limit line red when it is passed", () => {
    const { container } = render(<SubstanceCard summary={summary("caffeine", 460)} limitMg={400} />);
    expect(screen.getByText("60 mg üle limiidi")).toBeTruthy();
    expect(container.querySelector("[class*=limitLine]")!.className).toMatch(/limitOver/);
  });

  it("colours caffeine in the body by its zone on the bar", () => {
    render(<SubstanceCard summary={summary("caffeine", 300, 120)} />);
    expect(screen.getByText("Kehas").nextElementSibling?.className).toMatch(/zone-awake/);
  });
});
