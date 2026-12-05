import { useEffect, useSyncExternalStore } from "react";
import { addFavorite as saveFavorite, deleteFavorite, listFavorites } from "@/app/favorites/actions";
import { sameProduct, type Favorite, type NewFavorite } from "@/lib/favorites/types";

// The signed-in user's favorite products, shared by the Add page's buttons
// and stars. Read and written through the backend's Server Actions.

export type FavoritesState = {
  status: "idle" | "loading" | "ready" | "error";
  favorites: readonly Favorite[];
  // Why the last load, save or delete failed; shown in the favorites section.
  error: string | null;
};

const INITIAL: FavoritesState = { status: "idle", favorites: [], error: null };
export const FAVORITES_OFFLINE = "Ühendus serveriga katkes. Kontrolli internetiühendust ja proovi uuesti.";

let state: FavoritesState = INITIAL;
const listeners = new Set<() => void>();

function setState(patch: Partial<FavoritesState>) {
  state = { ...state, ...patch };
  listeners.forEach((listener) => listener());
}

export function getFavoritesState(): FavoritesState {
  return state;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export async function loadFavorites(): Promise<void> {
  setState({ status: "loading", error: null });
  let result;
  try {
    result = await listFavorites();
  } catch {
    result = { ok: false as const, message: FAVORITES_OFFLINE };
  }
  if (result.ok) setState({ status: "ready", favorites: result.favorites, error: null });
  else setState({ status: "error", error: result.message });
}

// The saved favorite for this product, if there is one.
export function findFavorite(product: NewFavorite): Favorite | undefined {
  return state.favorites.find((favorite) => sameProduct(favorite, product));
}

// Saves a favorite. Returns false (and sets error) if the server refused.
export async function addFavorite(product: NewFavorite): Promise<boolean> {
  if (findFavorite(product)) return true;
  setState({ error: null });
  let result;
  try {
    result = await saveFavorite({ substance: product.substance, label: product.label.trim(), amountMg: product.amountMg });
  } catch {
    result = { ok: false as const, message: FAVORITES_OFFLINE };
  }
  if (!result.ok) {
    setState({ error: result.message });
    return false;
  }
  setState({ favorites: [...state.favorites, result.favorite] });
  return true;
}

// Removes a favorite at once and puts it back if the server refused.
export async function removeFavorite(id: string): Promise<boolean> {
  const index = state.favorites.findIndex((favorite) => favorite.id === id);
  if (index === -1) return true;
  const removed = state.favorites[index];
  setState({ favorites: state.favorites.filter((favorite) => favorite.id !== id), error: null });

  let result;
  try {
    result = await deleteFavorite(id);
  } catch {
    result = { ok: false as const, message: FAVORITES_OFFLINE };
  }
  if (result.ok) return true;

  const favorites = [...state.favorites];
  favorites.splice(Math.min(index, favorites.length), 0, removed);
  setState({ favorites, error: result.message });
  return false;
}

export function dismissFavoritesError(): void {
  setState({ error: null });
}

// Forget everything, so the next user who logs in on this device starts clean.
export function resetFavoritesStore(): void {
  state = INITIAL;
  listeners.forEach((listener) => listener());
}

export function useFavorites(): FavoritesState {
  const current = useSyncExternalStore(subscribe, getFavoritesState, getFavoritesState);
  useEffect(() => {
    if (getFavoritesState().status === "idle") void loadFavorites();
  }, []);
  return current;
}
