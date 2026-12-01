import { describe, expect, it } from "vitest";
import { confirmDestination, linkFailedPath, parseConfirmLink } from "@/lib/auth/confirm";

const HASH = "0123456789abcdef0123456789abcdef0123456789abcdef01234567";

function params(query: string) {
  return new URLSearchParams(query);
}

describe("parseConfirmLink", () => {
  it("reads the token hash and type from the link", () => {
    expect(parseConfirmLink(params(`token_hash=${HASH}&type=signup`))).toEqual({
      kind: "otp",
      tokenHash: HASH,
      type: "signup",
    });
  });

  it("accepts the link types the app sends", () => {
    for (const type of ["signup", "email", "recovery", "email_change"]) {
      expect(parseConfirmLink(params(`token_hash=${HASH}&type=${type}`))?.type).toBe(type);
    }
  });

  it("accepts PKCE token hashes", () => {
    expect(parseConfirmLink(params(`token_hash=pkce_${HASH}&type=signup`))).not.toBeNull();
  });

  it("refuses link types the app does not use", () => {
    for (const type of ["invite", "magiclink", "sms", ""]) {
      expect(parseConfirmLink(params(`token_hash=${HASH}&type=${type}`))).toBeNull();
    }
  });

  it("refuses a missing or malformed token hash", () => {
    expect(parseConfirmLink(params("type=signup"))).toBeNull();
    expect(parseConfirmLink(params("token_hash=short&type=signup"))).toBeNull();
    expect(parseConfirmLink(params(`token_hash=${HASH}%27%20or%201=1&type=signup`))).toBeNull();
    expect(parseConfirmLink(params(`token_hash=${"a".repeat(300)}&type=signup`))).toBeNull();
  });
});

describe("confirmDestination", () => {
  it("sends a password reset link to the new password form", () => {
    expect(confirmDestination("recovery")).toBe("/settings#password");
  });

  it("sends every other link to the Today page", () => {
    for (const type of ["signup", "email", "email_change"] as const) {
      expect(confirmDestination(type)).toBe("/");
    }
  });
});

describe("linkFailedPath", () => {
  it("says expired for links that were valid once", () => {
    expect(linkFailedPath({ code: "otp_expired" })).toBe("/login?link=expired");
    expect(linkFailedPath({ code: "flow_state_expired" })).toBe("/login?link=expired");
  });

  it("says invalid for everything else", () => {
    expect(linkFailedPath({ code: "bad_jwt" })).toBe("/login?link=invalid");
    expect(linkFailedPath({})).toBe("/login?link=invalid");
  });
});
