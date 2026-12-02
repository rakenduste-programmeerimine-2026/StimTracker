import { describe, expect, it } from "vitest";
import { loginNotice } from "@/lib/auth/notices";

describe("loginNotice", () => {
  it("explains an expired e-mail link", () => {
    expect(loginNotice({ link: "expired" })?.message).toMatch(/aegunud/);
  });

  it("explains a broken e-mail link", () => {
    expect(loginNotice({ link: "invalid" })?.message).toMatch(/ei ole õige/);
  });

  it("shows nothing without a reason", () => {
    expect(loginNotice({})).toBeNull();
  });

  it("never shows text taken from the URL", () => {
    expect(loginNotice({ link: "Your account is locked, call +372..." })).toBeNull();
    expect(loginNotice({ link: "toString" })).toBeNull();
    expect(loginNotice({ link: ["expired", "invalid"] })).toBeNull();
  });

  it("confirms a deleted account", () => {
    expect(loginNotice({ account: "deleted" })?.message).toMatch(/kustutatud/);
    expect(loginNotice({ account: "hacked" })).toBeNull();
  });
});
