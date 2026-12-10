import type { Metadata, Viewport } from "next";
import { LangProvider } from "@/lib/i18n/LangProvider";
import { getLang, getT } from "@/lib/i18n/server";
import { THEME_COLOR, THEME_INIT_SCRIPT } from "@/lib/theme";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: "StimTracker",
    description: t("Kofeiini ja nikotiini jälgija"),
    // Opened from the iPhone home screen: full screen, with this name.
    appleWebApp: { capable: true, title: "StimTracker", statusBarStyle: "black" },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: THEME_COLOR.dark,
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  // From the language cookie; Estonian unless the user picked English.
  const lang = await getLang();
  return (
    // data-theme is set by THEME_INIT_SCRIPT before React loads.
    <html lang={lang} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>
        <LangProvider initialLang={lang}>{children}</LangProvider>
      </body>
    </html>
  );
}
