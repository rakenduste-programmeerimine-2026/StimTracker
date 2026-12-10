import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import PresetButtons from "@/components/PresetButtons";
import { PRESETS } from "@/lib/intake/presets";

afterEach(cleanup);

describe("PresetButtons", () => {
  it("shows every preset grouped by substance", () => {
    render(<PresetButtons onPick={() => {}} />);
    expect(screen.getAllByRole("button")).toHaveLength(PRESETS.length);
    expect(screen.getByRole("heading", { name: "Kofeiin" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Nikotiin" })).toBeTruthy();
  });

  it("groups products by kind under each substance", () => {
    render(<PresetButtons onPick={() => {}} />);
    for (const name of ["Kohv ja tee", "Energiajoogid", "Karastusjoogid", "Nikotiinipadjad", "Sigaretid", "Veip"]) {
      expect(screen.getByRole("heading", { name, level: 4 })).toBeTruthy();
    }
    const energy = screen.getByRole("region", { name: "Energiajoogid" });
    expect(within(energy).getAllByRole("button").map((b) => b.getAttribute("aria-label"))).toEqual([
      "Lisa Monster, 160 mg",
      "Lisa Red Bull, 80 mg",
      "Lisa Red Bull, 114 mg",
      "Lisa Red Bull, 151 mg",
      "Lisa Red Bull, 198 mg",
    ]);
  });

  it("shows the size and printed strength, and decimal amounts with a comma", () => {
    render(<PresetButtons onPick={() => {}} />);
    const garant = screen.getByRole("button", { name: "Lisa Garant Extreme, 3,8 mg" });
    expect(within(garant).getByText("1 padi")).toBeTruthy();
    expect(within(garant).getByText("50 mg/g")).toBeTruthy();
    expect(garant.textContent).toContain("3,8mg");
    const monster = screen.getByRole("button", { name: "Lisa Monster, 160 mg" });
    expect(within(monster).getByText("500 ml")).toBeTruthy();
    expect(within(monster).getByText("32 mg/100 ml")).toBeTruthy();
  });

  it("passes the picked preset to onPick", async () => {
    const onPick = vi.fn();
    render(<PresetButtons onPick={onPick} />);
    await userEvent.click(screen.getByRole("button", { name: "Lisa Espresso, 63 mg" }));
    expect(onPick).toHaveBeenCalledWith(PRESETS.find((p) => p.id === "espresso"));
  });
});

describe("PresetButtons with favorites", () => {
  it("shows no stars without onToggleFavorite", () => {
    render(<PresetButtons onPick={() => {}} />);
    expect(screen.queryByRole("button", { name: /lemmik/ })).toBeNull();
  });

  it("puts a star on every product card", () => {
    render(<PresetButtons onPick={() => {}} isFavorite={() => false} onToggleFavorite={() => {}} />);
    expect(screen.getAllByRole("button", { name: /^Lisa lemmikuks: / })).toHaveLength(PRESETS.length);
    expect(screen.getByRole("button", { name: "Lisa lemmikuks: Marlboro, 1 mg" }).getAttribute("aria-pressed")).toBe("false");
  });

  it("shows a filled star on a favorite", () => {
    render(<PresetButtons onPick={() => {}} isFavorite={(p) => p.id === "coffee"} onToggleFavorite={() => {}} />);
    const star = screen.getByRole("button", { name: "Eemalda lemmikutest: Kohv, 95 mg" });
    expect(star.getAttribute("aria-pressed")).toBe("true");
  });

  it("toggles the favorite without adding an intake", async () => {
    const onPick = vi.fn();
    const onToggleFavorite = vi.fn();
    render(<PresetButtons onPick={onPick} isFavorite={() => false} onToggleFavorite={onToggleFavorite} />);
    await userEvent.click(screen.getByRole("button", { name: "Lisa lemmikuks: Espresso, 63 mg" }));
    expect(onToggleFavorite).toHaveBeenCalledWith(PRESETS.find((p) => p.id === "espresso"));
    expect(onPick).not.toHaveBeenCalled();
  });
});

describe("PRESETS", () => {
  it("has unique ids and positive amounts", () => {
    expect(new Set(PRESETS.map((p) => p.id)).size).toBe(PRESETS.length);
    for (const preset of PRESETS) expect(preset.amountMg).toBeGreaterThan(0);
  });
});
