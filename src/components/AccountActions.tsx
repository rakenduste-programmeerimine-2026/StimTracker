"use client";

import { useActionState, useEffect, useId, useState } from "react";
import { deleteAccount, deleteMyData, getAccount, signOutEverywhere } from "@/app/account/actions";
import { initialActionState, type ActionState } from "@/lib/action-state";
import { DELETE_WORD, type DeleteField } from "@/lib/account/input";
import { resetIntakeStore } from "@/lib/intake/store";
import styles from "./SettingsView.module.css";

type DeleteAction = (prev: ActionState<DeleteField>, formData: FormData) => Promise<ActionState<DeleteField>>;
type Danger = "data" | "account" | null;

// "Konto" on the settings page, on top of Uku's account actions
// (src/app/account/actions.ts): who is signed in, sign out on every device,
// delete all data, or delete the account. Deleting asks for a typed word.
export default function AccountActions() {
  const id = useId();
  const [email, setEmail] = useState<string | null>(null);
  const [open, setOpen] = useState<Danger>(null);

  useEffect(() => {
    let active = true;
    getAccount()
      .then((result) => {
        if (active && result.ok) setEmail(result.account.email);
      })
      // Without it the section still works; the address is only shown for reassurance.
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className={styles.section} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className={styles.subtitle}>
        Konto
      </h2>
      {email && <p className={styles.lead}>Sisse logitud: {email}</p>}

      <div className={styles.stack}>
        <p className={styles.lead}>Kui jäid kuskil võõras seadmes sisse logituks, logi välja kõikjalt korraga.</p>
        <form action={signOutEverywhere}>
          <button type="submit" className={styles.secondary}>
            Logi kõikjalt välja
          </button>
        </form>
      </div>

      <div className={`${styles.stack} ${styles.gap}`}>
        {open === "data" ? (
          <ConfirmDelete
            action={deleteMyData}
            label="Kustuta kõik andmed"
            text="Kustutatakse kõik sinu kirjed. Konto ja päevalimiidid jäävad alles. Seda ei saa tagasi võtta."
            onCancel={() => setOpen(null)}
            onDeleted={() => {
              // The pages load the now empty list again.
              resetIntakeStore();
            }}
          />
        ) : open === "account" ? (
          <ConfirmDelete
            action={deleteAccount}
            label="Kustuta konto"
            text="Kustutatakse sinu konto koos kõigi kirjete ja päevalimiitidega. Seda ei saa tagasi võtta. Soovi korral laadi enne andmed alla."
            onCancel={() => setOpen(null)}
          />
        ) : (
          <div className={styles.row}>
            <button type="button" className={styles.dangerButton} onClick={() => setOpen("data")}>
              Kustuta kõik andmed
            </button>
            <button type="button" className={styles.dangerButton} onClick={() => setOpen("account")}>
              Kustuta konto
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

function ConfirmDelete({
  action,
  label,
  text,
  onCancel,
  onDeleted,
}: {
  action: DeleteAction;
  label: string;
  text: string;
  onCancel: () => void;
  onDeleted?: () => void;
}) {
  const id = useId();
  const [state, formAction, pending] = useActionState<ActionState<DeleteField>, FormData>(action, initialActionState);
  // Controlled, so the word stays if the server answers with an error.
  const [word, setWord] = useState("");
  const error = state.fieldErrors?.confirm;
  const confirmed = word.trim().toUpperCase() === DELETE_WORD;

  useEffect(() => {
    if (state.ok) {
      onDeleted?.();
      setWord("");
    }
    // Only when a new answer arrives.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  if (state.ok) {
    return (
      <p className={styles.saved} role="status">
        {state.message}
      </p>
    );
  }

  return (
    <form className={styles.dangerZone} action={formAction} noValidate aria-label={label}>
      <p className={styles.dangerText}>{text}</p>
      <div>
        <label className={styles.plainLabel} htmlFor={`${id}-confirm`}>
          Kirjuta kinnituseks {DELETE_WORD}
        </label>
        <input
          id={`${id}-confirm`}
          name="confirm"
          className={`${styles.input} ${styles.wide}`}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          value={word}
          onChange={(e) => setWord(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-confirm-error` : undefined}
        />
        {error && (
          <p id={`${id}-confirm-error`} className={styles.error}>
            {error}
          </p>
        )}
      </div>

      {state.message && (
        <p className={styles.alert} role="alert">
          {state.message}
        </p>
      )}

      <div className={styles.row}>
        <button type="submit" className={styles.confirmDanger} disabled={pending || !confirmed}>
          {pending ? "Kustutan…" : `${label} jäädavalt`}
        </button>
        <button type="button" className={styles.secondary} onClick={onCancel} disabled={pending}>
          Loobu
        </button>
      </div>
    </form>
  );
}
