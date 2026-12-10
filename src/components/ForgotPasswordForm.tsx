"use client";

import { useActionState, useId, useState } from "react";
import { requestPasswordReset } from "@/app/password/actions";
import { initialActionState, type ActionState } from "@/lib/action-state";
import { useT } from "@/lib/i18n/LangProvider";
import styles from "./LoginForm.module.css";

// "Forgot password": asks for the e-mail address, and Supabase sends a link
// that opens the new password form on the settings page. The answer is the
// same whether or not the address has an account.
export default function ForgotPasswordForm() {
  const id = useId();
  const t = useT();
  const [state, formAction, pending] = useActionState<ActionState<"email">, FormData>(
    requestPasswordReset,
    initialActionState,
  );
  // Controlled, so the address stays in the field after sending.
  const [email, setEmail] = useState("");
  const error = state.fieldErrors?.email;

  return (
    <form className={styles.form} action={formAction} noValidate aria-label={t("Uue parooli link")}>
      <div>
        <label className={styles.label} htmlFor={`${id}-email`}>
          {t("E-post")}
        </label>
        <input
          id={`${id}-email`}
          name="email"
          className={styles.input}
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="mari@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-email-error` : undefined}
        />
        {error && (
          <p id={`${id}-email-error`} className={styles.error}>
            {t(error)}
          </p>
        )}
      </div>

      {state.message && (
        <p className={state.ok ? styles.notice : styles.alert} role={state.ok ? "status" : "alert"}>
          {t(state.message)}
        </p>
      )}

      <button type="submit" className={styles.submit} disabled={pending}>
        {pending ? t("Saadan…") : t("Saada link")}
      </button>
    </form>
  );
}
