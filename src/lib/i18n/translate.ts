import { EN, EN_MESSAGE_PATTERNS } from "@/lib/i18n/en";
import type { Lang } from "@/lib/i18n/lang";

// Texts are written in Estonian everywhere in the code, and that Estonian
// text is also the key of its translation:
//   t("Võta tagasi")                              -> "Undo"
//   t("Lisatud: {name}, {mg}", { name, mg })      -> "Added: Coffee, 95 mg"
// A message from the server that already has its numbers filled in, like
// "Limiit peab olema 0–1000 mg.", is matched against EN_MESSAGE_PATTERNS, so
// the backend's Estonian messages are translated here without changing the
// backend. Those patterns are whole specific sentences, so a product name
// the user typed is not mistaken for one. A text without a translation (such
// as that product name) is shown as it is; src/lib/i18n/en.test.ts checks
// that the code's own texts all have one.

export type Params = Record<string, string | number>;
export type T = (text: string, params?: Params) => string;

function interpolate(text: string, params: Params): string {
  return text.replace(/\{(\w+)\}/g, (whole, name: string) => (name in params ? String(params[name]) : whole));
}

type Template = { pattern: RegExp; names: string[]; target: string };

let templates: Template[] | null = null;

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function getTemplates(): Template[] {
  if (templates) return templates;
  templates = [];
  for (const [key, target] of Object.entries(EN_MESSAGE_PATTERNS)) {
    const names = [...key.matchAll(/\{(\w+)\}/g)].map((m) => m[1]);
    const source = key
      .split(/\{\w+\}/)
      .map(escapeRegExp)
      .join("(.+?)");
    templates.push({ pattern: new RegExp(`^${source}$`), names, target });
  }
  return templates;
}

function toEnglish(text: string): string {
  // Own keys only, so a text like "constructor" is not found on the prototype.
  if (Object.hasOwn(EN, text)) return EN[text];
  for (const { pattern, names, target } of getTemplates()) {
    const match = pattern.exec(text);
    if (match) return interpolate(target, Object.fromEntries(names.map((name, i) => [name, match[i + 1]])));
  }
  return text;
}

export function translate(lang: Lang, text: string, params?: Params): string {
  const out = lang === "en" ? toEnglish(text) : text;
  return params ? interpolate(out, params) : out;
}

export function makeT(lang: Lang): T {
  return (text, params) => translate(lang, text, params);
}
