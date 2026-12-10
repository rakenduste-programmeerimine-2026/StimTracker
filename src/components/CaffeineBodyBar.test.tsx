import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import CaffeineBodyBar, { cellHue } from "@/components/CaffeineBodyBar";

afterEach(cleanup);

describe("CaffeineBodyBar", () => {
  it("says how much is in the body and which zone it is in", () => {
    render(<CaffeineBodyBar remainingMg={168} />);
    const bar = screen.getByRole("meter", { name: "Kofeiin kehas praegu" });
    expect(bar.getAttribute("aria-valuetext")).toBe("168 mg, üle uneks sobiva");
  });

  it("is in the sleep zone at 50 mg or less", () => {
    render(<CaffeineBodyBar remainingMg={42} />);
    expect(screen.getByRole("meter").getAttribute("aria-valuetext")).toBe("42 mg, ei sega und");
  });

  it("warns above a single safe dose and lights every cell", () => {
    const { container } = render(<CaffeineBodyBar remainingMg={450} />);
    expect(screen.getByRole("meter").getAttribute("aria-valuetext")).toBe("450 mg, üle ühe doosi piiri");
    const cells = container.querySelectorAll("[class*=cell]:not([class*=cells])");
    expect(cells).toHaveLength(30);
    expect(container.querySelectorAll("[class*=lit]")).toHaveLength(30);
  });

  it("lights the 10 mg cells up to the level, with the thresholds between the blocks", () => {
    const { container } = render(<CaffeineBodyBar remainingMg={125} />);
    // 0–130 mg: 13 cells lit (the 120–130 cell is partly reached)
    expect(container.querySelectorAll("[class*=lit]")).toHaveLength(13);
    expect(screen.getByRole("meter").textContent).toBe("20050");
  });
});

describe("cellHue", () => {
  it("runs from green through yellow to red", () => {
    expect(cellHue(5)).toBeGreaterThan(100);
    expect(cellHue(100)).toBeLessThan(60);
    expect(cellHue(100)).toBeGreaterThan(cellHue(190));
    expect(cellHue(295)).toBeLessThan(5);
  });
});
