import { FAVORITE_EXISTS } from "@/lib/favorites/types";

// Messages for database errors of the favorites actions. Shown to the user as
// they are; the raw database error stays in the server log.

export const FAVORITES_NOT_SIGNED_IN = "Logi sisse, et lemmikuid salvestada ja näha.";
export const FAVORITES_LOAD_FAILED = "Lemmikute laadimine ebaõnnestus. Proovi uuesti.";
export const FAVORITE_SAVE_FAILED = "Lemmiku salvestamine ebaõnnestus. Proovi uuesti.";
export const FAVORITE_DELETE_FAILED = "Lemmiku eemaldamine ebaõnnestus. Proovi uuesti.";

// Postgres / PostgREST error codes listed in docs/DATABASE.md.
const INSUFFICIENT_PRIVILEGE = "42501";
const UNIQUE_VIOLATION = "23505";

const FAILED = { list: FAVORITES_LOAD_FAILED, add: FAVORITE_SAVE_FAILED, delete: FAVORITE_DELETE_FAILED };

export function favoriteDbErrorMessage(error: { code?: string; message: string }, context: keyof typeof FAILED): string {
  console.error(`[favorites] ${context} failed`, error.code, error.message);
  if (error.code === INSUFFICIENT_PRIVILEGE) return FAVORITES_NOT_SIGNED_IN;
  // The table allows each product once per user.
  if (error.code === UNIQUE_VIOLATION) return FAVORITE_EXISTS;
  return FAILED[context];
}
