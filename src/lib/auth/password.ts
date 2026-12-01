// Messages of the password Server Actions (src/app/password/actions.ts).
// They live here because a "use server" file may only export async functions.

// Shown whether or not the address has an account, so the form cannot be
// used to find out who uses the app.
export const RESET_LINK_SENT = "Kui selle e-postiga konto on olemas, saatsime sinna lingi uue parooli seadmiseks.";

export const PASSWORD_CHANGED = "Parool on muudetud.";

// The new password form needs a signed-in user: either normally signed in,
// or signed in by the reset link.
export const PASSWORD_NEEDS_SIGN_IN = "Logi sisse, et parooli muuta. Kui unustasid parooli, küsi e-postile uus link.";
