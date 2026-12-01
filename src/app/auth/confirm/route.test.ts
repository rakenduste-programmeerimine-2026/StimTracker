// @vitest-environment node
import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

// --- Mocks: Supabase Auth and Next.js ---------------------------------------

type AuthResult = { data?: unknown; error: { code?: string; status?: number; message: string } | null };

const auth = {
  verifyOtp: vi.fn<(params: unknown) => Promise<AuthResult>>(async () => ({ data: {}, error: null })),
};
vi.mock("@/lib/supabase/server", () => ({ createClient: async () => ({ auth }) }));

// Like Next.js, redirect() stops the handler by throwing.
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

const { GET } = await import("@/app/auth/confirm/route");

// --- Helpers -----------------------------------------------------------------

const HASH = "0123456789abcdef0123456789abcdef0123456789abcdef01234567";

async function follow(query: string): Promise<string> {
  try {
    await GET(new NextRequest(`http://localhost:3000/auth/confirm?${query}`));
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

// --- Tests -------------------------------------------------------------------

describe("GET /auth/confirm with a token hash", () => {
  it("confirms a new account and opens the Today page", async () => {
    expect(await follow(`token_hash=${HASH}&type=signup`)).toBe("/");
    expect(auth.verifyOtp).toHaveBeenCalledWith({ type: "signup", token_hash: HASH });
  });

  it("opens the new password form after a password reset link", async () => {
    expect(await follow(`token_hash=${HASH}&type=recovery`)).toBe("/settings#password");
  });

  it("ignores a destination written into the link", async () => {
    expect(await follow(`token_hash=${HASH}&type=signup&next=https://evil.example`)).toBe("/");
  });

  it("sends a malformed link back to the login page without asking Supabase", async () => {
    expect(await follow("token_hash=nope&type=signup")).toBe("/login?link=invalid");
    expect(await follow(`token_hash=${HASH}&type=invite`)).toBe("/login?link=invalid");
    expect(auth.verifyOtp).not.toHaveBeenCalled();
  });

  it("tells an expired link apart and logs why it failed", async () => {
    auth.verifyOtp.mockResolvedValueOnce({
      error: { code: "otp_expired", status: 403, message: "Email link is invalid or has expired" },
    });

    expect(await follow(`token_hash=${HASH}&type=signup`)).toBe("/login?link=expired");
    expect(console.error).toHaveBeenCalledWith(
      "[auth] confirm link failed",
      "otp_expired",
      403,
      "Email link is invalid or has expired",
    );
  });

  it("sends any other refused link back as invalid", async () => {
    auth.verifyOtp.mockResolvedValueOnce({ error: { status: 500, message: "database is down" } });

    expect(await follow(`token_hash=${HASH}&type=email_change`)).toBe("/login?link=invalid");
  });
});
