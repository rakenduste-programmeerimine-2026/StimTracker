import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import SubstanceCard from "@/components/SubstanceCard";
import type { SubstanceSummary } from "@/lib/intake/today";

afterEach(cleanup);

const summary = (remainingShare: number): SubstanceSummary => ({
  substance: "nicotine",
  count: 2,
  takenMg: 22,
  remainingMg: 22 * remainingShare,
  remainingShare,
  carriedMg: 0,
});

describe("SubstanceCard", () => {
  it("keeps the name readable when a low level already covers it", () => {
    render(<SubstanceCard summary={summary(0.13)} />);
    expect(screen.getByRole("meter", { name: /tänasest kogusest/ }).className).toMatch(/nameOnFill/);
  });

  it("leaves the name in its own colour above a very low level", () => {
    render(<SubstanceCard summary={summary(0.05)} />);
    expect(screen.getByRole("meter", { name: /tänasest kogusest/ }).className).not.toMatch(/nameOnFill/);
  });
});
