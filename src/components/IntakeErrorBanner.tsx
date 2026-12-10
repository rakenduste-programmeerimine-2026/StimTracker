"use client";

import { dismissIntakeError, useIntakes } from "@/lib/intake/store";
import { useT } from "@/lib/i18n/LangProvider";
import styles from "./IntakeErrorBanner.module.css";

// Shows a failed add or delete. A failed load is shown on the page itself.
export default function IntakeErrorBanner() {
  const { status, error } = useIntakes();
  const t = useT();
  if (!error || status === "error") return null;

  return (
    <div className={styles.banner} role="alert">
      <p>{t(error)}</p>
      <button type="button" onClick={dismissIntakeError}>
        {t("Sulge")}
      </button>
    </div>
  );
}
