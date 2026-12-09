import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { favoritesDb, resetFakeFavorites } from "@/test/fakeFavoriteActions";

vi.mock("@/app/favorites/actions", async () => (await import("@/test/fakeFavoriteActions")).mockedFavoriteActions);

import FavoritePicks from "@/components/FavoritePicks";
import { resetFavoritesStore } from "@/lib/favorites/store";
import type { Favorite } from "@/lib/favorites/types";

const monster: Favorite = { id: "a", substance: "caffeine", amountMg: 160, label: "Monster", createdAt: "2026-12-01T10:00:00.000Z" };
const pouch: Favorite = { id: "b", substance: "nicotine", amountMg: 11, label: "Garant Extreme", createdAt: "2026-12-01T11:00:00.000Z" };

beforeEach(() => {
  resetFakeFavorites([monster, pouch]);
  resetFavoritesStore();
});
afterEach(cleanup);

describe("FavoritePicks", () => {
  it("adds a favorite with one tap", async () => {
    const onPick = vi.fn();
    render(<FavoritePicks onPick={onPick} />);
    await userEvent.click(await screen.findByRole("button", { name: "Lisa Monster, 160 mg kofeiin" }));
    expect(onPick).toHaveBeenCalledWith(expect.objectContaining({ label: "Monster", amountMg: 160 }));
  });

  it("removes favorites in edit mode, without adding them", async () => {
    const onPick = vi.fn();
    const user = userEvent.setup();
    render(<FavoritePicks onPick={onPick} />);
    await user.click(await screen.findByRole("button", { name: "Muuda" }));
    await user.click(screen.getByRole("button", { name: "Eemalda lemmikutest: Garant Extreme, 11 mg nikotiin" }));

    await waitFor(() => expect(favoritesDb.rows.map((r) => r.label)).toEqual(["Monster"]));
    expect(onPick).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Valmis" }));
    expect(screen.getByRole("button", { name: "Lisa Monster, 160 mg kofeiin" })).toBeTruthy();
  });

  it("explains how to add the first favorite", async () => {
    resetFakeFavorites();
    render(<FavoritePicks onPick={() => {}} />);
    expect(await screen.findByText(/Vajuta toote juures tähte/)).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Muuda" })).toBeNull();
  });

  it("offers a retry when loading fails", async () => {
    favoritesDb.failNext("throw");
    render(<FavoritePicks onPick={() => {}} />);
    expect((await screen.findByRole("alert")).textContent).toContain("Ühendus serveriga katkes");
    await userEvent.click(screen.getByRole("button", { name: "Proovi uuesti" }));
    expect(await screen.findByRole("button", { name: "Lisa Monster, 160 mg kofeiin" })).toBeTruthy();
  });
});
