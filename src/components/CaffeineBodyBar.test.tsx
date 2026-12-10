import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import CaffeineBodyBar from "@/components/CaffeineBodyBar";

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

  it("warns above a single safe dose and stops at the top", () => {
    const { container } = render(<CaffeineBodyBar remainingMg={450} />);
    expect(screen.getByRole("meter").getAttribute("aria-valuetext")).toBe("450 mg, üle ühe doosi piiri");
    const fills = [...container.querySelectorAll<HTMLElement>("[class*=fill]")].map((f) => f.style.height);
    expect(fills).toEqual(["100%", "100%", "100%"]);
  });

  it("fills the blocks up to the level, with the thresholds between them", () => {
    const { container } = render(<CaffeineBodyBar remainingMg={125} />);
    // red 200–300 empty, amber 50–200 half full, green 0–50 full
    const fills = [...container.querySelectorAll<HTMLElement>("[class*=fill]")].map((f) => f.style.height);
    expect(fills).toEqual(["0%", "50%", "100%"]);
    expect(screen.getByRole("meter").textContent).toBe("20050");
  });
});
