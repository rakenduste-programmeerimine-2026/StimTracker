"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ActionState } from "@/lib/action-state";
import { parseDeleteConfirmation, type DeleteField } from "@/lib/account/input";
import {
  ACCOUNT_NOT_SIGNED_IN,
  DATA_DELETE_FAILED,
  dataDeletedMessage,
  type GetAccountResult,
} from "@/lib/account/types";
import { authErrorMessage } from "@/lib/auth/errors";
import { LOGIN_PATH } from "@/lib/auth/routes";
import { createClient } from "@/lib/supabase/server";

// Server Actions for the account section of the settings page. The user is
// always the one in the session cookie; nothing here takes a user id.

// Who is signed in. Read from the session token (checked by Supabase), so
// it needs no extra request.
export async function getAccount(): Promise<GetAccountResult> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) return { ok: false, message: ACCOUNT_NOT_SIGNED_IN };

  return { ok: true, account: { email: typeof claims.email === "string" ? claims.email : null } };
}

// Signs the user out on every device (e.g. a lost phone), then opens the
// login page. Other devices are signed out when their session token runs
// out, within the token lifetime set in Supabase (one hour by default).
export async function signOutEverywhere(): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut({ scope: "global" });
  // Even if Supabase fails, this device's cookies are cleared, so the user
  // is at least signed out here.
  if (error) authErrorMessage(error, "sign out everywhere");

  revalidatePath("/", "layout");
  redirect(LOGIN_PATH);
}

// Deletes all of the user's intakes and clears their daily limits. Use with
// useActionState; form field:
// confirm (the word KUSTUTA). The account itself stays: deleting it needs
// a database function, which only the database owner can add.
export async function deleteMyData(_prev: ActionState<DeleteField>, formData: FormData): Promise<ActionState<DeleteField>> {
  const parsed = parseDeleteConfirmation({ confirm: formData.get("confirm") });
  if (!parsed.ok) return { ok: false, fieldErrors: parsed.errors };

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims?.sub) return { ok: false, message: ACCOUNT_NOT_SIGNED_IN };

  // Row level security only shows the user their own rows, so "every row"
  // is exactly their intakes. The filter is always true; it is there because
  // a delete without any filter may be refused by the database.
  const { error, count } = await supabase.from("intakes").delete({ count: "exact" }).not("id", "is", null);
  if (error) {
    console.error("[account] delete intakes failed", error.code, error.message);
    return { ok: false, message: DATA_DELETE_FAILED };
  }

  // The settings row cannot be deleted (see docs/DATABASE.md), so the limits
  // are set to null, which means "no limit". A user without a row has none
  // to clear. Running the whole action again is safe if this part fails.
  const limits = await supabase
    .from("user_settings")
    .update({ caffeine_limit_mg: null, nicotine_limit_mg: null })
    .not("user_id", "is", null);
  if (limits.error) {
    console.error("[account] clear limits failed", limits.error.code, limits.error.message);
    return { ok: false, message: DATA_DELETE_FAILED };
  }

  return { ok: true, message: dataDeletedMessage(count ?? 0) };
}
