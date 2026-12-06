import { beforeEach, describe, expect, it, vi } from "vitest";
import type { NewFavorite } from "@/lib/favorites/types";

import { favoritesDb as db, resetFakeFavorites } from "@/test/fakeFavoriteActions";

vi.mock("@/app/favorites/actions", async () => (await import("@/test/fakeFavoriteActions")).mockedFavoriteActions);

import {
  addFavorite,
  findFavorite,
  FAVORITES_OFFLINE,
  getFavoritesState,
  loadFavorites,
  removeFavorite,
  resetFavoritesStore,
} from "@/lib/favorites/store";

const monster: NewFavorite = { substance: "caffeine", amountMg: 160, label: "Monster" };
const pouch: NewFavorite = { substance: "nicotine", amountMg: 11, label: "Garant Extreme" };

beforeEach(() => {
  resetFakeFavorites();
  resetFavoritesStore();
});

describe("favorites store", () => {
  it("loads the user's favorites", async () => {
    db.rows = [{ ...monster, id: "a", createdAt: "2026-12-01T10:00:00.000Z" }];
    await loadFavorites();
    expect(getFavoritesState()).toMatchObject({ status: "ready", error: null });
    expect(getFavoritesState().favorites.map((f) => f.label)).toEqual(["Monster"]);
  });

  it("explains a lost connection when loading", async () => {
    db.failNext("throw");
    await loadFavorites();
    expect(getFavoritesState()).toMatchObject({ status: "error", error: FAVORITES_OFFLINE });
  });

  it("adds a favorite once, trimming the name", async () => {
    await loadFavorites();
    expect(await addFavorite({ ...monster, label: " Monster " })).toBe(true);
    expect(await addFavorite({ ...monster, label: "monster" })).toBe(true);
    expect(db.rows).toHaveLength(1);
    expect(db.rows[0].label).toBe("Monster");
    expect(findFavorite(monster)?.id).toBe("fav-1");
  });

  it("keeps the server's reason when saving fails", async () => {
    db.failNext("Lemmikuid saab olla kuni 12.");
    expect(await addFavorite(pouch)).toBe(false);
    expect(getFavoritesState().error).toBe("Lemmikuid saab olla kuni 12.");
    expect(getFavoritesState().favorites).toEqual([]);
  });

  it("removes at once and puts the favorite back in its place if the server refuses", async () => {
    await addFavorite(monster);
    await addFavorite(pouch);
    db.failNext("Salvestamine ebaõnnestus. Proovi uuesti.");

    const removing = removeFavorite("fav-1");
    expect(getFavoritesState().favorites.map((f) => f.label)).toEqual(["Garant Extreme"]);
    expect(await removing).toBe(false);
    expect(getFavoritesState().favorites.map((f) => f.label)).toEqual(["Monster", "Garant Extreme"]);
    expect(getFavoritesState().error).toBe("Salvestamine ebaõnnestus. Proovi uuesti.");

    expect(await removeFavorite("fav-1")).toBe(true);
    expect(db.rows.map((r) => r.label)).toEqual(["Garant Extreme"]);
  });
});
