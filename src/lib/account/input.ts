// Deleting all of one's data cannot be undone, so the form asks the user to
// type a word first. The server checks it too: a Server Action can be
// called without the form.

export const DELETE_WORD = "KUSTUTA";

export type DeleteField = "confirm";

export function parseDeleteConfirmation(form: {
  confirm?: FormDataEntryValue | null;
}): { ok: true } | { ok: false; errors: Record<DeleteField, string> } {
  const typed = typeof form.confirm === "string" ? form.confirm.trim().toUpperCase() : "";
  if (typed === DELETE_WORD) return { ok: true };
  return { ok: false, errors: { confirm: `Kinnitamiseks kirjuta ${DELETE_WORD}.` } };
}
