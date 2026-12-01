"use client";

import { useActionState, useId, useState } from "react";
import { requestPasswordReset } from "@/app/password/actions";
import { initialActionState, type ActionState } from "@/lib/action-state";
import styles from "./LoginForm.module.css";

// "Forgot password": asks for the e-mail address, and Supabase sends a link
// that opens the new password form on the settings page. The answer is the
// same whether or not the address has an account.
export default function ForgotPasswordForm() {
  const id = useId();
  const [state, formAction, pending] = useActionState<ActionState<"email">, FormData>(
    requestPasswordReset,
    initialActionState,
  );
  // Controlled, so the address stays in the field after sending.
  const [email, setEmail] = useState("");
  const error = state.fieldErrors?.email;

  return (
    <form className={styles.form} action={formAction} noValidate aria-label="Uue parooli link">
      <div>
        <label className={styles.label} htmlFor={`${id}-email`}>
          E-post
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
            {error}
          </p>
        )}
      </div>

      {state.message && (
        <p className={state.ok ? styles.notice : styles.alert} role={state.ok ? "status" : "alert"}>
          {state.message}
        </p>
      )}

      <button type="submit" className={styles.submit} disabled={pending}>
        {pending ? "Saadan…" : "Saada link"}
      </button>
    </form>
  );
}
