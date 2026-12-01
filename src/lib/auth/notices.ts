// Messages the login page shows when it is opened with a reason in the URL,
// e.g. /login?link=expired after an old e-mail link (src/app/auth/confirm).
// Use with the page's searchParams:
//   const notice = loginNotice(await searchParams);

export type LoginNotice = { message: string };

type SearchParams = Record<string, string | string[] | undefined>;

// A Map, so names like "toString" are not found on a plain object.
const LINK_MESSAGES = new Map([
  ["expired", "See link on aegunud või juba kasutatud. Logi sisse või küsi uus link."],
  ["invalid", "Link ei ole õige. Ava see otse e-kirjast või küsi uus link."],
]);

// Only known values give a message, so nobody can put their own text on the
// login page through the URL.
export function loginNotice(params: SearchParams): LoginNotice | null {
  const link = params.link;
  if (typeof link !== "string") return null;
  const message = LINK_MESSAGES.get(link);
  return message ? { message } : null;
}
