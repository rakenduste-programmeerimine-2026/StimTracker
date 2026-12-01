import type { Metadata } from "next";
import Link from "next/link";
import ForgotPasswordForm from "@/components/ForgotPasswordForm";
import ThemeToggle from "@/components/ThemeToggle";
import { LOGIN_PATH } from "@/lib/auth/routes";
import styles from "../login.module.css";

export const metadata: Metadata = { title: "Unustasid parooli? · StimTracker" };

// Under /login, so a signed-out user may open it (src/lib/auth/routes.ts).
export default function ForgotPasswordPage() {
  return (
    <main className={styles.page}>
      <div className={styles.top}>
        <ThemeToggle />
      </div>
      <div className={styles.intro}>
        <h1 className={styles.pageTitle}>Unustasid parooli?</h1>
        <p className={styles.lead}>Sisesta oma e-post. Saadame lingi, millega saad uue parooli panna.</p>
      </div>
      <ForgotPasswordForm />
      <p className={styles.back}>
        <Link href={LOGIN_PATH}>Tagasi sisselogimisele</Link>
      </p>
    </main>
  );
}
