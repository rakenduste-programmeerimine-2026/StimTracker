"use server";

import {
  FAVORITES_NOT_READY,
  type AddFavoriteResult,
  type DeleteFavoriteResult,
  type ListFavoritesResult,
  type NewFavorite,
} from "@/lib/favorites/types";

// TEMPORARY: the favorites UI came before the backend. Uku replaces the
// bodies of these three actions with the real Supabase queries (Olaf's
// `favorites` table) and keeps their names and types (src/lib/favorites/types.ts).
// Until then there are no favorites and saving says it is not ready yet.

// The signed-in user's favorites, oldest first.
export async function listFavorites(): Promise<ListFavoritesResult> {
  return { ok: true, favorites: [] };
}

// Saves a favorite. Fails with FAVORITE_EXISTS for the same product twice
// and FAVORITES_FULL beyond MAX_FAVORITES.
export async function addFavorite(input: NewFavorite): Promise<AddFavoriteResult> {
  void input;
  return { ok: false, message: FAVORITES_NOT_READY };
}

// Deletes one of the user's favorites by id.
export async function deleteFavorite(id: string): Promise<DeleteFavoriteResult> {
  void id;
  return { ok: false, message: FAVORITES_NOT_READY };
}
