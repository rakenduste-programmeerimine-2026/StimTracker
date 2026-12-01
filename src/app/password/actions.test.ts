import { beforeEach, describe, expect, it, vi } from "vitest";
import { initialActionState } from "@/lib/action-state";
import { RESET_LINK_SENT } from "@/lib/auth/password";

// --- Mock: Supabase Auth ----------------------------------------------------

type AuthResult = { data?: unknown; error: { code?: string; status?: number; message: string } | null };

const auth = {
  resetPasswordForEmail: vi.fn<(email: string) => Promise<AuthResult>>(async () => ({ data: {}, error: null })),
};
vi.mock("@/lib/supabase/server", () => ({ createClient: async () => ({ auth }) }));

const { requestPasswordReset } = await import("@/app/password/actions");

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
