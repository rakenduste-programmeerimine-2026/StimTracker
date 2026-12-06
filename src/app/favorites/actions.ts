"use server";

import { favoriteDbErrorMessage } from "@/lib/favorites/errors";
import { parseNewFavorite } from "@/lib/favorites/input";
import { FAVORITE_COLUMNS, rowToFavorite, rowsToFavorites, toFavoriteInsert } from "@/lib/favorites/rows";
import {
  FAVORITE_EXISTS,
  FAVORITES_FULL,
  MAX_FAVORITES,
  sameProduct,
  type AddFavoriteResult,
  type DeleteFavoriteResult,
  type ListFavoritesResult,
  type NewFavorite,
} from "@/lib/favorites/types";
import { INVALID_INPUT, parseIntakeId } from "@/lib/intake/input";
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

// Saves a product as a favorite and returns it as stored (with its id).
export async function addFavorite(input: NewFavorite): Promise<AddFavoriteResult> {
  const favorite = parseNewFavorite(input);
  if (!favorite) return { ok: false, message: INVALID_INPUT };

  const supabase = await createClient();
  // Compared with the saved ones first: "Monster" and "monster " are the
  // same product (sameProduct), and the Add page has room for MAX_FAVORITES.
  const saved = await supabase.from("favorites").select(FAVORITE_COLUMNS);
  if (saved.error) return { ok: false, message: favoriteDbErrorMessage(saved.error, "add") };
  const rows = saved.data ?? [];
  if (rowsToFavorites(rows).some((existing) => sameProduct(existing, favorite))) {
    return { ok: false, message: FAVORITE_EXISTS };
  }
  if (rows.length >= MAX_FAVORITES) return { ok: false, message: FAVORITES_FULL };

  // Two taps at the same moment can both pass the check above; the table's
  // unique rule stops the second one (FAVORITE_EXISTS, see errors.ts).
  const { data, error } = await supabase.from("favorites").insert(toFavoriteInsert(favorite)).select(FAVORITE_COLUMNS).single();
  if (error) return { ok: false, message: favoriteDbErrorMessage(error, "add") };

  const added = rowToFavorite(data);
  if (!added) return { ok: false, message: favoriteDbErrorMessage({ message: "unreadable row after insert" }, "add") };
  return { ok: true, favorite: added };
}

// Deletes one of the user's favorites.
export async function deleteFavorite(id: string): Promise<DeleteFavoriteResult> {
  // Same check as deleteIntake: only a real id (UUID) reaches the database.
  const favoriteId = parseIntakeId(id);
  if (!favoriteId) return { ok: false, message: INVALID_INPUT };

  const supabase = await createClient();
  const { error } = await supabase.from("favorites").delete().eq("id", favoriteId);
  if (error) return { ok: false, message: favoriteDbErrorMessage(error, "delete") };

  // Nothing deleted means it was already gone (e.g. removed on another
  // device), which is what the user wanted. Row level security hides other
  // users' favorites, so those are never deleted.
  return { ok: true };
}
