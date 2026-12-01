import { HOME_PATH, isPublicPath } from "@/lib/auth/routes";

// After signing in, the user goes back to the page they tried to open:
// the middleware sends them to /login?next=/history, the login form posts
// `next` back. The value comes from the URL, so anyone can put anything in
// it; only a path on this site is accepted, otherwise the user goes home.

export const NEXT_PARAM = "next";
const MAX_LENGTH = 512;
// Any origin works as the base; only the path is kept.
const BASE = "http://stimtracker.invalid";

export function safeNextPath(raw: unknown): string {
  if (typeof raw !== "string" || raw.length === 0 || raw.length > MAX_LENGTH) return HOME_PATH;
  // "//evil.example" and "/\evil.example" are links to another site in
  // browsers; whitespace and control characters can hide the same trick.
  if (!raw.startsWith("/") || raw.startsWith("//") || /[\\\s\u0000-\u001f\u007f]/.test(raw)) return HOME_PATH;

  let url: URL;
  try {
    url = new URL(raw, BASE);
  } catch {
    return HOME_PATH;
  }
  if (url.origin !== BASE) return HOME_PATH;
  // Back to the login page would be a loop.
  if (isPublicPath(url.pathname)) return HOME_PATH;
  return `${url.pathname}${url.search}${url.hash}`;
}
