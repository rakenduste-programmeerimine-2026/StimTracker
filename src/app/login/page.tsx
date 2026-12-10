import type { Metadata } from "next";
import LanguageToggle from "@/components/LanguageToggle";
import LoginForm from "@/components/LoginForm";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";
import { NEXT_PARAM } from "@/lib/auth/next";
import { loginNotice } from "@/lib/auth/notices";
import { Translated } from "@/lib/i18n/LangProvider";
import { pageTitle } from "@/lib/i18n/server";
import styles from "./login.module.css";

export async function generateMetadata(): Promise<Metadata> {
  return { title: await pageTitle("Logi sisse") };
}

type SearchParams = Record<string, string | string[] | undefined>;

export default async function LoginPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  // Set when an e-mail link did not work (src/app/auth/confirm), e.g. ?link=expired.
  const notice = loginNotice(params);
  // The page the user tried to open; the login actions check it before use.
  const next = typeof params[NEXT_PARAM] === "string" ? params[NEXT_PARAM] : undefined;

  return (
    <main className={styles.page}>
      <div className={styles.top}>
        <LanguageToggle />
        <ThemeToggle />
      </div>
      <div className={styles.intro}>
        <h1 className={styles.title}>
          <Logo className={styles.logo} />
          StimTracker
        </h1>
        <p className={styles.lead}>
          <Translated>Vaata, kui palju kofeiini ja nikotiini on sinus praegu.</Translated>
        </p>
      </div>
      {notice && (
        <p className={styles.notice} role="status">
          <Translated>{notice.message}</Translated>
        </p>
      )}
      <LoginForm next={next} />
    </main>
  );
}
