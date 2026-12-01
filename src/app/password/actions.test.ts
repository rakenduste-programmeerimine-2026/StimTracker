import { beforeEach, describe, expect, it, vi } from "vitest";
import { initialActionState } from "@/lib/action-state";
import { PASSWORD_CHANGED, PASSWORD_NEEDS_SIGN_IN, RESET_LINK_SENT } from "@/lib/auth/password";

// --- Mock: Supabase Auth ----------------------------------------------------

type AuthResult = { data?: unknown; error: { code?: string; status?: number; message: string } | null };

type ClaimsResult = { data: { claims: { sub: string } } | null; error: null };

const auth = {
  resetPasswordForEmail: vi.fn<(email: string) => Promise<AuthResult>>(async () => ({ data: {}, error: null })),
  getClaims: vi.fn(async (): Promise<ClaimsResult> => ({ data: { claims: { sub: "user-1" } }, error: null })),
  updateUser: vi.fn<(attributes: unknown) => Promise<AuthResult>>(async () => ({ data: {}, error: null })),
  signOut: vi.fn<(options: unknown) => Promise<AuthResult>>(async () => ({ error: null })),
};
vi.mock("@/lib/supabase/server", () => ({ createClient: async () => ({ auth }) }));

const { requestPasswordReset, updatePassword } = await import("@/app/password/actions");

// --- Helpers -----------------------------------------------------------------

function form(fields: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

// --- Tests -------------------------------------------------------------------

describe("requestPasswordReset", () => {
  it("asks Supabase to e-mail a link to the cleaned-up address", async () => {
    const state = await requestPasswordReset(initialActionState, form({ email: " Mari@Example.com " }));

    expect(state).toEqual({ ok: true, message: RESET_LINK_SENT });
    expect(auth.resetPasswordForEmail).toHaveBeenCalledWith("mari@example.com");
  });

  it("does not say whether the account exists", () => {
    expect(RESET_LINK_SENT).toMatch(/^Kui selle e-postiga konto on olemas/);
  });

  it("returns field errors without calling Supabase", async () => {
    const state = await requestPasswordReset(initialActionState, form({ email: "mari@" }));

    expect(state).toEqual({ ok: false, fieldErrors: { email: "E-posti aadress ei ole õiges vormingus." } });
    expect(auth.resetPasswordForEmail).not.toHaveBeenCalled();
  });

  it("says when too many links were asked for", async () => {
    auth.resetPasswordForEmail.mockResolvedValueOnce({
      error: { code: "over_email_send_rate_limit", status: 429, message: "Email rate limit exceeded" },
    });

    const state = await requestPasswordReset(initialActionState, form({ email: "mari@example.com" }));

    expect(state).toEqual({ ok: false, message: "Liiga palju kirju saadetud. Proovi mõne minuti pärast uuesti." });
  });
});

describe("updatePassword", () => {
  const strong = "correct horse";

  it("sets the new password for the signed-in user", async () => {
    const state = await updatePassword(initialActionState, form({ password: strong, confirmPassword: strong }));

    expect(state).toEqual({ ok: true, message: PASSWORD_CHANGED });
    expect(auth.updateUser).toHaveBeenCalledWith({ password: strong });
  });

  it("returns field errors without calling Supabase", async () => {
    const state = await updatePassword(initialActionState, form({ password: strong, confirmPassword: "typo" }));

    expect(state).toEqual({ ok: false, fieldErrors: { confirmPassword: "Paroolid ei ole samad." } });
    expect(auth.getClaims).not.toHaveBeenCalled();
    expect(auth.updateUser).not.toHaveBeenCalled();
  });

  it("asks a signed-out user to sign in or ask for a new link", async () => {
    auth.getClaims.mockResolvedValueOnce({ data: null, error: null });

    const state = await updatePassword(initialActionState, form({ password: strong, confirmPassword: strong }));

    expect(state).toEqual({ ok: false, message: PASSWORD_NEEDS_SIGN_IN });
    expect(auth.updateUser).not.toHaveBeenCalled();
  });

  it("explains when the new password is the old one", async () => {
    auth.updateUser.mockResolvedValueOnce({
      error: { code: "same_password", status: 422, message: "New password should be different from the old password." },
    });

    const state = await updatePassword(initialActionState, form({ password: strong, confirmPassword: strong }));

    expect(state).toEqual({ ok: false, message: "Uus parool peab olema vanast erinev." });
  });

  it("signs out the other devices after the change", async () => {
    await updatePassword(initialActionState, form({ password: strong, confirmPassword: strong }));

    expect(auth.signOut).toHaveBeenCalledWith({ scope: "others" });
  });

  it("does not sign out anywhere when the change failed", async () => {
    auth.updateUser.mockResolvedValueOnce({ error: { status: 500, message: "database is down" } });

    await updatePassword(initialActionState, form({ password: strong, confirmPassword: strong }));

    expect(auth.signOut).not.toHaveBeenCalled();
  });

  it("still reports success when signing out the others fails", async () => {
    auth.signOut.mockResolvedValueOnce({ error: { status: 500, message: "network error" } });

    const state = await updatePassword(initialActionState, form({ password: strong, confirmPassword: strong }));

    expect(state).toEqual({ ok: true, message: PASSWORD_CHANGED });
    expect(console.error).toHaveBeenCalledWith("[auth] sign out other devices failed", undefined, 500, "network error");
  });
});
