// Messages the login page shows when it is opened with a reason in the URL,
// e.g. /login?link=expired after an old e-mail link (src/app/auth/confirm).
// Use with the page's searchParams:
//   const notice = loginNotice(await searchParams);

import { ACCOUNT_DELETED, ACCOUNT_PARAM } from "@/lib/account/types";

export type LoginNotice = { message: string };

type SearchParams = Record<string, string | string[] | undefined>;

// A Map, so names like "toString" are not found on a plain object.
const LINK_MESSAGES = new Map([
  ["expired", "See link on aegunud või juba kasutatud. Logi sisse või küsi uus link."],
  ["invalid", "Link ei ole õige. Ava see otse e-kirjast või küsi uus link."],
]);

// After "Kustuta konto" (deleteAccount in src/app/account/actions.ts).
const ACCOUNT_MESSAGES = new Map([[ACCOUNT_DELETED, "Sinu konto ja kõik andmed on kustutatud."]]);

function known(messages: Map<string, string>, value: unknown): LoginNotice | null {
  if (typeof value !== "string") return null;
  const message = messages.get(value);
  return message ? { message } : null;
}

// Only known values give a message, so nobody can put their own text on the
// login page through the URL.
export function loginNotice(params: SearchParams): LoginNotice | null {
  return known(LINK_MESSAGES, params.link) ?? known(ACCOUNT_MESSAGES, params[ACCOUNT_PARAM]);
}
