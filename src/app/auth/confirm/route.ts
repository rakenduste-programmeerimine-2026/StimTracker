import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { LINK_FAILED_PATH, confirmDestination, linkFailedPath, parseConfirmLink } from "@/lib/auth/confirm";
import { authErrorMessage } from "@/lib/auth/errors";
import { createClient } from "@/lib/supabase/server";

// GET /auth/confirm — the links in Supabase's e-mails end up here. A valid
// link signs the user in (the session cookies are set on this response) and
// sends them on; a broken or used link goes back to the login page.
export async function GET(request: NextRequest) {
  const link = parseConfirmLink(request.nextUrl.searchParams);
  if (!link) redirect(LINK_FAILED_PATH);

  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({ type: link.type, token_hash: link.tokenHash });
  if (error) {
    // Only logged: the user just sees whether the link was old or broken.
    authErrorMessage(error, "confirm link");
    redirect(linkFailedPath(error));
  }

  redirect(confirmDestination(link.type));
}
