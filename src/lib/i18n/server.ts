import { cookies } from "next/headers";
import { DEFAULT_LANG, LANG_COOKIE, parseLang, type Lang } from "@/lib/i18n/lang";
import { makeT, type T } from "@/lib/i18n/translate";

// The language for server components, from the cookie LangProvider sets.
// Outside a request (e.g. a test rendering a page) it is Estonian.
export async function getLang(): Promise<Lang> {
  try {
    return parseLang((await cookies()).get(LANG_COOKIE)?.value);
  } catch {
    return DEFAULT_LANG;
  }
}

export async function getT(): Promise<T> {
  return makeT(await getLang());
}

// Page title in the chosen language: "Seaded" -> "Settings · StimTracker".
export async function pageTitle(estonian: string): Promise<string> {
  return `${(await getT())(estonian)} · StimTracker`;
}
