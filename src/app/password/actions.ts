"use server";

import type { ActionState } from "@/lib/action-state";
import { authErrorMessage } from "@/lib/auth/errors";
import { RESET_LINK_SENT } from "@/lib/auth/password";
import { parseResetRequest } from "@/lib/auth/validation";
import { createClient } from "@/lib/supabase/server";

// Server Actions for a forgotten or changed password. Use them with
// useActionState, like the login actions (src/app/login/actions.ts).
//   requestPasswordReset — form field: email
//     Supabase e-mails a link that opens /auth/confirm (type=recovery),
//     which signs the user in and opens the new password form.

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
