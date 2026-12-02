import { beforeEach, describe, expect, it, vi } from "vitest";

// --- Mock: Supabase ---------------------------------------------------------

type Claims = { sub: string; email?: unknown };

const session = { claims: { sub: "user-1", email: "mari@example.com" } as Claims | null };
const auth = {
  getClaims: vi.fn(async () => ({ data: session.claims ? { claims: session.claims } : null, error: null })),
};
vi.mock("@/lib/supabase/server", () => ({ createClient: async () => ({ auth }) }));

const { getAccount } = await import("@/app/account/actions");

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
