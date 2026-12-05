import type { Failure } from "@/lib/intake/results";
import type { Substance } from "@/lib/intake/substances";

// Contract between the favorites UI and the backend (src/app/favorites/actions.ts).
// The UI was built first (issue for Uku and Olaf: the table and the real
// actions); the backend keeps these types and fills in the actions.

// A product the user adds often, e.g. "Monster 160 mg" or "Garant Extreme 27 mg".
// One tap on the Add page logs it as an intake at the current time.
export type Favorite = {
  id: string;
  substance: Substance;
  label: string;
  amountMg: number;
  // ISO time; favorites are listed oldest first, so their buttons do not jump.
  createdAt: string;
};

export type NewFavorite = Pick<Favorite, "substance" | "label" | "amountMg">;

// The Add page shows them as one row of buttons.
export const MAX_FAVORITES = 12;

export type ListFavoritesResult = { ok: true; favorites: Favorite[] } | Failure;
export type AddFavoriteResult = { ok: true; favorite: Favorite } | Failure;
export type DeleteFavoriteResult = { ok: true } | Failure;

// Messages the backend returns for the cases the UI cares about.
export const FAVORITE_EXISTS = "See on juba lemmikutes.";
export const FAVORITES_FULL = `Lemmikuid saab olla kuni ${MAX_FAVORITES}. Eemalda mõni, et uus lisada.`;
export const FAVORITES_NOT_READY = "Lemmikute salvestamine pole veel valmis.";

// Same product: substance, amount and name (case and spaces around it ignored).
export function sameProduct(a: NewFavorite, b: NewFavorite): boolean {
  return a.substance === b.substance && a.amountMg === b.amountMg && a.label.trim().toLowerCase() === b.label.trim().toLowerCase();
}
