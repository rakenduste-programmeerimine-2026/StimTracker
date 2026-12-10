"use client";

import Link from "next/link";
import { useActionState, useEffect, useId, useState } from "react";
import { signIn, signUp } from "@/app/login/actions";
import { initialActionState, type ActionState } from "@/lib/action-state";
import { NEXT_PARAM } from "@/lib/auth/next";
import { resetFavoritesStore } from "@/lib/favorites/store";
import { useT } from "@/lib/i18n/LangProvider";
import { resetIntakeStore } from "@/lib/intake/store";
import { resetSettingsStore } from "@/lib/settings/store";
import type { CredentialField } from "@/lib/auth/validation";
import { MIN_PASSWORD_LENGTH } from "@/lib/auth/validation";
import styles from "./LoginForm.module.css";

type Mode = "signIn" | "signUp";

const ACTIONS = { signIn, signUp };
const FORGOT_PASSWORD_PATH = "/login/forgot";
const SUBMIT_LABEL: Record<Mode, string> = { signIn: "Logi sisse", signUp: "Loo konto" };

// Login page form: one tab for logging in, one for creating an account.
// Checking the input and talking to Supabase happens in the Server Actions
// (src/app/login/actions.ts); this shows their messages next to the fields.
// `next` is the page the user tried to open (/login?next=/history); the
// actions check it and send the user there after logging in.
export default function LoginForm({ next }: { next?: string }) {
  const [mode, setMode] = useState<Mode>("signIn");
  const t = useT();

  // Everyone passes this page between users (after logging out, before
  // logging in), so the previous user's intakes are forgotten here.
  useEffect(() => {
    resetIntakeStore();
    resetSettingsStore();
    resetFavoritesStore();
  }, []);

  return (
    <>
      <div className={styles.modes}>
        {(Object.keys(SUBMIT_LABEL) as Mode[]).map((m) => (
          <button key={m} type="button" className={styles.mode} aria-pressed={mode === m} onClick={() => setMode(m)}>
            {t(SUBMIT_LABEL[m])}
          </button>
        ))}
      </div>
      {/* A new form per mode, so messages from the other tab do not linger. */}
      <CredentialsForm key={mode} mode={mode} next={next} />
    </>
  );
}

function CredentialsForm({ mode, next }: { mode: Mode; next?: string }) {
  const id = useId();
  const t = useT();
  const [state, formAction, pending] = useActionState<ActionState<CredentialField>, FormData>(
    ACTIONS[mode],
    initialActionState,
  );
  const errors = state.fieldErrors ?? {};
  // Controlled, because React clears uncontrolled fields after every submit
  // and the user should not retype the email after a wrong password.
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const field = (name: CredentialField) => ({
    id: `${id}-${name}`,
    name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${id}-${name}-error` : undefined,
  });
  const fieldError = (name: CredentialField) =>
    errors[name] ? (
      <p id={`${id}-${name}-error`} className={styles.error}>
        {t(errors[name])}
      </p>
    ) : null;

  return (
    <form className={styles.form} action={formAction} noValidate aria-label={t(SUBMIT_LABEL[mode])}>
      {next && <input type="hidden" name={NEXT_PARAM} value={next} />}
      <div>
        <label className={styles.label} htmlFor={`${id}-email`}>
          {t("E-post")}
        </label>
        <input
          {...field("email")}
          className={styles.input}
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="mari@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        {fieldError("email")}
      </div>

      <div>
        <label className={styles.label} htmlFor={`${id}-password`}>
          {t("Parool")}
        </label>
        <input
          {...field("password")}
          className={styles.input}
          type="password"
          autoComplete={mode === "signIn" ? "current-password" : "new-password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {fieldError("password")}
        {mode === "signUp" && !errors.password && (
          <p className={styles.hint}>{t("Vähemalt {n} märki.", { n: MIN_PASSWORD_LENGTH })}</p>
        )}
        {mode === "signIn" && (
          <Link className={styles.forgot} href={FORGOT_PASSWORD_PATH}>
            {t("Unustasid parooli?")}
          </Link>
        )}
      </div>

      {state.message && (
        <p className={state.ok ? styles.notice : styles.alert} role={state.ok ? "status" : "alert"}>
          {t(state.message)}
        </p>
      )}

      <button type="submit" className={styles.submit} disabled={pending}>
        {pending ? t("Oota…") : t(SUBMIT_LABEL[mode])}
      </button>
    </form>
  );
}
