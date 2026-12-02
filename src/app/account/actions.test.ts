import { beforeEach, describe, expect, it, vi } from "vitest";

// --- Mock: Supabase ---------------------------------------------------------

type Claims = { sub: string; email?: unknown };

const session = { claims: { sub: "user-1", email: "mari@example.com" } as Claims | null };
type AuthResult = { error: { code?: string; status?: number; message: string } | null };

const auth = {
  getClaims: vi.fn(async () => ({ data: session.claims ? { claims: session.claims } : null, error: null })),
  signOut: vi.fn<(options: unknown) => Promise<AuthResult>>(async () => ({ error: null })),
};
// Each supabase.from(...) query is recorded and, when awaited, resolves to
// the next result in `db.results`.
type DbResult = { error: { code?: string; message: string } | null; count?: number | null };
type Call = { method: string; args: unknown[] };
const db = { results: [] as DbResult[], queries: [] as Call[][] };

function query(table: string) {
  const calls: Call[] = [{ method: "from", args: [table] }];
  db.queries.push(calls);
  const chain: Record<string, unknown> = {};
  for (const method of ["delete", "update", "not"]) {
    chain[method] = (...args: unknown[]) => {
      calls.push({ method, args });
      return chain;
    };
  }
  chain.then = (resolve: (value: DbResult) => unknown) => resolve(db.results.shift() ?? { error: null, count: 0 });
  return chain;
}

vi.mock("@/lib/supabase/server", () => ({ createClient: async () => ({ auth, from: query }) }));

const revalidatePath = vi.fn();
vi.mock("next/cache", () => ({ revalidatePath: (...args: unknown[]) => revalidatePath(...args) }));

// Like Next.js, redirect() stops the action by throwing.
class Redirect extends Error {
  constructor(readonly to: string) {
    super(`redirect to ${to}`);
  }
}
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Redirect(to);
  },
}));

const { deleteMyData, getAccount, signOutEverywhere } = await import("@/app/account/actions");
const { initialActionState } = await import("@/lib/action-state");

function form(fields: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
}

async function redirectOf(promise: Promise<unknown>): Promise<string> {
  try {
    await promise;
  } catch (error) {
    if (error instanceof Redirect) return error.to;
    throw error;
  }
  throw new Error("expected a redirect");
}

beforeEach(() => {
  vi.clearAllMocks();
  db.results = [];
  db.queries = [];
  session.claims = { sub: "user-1", email: "mari@example.com" };
  vi.spyOn(console, "error").mockImplementation(() => {});
});

// --- Tests -------------------------------------------------------------------

describe("getAccount", () => {
  it("returns the e-mail of the signed-in user", async () => {
    expect(await getAccount()).toEqual({ ok: true, account: { email: "mari@example.com" } });
  });

  it("gives null when the token has no e-mail", async () => {
    session.claims = { sub: "user-1" };

    expect(await getAccount()).toEqual({ ok: true, account: { email: null } });
  });

  it("asks a signed-out user to sign in", async () => {
    session.claims = null;

    expect(await getAccount()).toEqual({ ok: false, message: "Logi sisse, et oma kontot näha." });
  });
});

describe("signOutEverywhere", () => {
  it("signs out every session and opens the login page", async () => {
    expect(await redirectOf(signOutEverywhere())).toBe("/login");
    expect(auth.signOut).toHaveBeenCalledWith({ scope: "global" });
    expect(revalidatePath).toHaveBeenCalledWith("/", "layout");
  });

  it("still opens the login page when Supabase fails, and logs why", async () => {
    auth.signOut.mockResolvedValueOnce({ error: { status: 500, message: "network error" } });

    expect(await redirectOf(signOutEverywhere())).toBe("/login");
    expect(console.error).toHaveBeenCalledWith("[auth] sign out everywhere failed", undefined, 500, "network error");
  });
});

describe("deleteMyData", () => {
  it("deletes the user's intakes and says how many", async () => {
    db.results.push({ error: null, count: 12 });

    const state = await deleteMyData(initialActionState, form({ confirm: "KUSTUTA" }));

    expect(state).toEqual({ ok: true, message: "Kustutatud: 12 kirjet ja päevalimiidid." });
    expect(db.queries[0]).toEqual([
      { method: "from", args: ["intakes"] },
      { method: "delete", args: [{ count: "exact" }] },
      { method: "not", args: ["id", "is", null] },
    ]);
  });

  it("clears the daily limits too", async () => {
    db.results.push({ error: null, count: 3 }, { error: null });

    await deleteMyData(initialActionState, form({ confirm: "KUSTUTA" }));

    expect(db.queries[1]).toEqual([
      { method: "from", args: ["user_settings"] },
      { method: "update", args: [{ caffeine_limit_mg: null, nicotine_limit_mg: null }] },
      { method: "not", args: ["user_id", "is", null] },
    ]);
  });

  it("reports a failure when the limits could not be cleared", async () => {
    db.results.push({ error: null, count: 3 }, { error: { code: "XX000", message: "internal error" } });

    const state = await deleteMyData(initialActionState, form({ confirm: "KUSTUTA" }));

    expect(state).toEqual({ ok: false, message: "Andmete kustutamine ebaõnnestus. Proovi uuesti." });
    expect(console.error).toHaveBeenCalledWith("[account] clear limits failed", "XX000", "internal error");
  });

  it("does not touch the limits when deleting the intakes failed", async () => {
    db.results.push({ error: { code: "XX000", message: "internal error" } });

    await deleteMyData(initialActionState, form({ confirm: "KUSTUTA" }));

    expect(db.queries).toHaveLength(1);
  });

  it("uses the singular for one intake", async () => {
    db.results.push({ error: null, count: 1 });

    expect((await deleteMyData(initialActionState, form({ confirm: "kustuta" }))).message).toBe(
      "Kustutatud: 1 kirje ja päevalimiidid.",
    );
  });

  it("deletes nothing without the confirmation word", async () => {
    const state = await deleteMyData(initialActionState, form({ confirm: "jah" }));

    expect(state).toEqual({ ok: false, fieldErrors: { confirm: "Kinnitamiseks kirjuta KUSTUTA." } });
    expect(auth.getClaims).not.toHaveBeenCalled();
    expect(db.queries).toHaveLength(0);
  });

  it("deletes nothing for a signed-out user", async () => {
    session.claims = null;

    const state = await deleteMyData(initialActionState, form({ confirm: "KUSTUTA" }));

    expect(state).toEqual({ ok: false, message: "Logi sisse, et oma kontot näha." });
    expect(db.queries).toHaveLength(0);
  });

  it("does not leak the database error", async () => {
    db.results.push({ error: { code: "XX000", message: "internal error at row 7" } });

    const state = await deleteMyData(initialActionState, form({ confirm: "KUSTUTA" }));

    expect(state).toEqual({ ok: false, message: "Andmete kustutamine ebaõnnestus. Proovi uuesti." });
    expect(console.error).toHaveBeenCalledWith("[account] delete intakes failed", "XX000", "internal error at row 7");
  });
});
