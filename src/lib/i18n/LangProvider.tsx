"use client";

import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { DEFAULT_LANG, LANG_COOKIE, LANG_COOKIE_MAX_AGE, LOCALE, type Lang } from "@/lib/i18n/lang";
import { makeT, type T } from "@/lib/i18n/translate";

type LangContextValue = { lang: Lang; setLang: (lang: Lang) => void };

// Without a provider (e.g. in a component test) everything is in Estonian.
const LangContext = createContext<LangContextValue>({ lang: DEFAULT_LANG, setLang: () => {} });

// The root layout reads the cookie and passes the language in, so the first
// render is already in the right language.
export function LangProvider({ initialLang, children }: { initialLang: Lang; children: React.ReactNode }) {
  const [lang, setLangState] = useState(initialLang);
  const router = useRouter();

  const setLang = useCallback(
    (next: Lang) => {
      document.cookie = `${LANG_COOKIE}=${next}; path=/; max-age=${LANG_COOKIE_MAX_AGE}; samesite=lax`;
      document.documentElement.lang = next;
      // Client components switch at once; refresh re-renders the server
      // parts (page titles, the login page) in the new language.
      setLangState(next);
      router.refresh();
    },
    [router],
  );

  const value = useMemo(() => ({ lang, setLang }), [lang, setLang]);
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang(): LangContextValue {
  return useContext(LangContext);
}

export function useT(): T {
  const { lang } = useContext(LangContext);
  return useMemo(() => makeT(lang), [lang]);
}

export function useLocale(): string {
  return LOCALE[useContext(LangContext).lang];
}

// All three at once, for components with many texts:
//   const { t, lang, locale } = useI18n();
export function useI18n(): { t: T; lang: Lang; locale: string } {
  const { lang } = useContext(LangContext);
  const t = useMemo(() => makeT(lang), [lang]);
  return { t, lang, locale: LOCALE[lang] };
}

// For server components that show a fixed text:
//   <Translated>Unustasid parooli?</Translated>
export function Translated({ children }: { children: string }) {
  return <>{useT()(children)}</>;
}
