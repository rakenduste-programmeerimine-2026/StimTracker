import { cleanup, render, screen } from "@testing-library/react";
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
    expect(screen.getByRole("button", { name: "Lisa lemmikuks: Snus, 3 mg" }).getAttribute("aria-pressed")).toBe("false");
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
