import { useEffect, useSyncExternalStore } from "react";
import { addIntake as saveIntake, deleteIntake, listIntakePage, listIntakes } from "@/app/intake/actions";
import type { IntakeCursor } from "@/lib/intake/page";
import { clearRecentPicks } from "@/lib/intake/recent";
import { NOT_FOUND, type Failure } from "@/lib/intake/results";
import { startOfRecentIntakes } from "@/lib/intake/today";
import type { Intake, NewIntake } from "@/lib/intake/types";

// The signed-in user's intakes since yesterday's midnight, kept in memory for
// the pages. Yesterday's are needed because they can still be in the body
// today (see summarizeToday); the pages show today's.
// Reading and writing goes through the backend's Server Actions
// (src/app/intake/actions.ts); they talk to Supabase and return Estonian
// messages, which are shown as they are.
//
// Adding and removing are optimistic: the screen changes at once and the
// change is taken back with a message if the server refuses it.

export type IntakeState = {
  status: "idle" | "loading" | "ready" | "error";
  intakes: readonly Intake[];
  error: string | null;
  // Older intakes for the history page, loaded a page at a time (loadOlder).
  older: OlderState;
};

export type OlderState = {
  status: "idle" | "loading" | "error";
  intakes: readonly Intake[];
  // False once the first intake ever is loaded.
  hasMore: boolean;
  // Where the next page starts (from listIntakePage); null before the first page.
  next: IntakeCursor | null;
  error: string | null;
};

const NO_OLDER: OlderState = { status: "idle", intakes: [], hasMore: true, next: null, error: null };

// The largest id there is. With it, the first page of older intakes starts
// right at the recent ones' midnight: everything before it, plus anything at
// exactly midnight (shown once, see groupByDay).
const LAST_ID = "ffffffff-ffff-ffff-ffff-ffffffffffff";
const INITIAL: IntakeState = { status: "idle", intakes: [], error: null, older: NO_OLDER };
// Shown when the request does not reach the server at all.
export const OFFLINE_MESSAGE = "Ühendus serveriga katkes. Kontrolli internetiühendust ja proovi uuesti.";
// The server allows a dose up to a minute in the future (phone clocks).
const CLOCK_SLACK_MS = 60 * 1000;

let state: IntakeState = INITIAL;
let loadRequest = 0;
const listeners = new Set<() => void>();

function setState(patch: Partial<IntakeState>) {
  state = { ...state, ...patch };
  listeners.forEach((listener) => listener());
}

function byNewest(a: Intake, b: Intake) {
  return b.takenAt.localeCompare(a.takenAt);
}

// The most specific message from a failed action: a field error if there
// is one (e.g. "Kogus peab olema suurem kui 0."), otherwise the general one.
function failureMessage(result: Failure): string {
  const fieldMessage = result.fieldErrors && Object.values(result.fieldErrors).find(Boolean);
  return fieldMessage ?? result.message;
}

export function getIntakeState(): IntakeState {
  return state;
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function isPending(id: string): boolean {
  return id.startsWith("pending-");
}

// Loads the intakes since yesterday's midnight. Midnight is the user's own,
// so the browser sends the range (the server runs in UTC).
export async function loadIntakes(now: Date = new Date()): Promise<void> {
  const request = ++loadRequest;
  setState({ status: state.status === "ready" ? "ready" : "loading" });

  let result;
  try {
    result = await listIntakes(
      startOfRecentIntakes(now).toISOString(),
      new Date(now.getTime() + CLOCK_SLACK_MS).toISOString(),
    );
  } catch {
    result = { ok: false as const, message: OFFLINE_MESSAGE };
  }

  // A newer load started meanwhile (e.g. after switching tabs): keep that one.
  if (request !== loadRequest) return;

  if (!result.ok) {
    setState({ status: "error", error: failureMessage(result) });
    return;
  }
  // Keep intakes that are still being saved; the list does not have them yet.
  const pending = state.intakes.filter((i) => isPending(i.id));
  setState({ status: "ready", intakes: [...result.intakes, ...pending].sort(byNewest), error: null });
}

// Saves a new intake. Returns the saved intake (with its id, for undo), or
// null if saving failed; the error banner then says why.
export async function addIntake(input: NewIntake): Promise<Intake | null> {
  const tempId = `pending-${crypto.randomUUID()}`;
  setState({ intakes: [...state.intakes, { ...input, id: tempId }].sort(byNewest), error: null });

  let result;
  try {
    result = await saveIntake(input);
  } catch {
    result = { ok: false as const, message: OFFLINE_MESSAGE };
  }

  if (!result.ok) {
    setState({ intakes: state.intakes.filter((i) => i.id !== tempId), error: failureMessage(result) });
    return null;
  }
  const saved = result.intake;
  setState({ intakes: state.intakes.map((i) => (i.id === tempId ? saved : i)) });
  return saved;
}

// Loads the next page of the history through the backend's listIntakePage:
// intakes from before the ones already loaded. The first page starts where
// the recent intakes (loadIntakes) end.
export async function loadOlder(now: Date = new Date()): Promise<void> {
  const older = state.older;
  if (older.status === "loading" || !older.hasMore) return;
  const before = older.next ?? { takenAt: startOfRecentIntakes(now).toISOString(), id: LAST_ID };
  setOlder({ status: "loading", error: null });

  let result;
  try {
    result = await listIntakePage({ before });
  } catch {
    result = { ok: false as const, message: OFFLINE_MESSAGE };
  }

  if (!result.ok) {
    setOlder({ status: "error", error: failureMessage(result) });
    return;
  }
  setOlder({
    status: "idle",
    intakes: [...state.older.intakes, ...result.intakes],
    hasMore: result.next !== null,
    next: result.next,
  });
}

function setOlder(patch: Partial<OlderState>) {
  setState({ older: { ...state.older, ...patch } });
}

// Deletes an intake, recent or older. Returns false if the server refused.
export async function removeIntake(id: string): Promise<boolean> {
  // Still being saved: it has no database id yet.
  if (isPending(id)) return false;
  if (state.older.intakes.some((i) => i.id === id)) return removeOlder(id);
  const removed = state.intakes.find((i) => i.id === id);
  if (!removed) return true;
  setState({ intakes: state.intakes.filter((i) => i.id !== id), error: null });

  let result;
  try {
    result = await deleteIntake(id);
  } catch {
    result = { ok: false as const, message: OFFLINE_MESSAGE };
  }

  // Already gone (e.g. deleted on another device): that is what the user wanted.
  if (result.ok || result.message === NOT_FOUND) return true;

  setState({ intakes: [...state.intakes, removed].sort(byNewest), error: failureMessage(result) });
  return false;
}

async function removeOlder(id: string): Promise<boolean> {
  const removed = state.older.intakes.find((i) => i.id === id)!;
  setOlder({ intakes: state.older.intakes.filter((i) => i.id !== id) });
  setState({ error: null });

  let result;
  try {
    result = await deleteIntake(id);
  } catch {
    result = { ok: false as const, message: OFFLINE_MESSAGE };
  }
  if (result.ok || result.message === NOT_FOUND) return true;

  setOlder({ intakes: [...state.older.intakes, removed].sort(byNewest) });
  setState({ error: failureMessage(result) });
  return false;
}

export function dismissIntakeError(): void {
  setState({ error: null });
}

// Forget everything, so the next user who logs in on this device starts clean.
// This includes the recent amounts kept in this browser (src/lib/intake/recent.ts).
export function resetIntakeStore(): void {
  clearRecentPicks();
  state = INITIAL;
  loadRequest++;
  listeners.forEach((listener) => listener());
}

// Today's intakes. Loads them on first use and again when the user comes
// back to the tab, so changes from another device show up.
export function useIntakes(): IntakeState {
  const current = useSyncExternalStore(subscribe, getIntakeState, () => INITIAL);

  useEffect(() => {
    if (getIntakeState().status === "idle") void loadIntakes();
    const onVisible = () => {
      if (document.visibilityState === "visible") void loadIntakes();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, []);

  return current;
}
