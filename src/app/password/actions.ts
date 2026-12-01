"use server";

import type { ActionState } from "@/lib/action-state";
import { authErrorMessage } from "@/lib/auth/errors";
import { PASSWORD_CHANGED, PASSWORD_NEEDS_SIGN_IN, RESET_LINK_SENT } from "@/lib/auth/password";
import { parseNewPassword, parseResetRequest, type NewPasswordField } from "@/lib/auth/validation";
import { createClient } from "@/lib/supabase/server";

// Server Actions for a forgotten or changed password. Use them with
// useActionState, like the login actions (src/app/login/actions.ts).
//   requestPasswordReset — form field: email
//     Supabase e-mails a link that opens /auth/confirm (type=recovery),
//     which signs the user in and opens the new password form.
//   updatePassword — form fields: password, confirmPassword
//     Sets a new password for the signed-in user and signs out their other
//     devices.

export async function requestPasswordReset(_prev: ActionState<"email">, formData: FormData): Promise<ActionState<"email">> {
  const parsed = parseResetRequest({ email: formData.get("email") });
  if (!parsed.ok) return { ok: false, fieldErrors: parsed.errors };

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.value.email);
  // Supabase does not say whether the account exists; an error here means
  // it could not send at all (e.g. too many requests).
  if (error) return { ok: false, message: authErrorMessage(error, "password reset") };

  return { ok: true, message: RESET_LINK_SENT };
}

export async function updatePassword(
  _prev: ActionState<NewPasswordField>,
  formData: FormData,
): Promise<ActionState<NewPasswordField>> {
  const parsed = parseNewPassword({ password: formData.get("password"), confirmPassword: formData.get("confirmPassword") });
  if (!parsed.ok) return { ok: false, fieldErrors: parsed.errors };

  const supabase = await createClient();
  // Checked first so a signed-out user gets a clear answer instead of
  // Supabase's "Auth session missing".
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims?.sub) return { ok: false, message: PASSWORD_NEEDS_SIGN_IN };

  const { error } = await supabase.auth.updateUser({ password: parsed.value.password });
  if (error) return { ok: false, message: authErrorMessage(error, "password update") };

  // Whoever knew the old password (or still has a phone signed in) is
  // signed out everywhere else; this device stays signed in. The password
  // is already changed, so a failure here is only logged.
  const signOut = await supabase.auth.signOut({ scope: "others" });
  if (signOut.error) authErrorMessage(signOut.error, "sign out other devices");

  return { ok: true, message: PASSWORD_CHANGED };
}
