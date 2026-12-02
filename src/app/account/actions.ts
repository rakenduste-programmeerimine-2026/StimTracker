"use server";

import { ACCOUNT_NOT_SIGNED_IN, type GetAccountResult } from "@/lib/account/types";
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
