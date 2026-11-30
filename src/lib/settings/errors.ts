// Messages for database errors of the settings actions. Shown to the user as
// they are; the raw database error stays in the server log.

export const SETTINGS_NOT_SIGNED_IN = "Logi sisse, et päevalimiite salvestada ja näha.";
export const SETTINGS_LOAD_FAILED = "Päevalimiitide laadimine ebaõnnestus. Proovi uuesti.";
export const SETTINGS_SAVE_FAILED = "Päevalimiitide salvestamine ebaõnnestus. Proovi uuesti.";
export const SETTINGS_OUT_OF_RANGE = "Limiit on lubatud vahemikust väljas.";

// Postgres / PostgREST error codes listed in docs/DATABASE.md.
const INSUFFICIENT_PRIVILEGE = "42501";
const CHECK_VIOLATION = "23514";

export function settingsDbErrorMessage(error: { code?: string; message: string }, context: "load" | "save"): string {
  console.error(`[settings] ${context} failed`, error.code, error.message);
  if (error.code === INSUFFICIENT_PRIVILEGE) return SETTINGS_NOT_SIGNED_IN;
  if (error.code === CHECK_VIOLATION) return SETTINGS_OUT_OF_RANGE;
  return context === "load" ? SETTINGS_LOAD_FAILED : SETTINGS_SAVE_FAILED;
}
