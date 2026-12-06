import type { NewFavorite } from "@/lib/favorites/types";
import { CONTROL_CHARACTERS } from "@/lib/intake/input";
import { isSubstance } from "@/lib/intake/substances";
import { MAX_LABEL_LENGTH, MAX_MG } from "@/lib/intake/validation";

// Checks what the browser sends to addFavorite. The browser can send
// anything, so nothing is trusted. A favorite is a product the user already
// logged, so the rules are the same as for an intake (and the favorites
// table): a known substance, more than 0 and at most the substance's
// maximum, and a name of 1–60 characters without line breaks.
// Returns only these three fields, so nothing else (e.g. a user id) can
// reach the database.
export function parseNewFavorite(input: unknown): NewFavorite | null {
  if (typeof input !== "object" || input === null) return null;
  const v = input as Record<string, unknown>;

  if (!isSubstance(v.substance)) return null;
  const substance = v.substance;

  const amountMg = v.amountMg;
  if (typeof amountMg !== "number" || !Number.isFinite(amountMg)) return null;
  if (amountMg <= 0 || amountMg > MAX_MG[substance]) return null;

  if (typeof v.label !== "string") return null;
  const label = v.label.trim();
  if (label.length === 0 || label.length > MAX_LABEL_LENGTH || CONTROL_CHARACTERS.test(label)) return null;

  return { substance, amountMg, label };
}
