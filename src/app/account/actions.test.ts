import { beforeEach, describe, expect, it, vi } from "vitest";

// --- Mock: Supabase ---------------------------------------------------------

type Claims = { sub: string; email?: unknown };

const session = { claims: { sub: "user-1", email: "mari@example.com" } as Claims | null };
type AuthResult = { error: { code?: string; status?: number; message: string } | null };

const auth = {
  getClaims: vi.fn(async () => ({ data: session.claims ? { claims: session.claims } : null, error: null })),
  signOut: vi.fn<(options: unknown) => Promise<AuthResult>>(async () => ({ error: null })),
};
vi.mock("@/lib/supabase/server", () => ({ createClient: async () => ({ auth }) }));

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

const { getAccount, signOutEverywhere } = await import("@/app/account/actions");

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
