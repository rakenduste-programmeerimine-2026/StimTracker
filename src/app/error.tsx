"use client";

import { useEffect } from "react";
import StatusPage from "@/components/StatusPage";
import { useT } from "@/lib/i18n/LangProvider";
import styles from "@/components/StatusPage.module.css";

// Shown instead of a page that crashed, so the user gets a way back instead
// of a blank screen. "Proovi uuesti" renders the page again. The error
// itself goes to the browser console only; the user sees plain Estonian.
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const t = useT();
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <StatusPage title="Midagi läks valesti" text="Seda lehte ei õnnestunud näidata. Sinu kirjed on alles.">
      <button type="button" className={styles.primary} onClick={reset}>
        {t("Proovi uuesti")}
      </button>
    </StatusPage>
  );
}
