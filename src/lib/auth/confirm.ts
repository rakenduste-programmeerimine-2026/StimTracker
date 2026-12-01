import type { EmailOtpType } from "@supabase/supabase-js";
import { HOME_PATH, LOGIN_PATH } from "@/lib/auth/routes";

// The links in Supabase's e-mails (confirm the account, reset the password,
// confirm a new e-mail address) open /auth/confirm in this app. This file
// reads what such a link carries; the route then signs the user in with it.
//
// The e-mail templates in the Supabase dashboard must point here, e.g.
//   {{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=signup

// Link types the app sends. Invites and magic links are not used, so a link
// of another type is refused instead of signing anyone in.
const LINK_TYPES = ["signup", "email", "recovery", "email_change"] as const satisfies readonly EmailOtpType[];
export type LinkType = (typeof LINK_TYPES)[number];

export type ConfirmLink = { kind: "otp"; tokenHash: string; type: LinkType };

// Supabase token hashes are hex, PKCE ones start with "pkce_". Anything
// else did not come from Supabase, so it is not sent on at all.
const TOKEN_HASH = /^[A-Za-z0-9_-]{16,256}$/;

function isLinkType(value: string | null): value is LinkType {
  return (LINK_TYPES as readonly string[]).includes(value ?? "");
}

export function parseConfirmLink(params: URLSearchParams): ConfirmLink | null {
  const tokenHash = params.get("token_hash");
  const type = params.get("type");
  if (!tokenHash || !TOKEN_HASH.test(tokenHash) || !isLinkType(type)) return null;
  return { kind: "otp", tokenHash, type };
}

// Where the user goes after the link worked. The destination depends only on
// the link type, never on a URL in the link, so a forged link cannot send
// the user to another site.
export const NEW_PASSWORD_PATH = "/settings#password";

export function confirmDestination(type: LinkType): string {
  return type === "recovery" ? NEW_PASSWORD_PATH : HOME_PATH;
}

// Where a link that did not work sends the user. The login page can read
// `link` and say what happened: an old link needs a new e-mail, a broken
// one was probably copied wrong.
export const LINK_FAILED_PATH = `${LOGIN_PATH}?link=invalid`;
export const LINK_EXPIRED_PATH = `${LOGIN_PATH}?link=expired`;

// Supabase Auth error codes for a link that was valid once.
const EXPIRED_CODES = ["otp_expired", "flow_state_expired"];

export function linkFailedPath(error: { code?: string }): string {
  return error.code && EXPIRED_CODES.includes(error.code) ? LINK_EXPIRED_PATH : LINK_FAILED_PATH;
}
