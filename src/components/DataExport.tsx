"use client";

import { useId, useState } from "react";
import { downloadBlob, fileNameFrom } from "@/lib/download";
import { useT } from "@/lib/i18n/LangProvider";
import { OFFLINE_MESSAGE } from "@/lib/intake/store";
import styles from "./SettingsView.module.css";

type Result = { ok: boolean; message: string } | null;

// Uku's export route (src/app/api/export/route.ts). The browser's time zone
// goes along, so the file shows the same local times as the app.
export const EXPORT_URL = "/api/export";

const NEEDS_SIGN_IN = "Logi uuesti sisse ja proovi siis uuesti.";
const GENERIC_FAILURE = "Faili ei õnnestunud teha. Proovi uuesti.";

// "Andmed" on the settings page: every intake as a CSV file for Excel.
export default function DataExport() {
  const id = useId();
  const t = useT();
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result>(null);

  async function download() {
    setBusy(true);
    setResult(null);
    try {
      const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const response = await fetch(`${EXPORT_URL}?tz=${encodeURIComponent(timeZone)}`, { cache: "no-store" });
      const isCsv = response.headers.get("Content-Type")?.startsWith("text/csv");

      if (response.ok && isCsv) {
        downloadBlob(fileNameFrom(response.headers.get("Content-Disposition"), "stimtracker.csv"), await response.blob());
        setResult({ ok: true, message: "Fail on alla laaditud." });
      } else if (response.status === 401 || response.redirected) {
        // An expired session: the middleware sends the request to /login.
        setResult({ ok: false, message: NEEDS_SIGN_IN });
      } else {
        // The route answers errors with a short Estonian message.
        const text = response.ok ? "" : (await response.text()).trim();
        setResult({ ok: false, message: text && text.length < 200 ? text : GENERIC_FAILURE });
      }
    } catch {
      setResult({ ok: false, message: OFFLINE_MESSAGE });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className={styles.section} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className={styles.subtitle}>
        {t("Andmed")}
      </h2>
      <p className={styles.lead}>{t("Kõik sinu kirjed ühes failis, mille saab avada Excelis või Google Sheetsis.")}</p>

      <div className={styles.stack}>
        {result && (
          <p className={result.ok ? styles.saved : styles.alert} role={result.ok ? "status" : "alert"}>
            {t(result.message)}
          </p>
        )}

        <button type="button" className={styles.secondary} onClick={() => void download()} disabled={busy}>
          {busy ? t("Valmistan faili…") : t("Laadi alla (CSV)")}
        </button>
      </div>
    </section>
  );
}
