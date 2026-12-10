import type { Metadata } from "next";
import LanguageToggle from "@/components/LanguageToggle";
import Link from "next/link";
import ForgotPasswordForm from "@/components/ForgotPasswordForm";
import ThemeToggle from "@/components/ThemeToggle";
import { LOGIN_PATH } from "@/lib/auth/routes";
import { Translated } from "@/lib/i18n/LangProvider";
import { pageTitle } from "@/lib/i18n/server";
import styles from "../login.module.css";

export async function generateMetadata(): Promise<Metadata> {
  return { title: await pageTitle("Unustasid parooli?") };
}

// Under /login, so a signed-out user may open it (src/lib/auth/routes.ts).
export default function ForgotPasswordPage() {
  return (
    <main className={styles.page}>
      <div className={styles.top}>
        <LanguageToggle />
        <ThemeToggle />
      </div>
      <div className={styles.intro}>
        <h1 className={styles.pageTitle}>
          <Translated>Unustasid parooli?</Translated>
        </h1>
        <p className={styles.lead}>
          <Translated>Sisesta oma e-post. Saadame lingi, millega saad uue parooli panna.</Translated>
        </p>
      </div>
      <ForgotPasswordForm />
      <p className={styles.back}>
        <Link href={LOGIN_PATH}>
          <Translated>Tagasi sisselogimisele</Translated>
        </Link>
      </p>
    </main>
  );
}
