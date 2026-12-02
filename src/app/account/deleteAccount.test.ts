import { beforeEach, describe, expect, it, vi } from "vitest";
import { initialActionState } from "@/lib/action-state";

// deleteAccount uses rpc(), which the other account tests do not mock.

type Result = { data?: unknown; error: { code?: string; status?: number; message: string } | null };

const auth = {
  getClaims: vi.fn(async (): Promise<Result> => ({ data: { claims: { sub: "user-1" } }, error: null })),
  signOut: vi.fn<(options?: unknown) => Promise<Result>>(async () => ({ error: null })),
};
const rpc = vi.fn<(name: string) => Promise<Result>>(async () => ({ data: null, error: null }));
vi.mock("@/lib/supabase/server", () => ({ createClient: async () => ({ auth, rpc }) }));

const revalidatePath = vi.fn();
vi.mock("next/cache", () => ({ revalidatePath: (...args: unknown[]) => revalidatePath(...args) }));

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

const { deleteAccount } = await import("@/app/account/actions");

function form(confirm: string): FormData {
  const data = new FormData();
  data.set("confirm", confirm);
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
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("deleteAccount", () => {
  it("deletes the account, clears the session and says so on the login page", async () => {
    expect(await redirectOf(deleteAccount(initialActionState, form("kustuta ")))).toBe("/login?account=deleted");
    expect(rpc).toHaveBeenCalledWith("delete_my_account");
    expect(auth.signOut).toHaveBeenCalledWith({ scope: "local" });
    expect(revalidatePath).toHaveBeenCalledWith("/", "layout");
  });

  it("does nothing without the typed word", async () => {
    const result = await deleteAccount(initialActionState, form("jah"));
    expect(result).toMatchObject({ ok: false, fieldErrors: { confirm: expect.stringContaining("KUSTUTA") } });
    expect(rpc).not.toHaveBeenCalled();
  });

  it("asks a signed-out user to log in", async () => {
    auth.getClaims.mockResolvedValueOnce({ data: null, error: null });
    const result = await deleteAccount(initialActionState, form("KUSTUTA"));
    expect(result).toMatchObject({ ok: false });
    expect(rpc).not.toHaveBeenCalled();
  });

  it("keeps the user signed in and says the data is safe when deleting fails", async () => {
    rpc.mockResolvedValueOnce({ error: { code: "42501", message: "permission denied for function" } });
    const result = await deleteAccount(initialActionState, form("KUSTUTA"));
    expect(result).toMatchObject({ ok: false, message: expect.stringContaining("Sinu andmed on alles") });
    expect(JSON.stringify(result)).not.toContain("permission denied");
    expect(auth.signOut).not.toHaveBeenCalled();
  });
});
