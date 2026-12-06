import type { Favorite, NewFavorite } from "@/lib/favorites/types";

// A fake favorites backend with the same contract as
// src/app/favorites/actions.ts. Use with
//   vi.mock("@/app/favorites/actions", async () => (await import("@/test/fakeFavoriteActions")).mockedFavoriteActions)

type Failure = { ok: false; message: string };

export const favoritesDb = {
  rows: [] as Favorite[],
  nextId: 1,
  // The next call fails: "throw" like a lost connection, or with this message.
  failNext(failure: "throw" | string) {
    pending = failure;
  },
};

let pending: null | "throw" | string = null;

function take(): Failure | null {
  const failure = pending;
  pending = null;
  if (failure === "throw") throw new TypeError("Failed to fetch");
  return failure ? { ok: false, message: failure } : null;
}

export function resetFakeFavorites(rows: Favorite[] = []): typeof favoritesDb {
  favoritesDb.rows = rows.map((r) => ({ ...r }));
  favoritesDb.nextId = 1;
  pending = null;
  return favoritesDb;
}

export const mockedFavoriteActions = {
  async listFavorites() {
    return take() ?? { ok: true as const, favorites: favoritesDb.rows.map((r) => ({ ...r })) };
  },
  async addFavorite(input: NewFavorite) {
    const failure = take();
    if (failure) return failure;
    const favorite: Favorite = { ...input, id: `fav-${favoritesDb.nextId++}`, createdAt: new Date().toISOString() };
    favoritesDb.rows.push(favorite);
    return { ok: true as const, favorite };
  },
  async deleteFavorite(id: string) {
    const failure = take();
    if (failure) return failure;
    favoritesDb.rows = favoritesDb.rows.filter((r) => r.id !== id);
    return { ok: true as const };
  },
};
