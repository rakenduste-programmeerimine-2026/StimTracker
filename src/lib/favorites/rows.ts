import type { Favorite, NewFavorite } from "@/lib/favorites/types";
import { isSubstance } from "@/lib/intake/substances";
import type { Database } from "@/types/database.types";

// Conversion between the `favorites` table (snake_case, see docs/DATABASE.md)
// and the app's Favorite type (camelCase), like src/lib/intake/rows.ts.

type FavoritesTable = Database["public"]["Tables"]["favorites"];

export type FavoriteRow = Pick<FavoritesTable["Row"], "id" | "substance" | "label" | "amount_mg" | "created_at">;

// What the app sends on insert. user_id and created_at are filled in by the
// database, so they are never sent.
export type FavoriteInsert = Required<Pick<FavoritesTable["Insert"], "substance" | "label" | "amount_mg">>;

export const FAVORITE_COLUMNS = "id, substance, label, amount_mg, created_at";

// A row the app cannot show (unknown substance, broken amount or time)
// becomes null, so one bad row does not break the whole list.
export function rowToFavorite(row: FavoriteRow): Favorite | null {
  const amountMg = Number(row.amount_mg);
  const createdAt = new Date(row.created_at);
  if (!isSubstance(row.substance) || !Number.isFinite(amountMg) || Number.isNaN(createdAt.getTime())) {
    return null;
  }
  return {
    id: row.id,
    substance: row.substance,
    label: row.label,
    amountMg,
    createdAt: createdAt.toISOString(),
  };
}

export function rowsToFavorites(rows: readonly FavoriteRow[]): Favorite[] {
  return rows.map(rowToFavorite).filter((favorite): favorite is Favorite => favorite !== null);
}

export function toFavoriteInsert(favorite: NewFavorite): FavoriteInsert {
  return { substance: favorite.substance, label: favorite.label, amount_mg: favorite.amountMg };
}
