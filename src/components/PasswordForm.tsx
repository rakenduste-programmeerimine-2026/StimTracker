"use client";

import { useActionState, useEffect, useId, useState } from "react";
import { updatePassword } from "@/app/password/actions";
import { initialActionState, type ActionState } from "@/lib/action-state";
import { MIN_PASSWORD_LENGTH, type NewPasswordField } from "@/lib/auth/validation";
import { useT } from "@/lib/i18n/LangProvider";
import styles from "./SettingsView.module.css";

// The id the password reset link opens (/settings#password, see
// src/lib/auth/confirm.ts), so it must not change.
export const PASSWORD_SECTION_ID = "password";

const LABEL: Record<NewPasswordField, string> = {
  password: "Uus parool",
  confirmPassword: "Uus parool uuesti",
};

// New password on the settings page. The reset link from the e-mail signs the
// user in and opens this form; a signed-in user can change the password here
// any time. Other devices are signed out after a change.
export default function PasswordForm() {
  const id = useId();
  const t = useT();
  const [state, formAction, pending] = useActionState<ActionState<NewPasswordField>, FormData>(
    updatePassword,
    initialActionState,
  );
  const errors = state.fieldErrors ?? {};
  // Controlled, so a typo in the repeat does not clear the first field.
  const [values, setValues] = useState<Record<NewPasswordField, string>>({ password: "", confirmPassword: "" });

  // A changed password is not left in the fields.
  useEffect(() => {
    if (state.ok) setValues({ password: "", confirmPassword: "" });
  }, [state]);

  return (
    <section id={PASSWORD_SECTION_ID} className={styles.section} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className={styles.subtitle}>
        {t("Parool")}
      </h2>
      <p className={styles.lead}>
        {t("Kui tulid e-kirja lingiga, pane siia uus parool. Pärast muutmist logitakse sind teistes seadmetes välja.")}
      </p>

      <form className={styles.form} action={formAction} noValidate aria-label={t("Muuda parooli")}>
        {(Object.keys(LABEL) as NewPasswordField[]).map((name) => {
          const inputId = `${id}-${name}`;
          const errorId = `${inputId}-error`;
          return (
            <div key={name}>
              <label className={styles.plainLabel} htmlFor={inputId}>
                {t(LABEL[name])}
              </label>
              <input
                id={inputId}
                name={name}
                className={`${styles.input} ${styles.wide}`}
                type="password"
                autoComplete="new-password"
                value={values[name]}
                onChange={(e) => setValues((prev) => ({ ...prev, [name]: e.target.value }))}
                aria-invalid={errors[name] ? true : undefined}
                aria-describedby={errors[name] ? errorId : undefined}
              />
              {errors[name] ? (
                <p id={errorId} className={styles.error}>
                  {t(errors[name])}
                </p>
              ) : (
                name === "password" && <p className={styles.hint}>{t("Vähemalt {n} märki.", { n: MIN_PASSWORD_LENGTH })}</p>
              )}
            </div>
          );
        })}

        {state.message && (
          <p className={state.ok ? styles.saved : styles.alert} role={state.ok ? "status" : "alert"}>
            {t(state.message)}
          </p>
        )}

        <button type="submit" className={styles.submit} disabled={pending}>
          {pending ? t("Muudan…") : t("Muuda parooli")}
        </button>
      </form>
    </section>
  );
}
