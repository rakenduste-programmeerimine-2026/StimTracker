import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { resetFakeFavorites } from "@/test/fakeFavoriteActions";
import type { FakeIntakeActions } from "@/test/fakeIntakeActions";
import { resetFakeIntakeActions } from "@/test/mockIntakeActions";

vi.mock("@/app/intake/actions", async () => (await import("@/test/mockIntakeActions")).mockedActions);
vi.mock("@/app/favorites/actions", async () => (await import("@/test/fakeFavoriteActions")).mockedFavoriteActions);

import QuickFavorites from "@/components/QuickFavorites";
import { resetFavoritesStore } from "@/lib/favorites/store";
import { resetIntakeStore } from "@/lib/intake/store";

let db: FakeIntakeActions;
const monster = { id: "a", substance: "caffeine" as const, amountMg: 160, label: "Battery", createdAt: "2026-12-01T10:00:00.000Z" };

beforeEach(() => {
  db = resetFakeIntakeActions();
  resetIntakeStore();
  resetFavoritesStore();
});
afterEach(cleanup);

describe("QuickFavorites", () => {
  it("logs a favorite from the Today page and confirms it", async () => {
    resetFakeFavorites([monster]);
    render(<QuickFavorites />);
    await userEvent.click(await screen.findByRole("button", { name: "Lisa Battery, 160 mg kofeiin" }));

    await waitFor(() => expect(db.rows).toMatchObject([{ substance: "caffeine", amountMg: 160, label: "Battery" }]));
    expect(screen.getByRole("status").textContent).toBe("Lisatud: Battery, 160 mg");
  });

  it("shows each favorite as a row with its size", async () => {
    resetFakeFavorites([{ id: "b", substance: "nicotine", amountMg: 0.9, label: "VELO", createdAt: "2026-12-01T10:00:00.000Z" }, monster]);
    render(<QuickFavorites />);
    const snus = await screen.findByRole("button", { name: "Lisa VELO, 0,9 mg nikotiin" });
    expect(snus.textContent).toContain("1 padi · 6 mg/padi");
    // Not a preset: the substance stands in for the size.
    expect(screen.getByRole("button", { name: "Lisa Battery, 160 mg kofeiin" }).textContent).toContain("Kofeiin");
  });

  it("explains how to get favorites and links to the Add page", async () => {
    resetFakeFavorites();
    render(<QuickFavorites />);
    expect(await screen.findByText(/Pane Lisa lehel tootele täht/)).toBeTruthy();
    expect(screen.getByRole("link", { name: "Lisa lemmikuid" }).getAttribute("href")).toBe("/add");
  });
});
