"use server";

import { favoriteDbErrorMessage } from "@/lib/favorites/errors";
import { FAVORITE_COLUMNS, rowsToFavorites } from "@/lib/favorites/rows";
import {
  FAVORITES_NOT_READY,
  type AddFavoriteResult,
  type DeleteFavoriteResult,
  type ListFavoritesResult,
  type NewFavorite,
} from "@/lib/favorites/types";
import { createClient } from "@/lib/supabase/server";

// Server Actions for the favorite products on the Add page (contract in
// src/lib/favorites/types.ts). The signed-in user comes from the session
// cookie; row level security makes sure nobody can read or change another
// user's favorites.

// The signed-in user's favorites, oldest first, so their buttons do not jump
// when a new one is added.
export async function listFavorites(): Promise<ListFavoritesResult> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("favorites")
    .select(FAVORITE_COLUMNS)
    .order("created_at", { ascending: true })
    .order("id", { ascending: true });
  if (error) return { ok: false, message: favoriteDbErrorMessage(error, "list") };

  return { ok: true, favorites: rowsToFavorites(data ?? []) };
}

// TEMPORARY until the next commits.
export async function addFavorite(input: NewFavorite): Promise<AddFavoriteResult> {
  void input;
  return { ok: false, message: FAVORITES_NOT_READY };
}

// TEMPORARY until the next commits.
export async function deleteFavorite(id: string): Promise<DeleteFavoriteResult> {
  void id;
  return { ok: false, message: FAVORITES_NOT_READY };
}
