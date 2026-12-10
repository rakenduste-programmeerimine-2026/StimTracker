import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { NAV_ITEMS } from "@/components/BottomNav";
import { parseDeleteConfirmation } from "@/lib/account/input";
import * as account from "@/lib/account/types";
import { authErrorMessage } from "@/lib/auth/errors";
import { loginNotice } from "@/lib/auth/notices";
import * as password from "@/lib/auth/password";
import { parseNewPassword, parseSignIn, parseSignUp } from "@/lib/auth/validation";
import * as favoriteErrors from "@/lib/favorites/errors";
import { FAVORITE_EXISTS, FAVORITES_FULL } from "@/lib/favorites/types";
import { EN } from "@/lib/i18n/en";
import { translate } from "@/lib/i18n/translate";
import { ZONE_TEXT } from "@/lib/intake/bodyZone";
import { INVALID_INPUT, parseNewIntake } from "@/lib/intake/input";
import { SUBSTANCE_LABEL } from "@/lib/intake/labels";
import { PRESET_GROUPS, PRESETS } from "@/lib/intake/presets";
import * as intakeResults from "@/lib/intake/results";
import { validateIntake } from "@/lib/intake/validation";
import * as settingsErrors from "@/lib/settings/errors";
import { parseSettingsForm } from "@/lib/settings/form";
import { INVALID_SETTINGS, parseSettings } from "@/lib/settings/input";

const english = (text: string) => translate("en", text);

// The error helpers log the raw error; keep the test output clean.
beforeAll(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterAll(() => {
  vi.restoreAllMocks();
});

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return path.endsWith(join("lib", "i18n")) ? [] : sourceFiles(path);
    return /\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name) ? [path] : [];
  });
}

function expectTranslated(texts: readonly string[]) {
  const missing = texts.filter((text) => english(text) === text);
  expect(missing).toEqual([]);
}

describe("English translations", () => {
  it("cover every t(\"…\") and <Translated> text in the code", () => {
    const texts = new Set<string>();
    for (const file of sourceFiles(join(process.cwd(), "src"))) {
      const code = readFileSync(file, "utf8");
      for (const m of code.matchAll(/\bt\(\s*"((?:[^"\\]|\\.)*)"/g)) texts.add(m[1]);
      for (const m of code.matchAll(/<Translated>([^<{]+)<\/Translated>/g)) texts.add(m[1].trim());
    }
    expect(texts.size).toBeGreaterThan(50);
    expect([...texts].filter((text) => !Object.hasOwn(EN, text))).toEqual([]);
  });

  it("cover names, zones, menu items, product groups and Estonian product names", () => {
    expectTranslated(Object.values(SUBSTANCE_LABEL));
    expectTranslated(Object.values(ZONE_TEXT));
    expectTranslated(NAV_ITEMS.map((item) => item.label));
    expectTranslated(Object.values(PRESET_GROUPS).flatMap((groups) => groups.map((g) => g.label)));
    // Brand names stay as they are; Estonian ones are translated.
    const estonianNames = PRESETS.map((p) => p.label).filter((label) =>
      /Kohv|tee|tugev|Muu|lühike|pikk/.test(label),
    );
    expect(estonianNames.length).toBeGreaterThan(0);
    expectTranslated(estonianNames);
  });

  it("cover the product sizes, except plain units", () => {
    const parts = [...new Set(PRESETS.flatMap((p) => p.size.split(" · ")))];
    const words = parts.filter((part) => !/^[\d.,]+ (ml|mg\/100 ml|mg\/g)$/.test(part));
    expectTranslated(words);
  });

  it("cover the server's messages", () => {
    const constants = [account, password, favoriteErrors, intakeResults, settingsErrors].flatMap((module) =>
      Object.values(module).filter((value): value is string => typeof value === "string"),
    );
    const messages = constants.filter((text) => /[a-zõäöü] /i.test(text));
    expect(messages.length).toBeGreaterThan(10);
    expectTranslated(messages);
    expectTranslated([FAVORITE_EXISTS, FAVORITES_FULL, INVALID_INPUT, INVALID_SETTINGS]);
    expectTranslated([
      account.dataDeletedMessage(1),
      account.dataDeletedMessage(7),
      intakeResults.intakeDbErrorMessage({ code: "23514", message: "check" }, "test"),
      ...[
        "invalid_credentials",
        "email_not_confirmed",
        "user_already_exists",
        "weak_password",
        "signup_disabled",
        "over_request_rate_limit",
        "over_email_send_rate_limit",
        "same_password",
        "reauthentication_needed",
        "session_not_found",
        "email_address_invalid",
        "email_address_not_authorized",
        "something_new",
      ].map((code) => authErrorMessage({ code, message: "x" }, "test")),
      loginNotice({ link: "expired" })!.message,
      loginNotice({ link: "invalid" })!.message,
      loginNotice({ account: "deleted" })!.message,
      "Konto on loodud. Ava e-postile saadetud link ja logi siis sisse.",
      "Ühendus serveriga katkes. Kontrolli internetiühendust ja proovi uuesti.",
    ]);
  });

  it("cover the form checks, with their numbers filled in", () => {
    const now = new Date(2026, 11, 10, 12, 0);
    const errors = [
      validateIntake({ substance: "", amountMg: "", takenAt: "", label: "" }, now),
      validateIntake({ substance: "caffeine", amountMg: "abc", takenAt: "nope", label: "x".repeat(61) }, now),
      validateIntake({ substance: "caffeine", amountMg: "0", takenAt: "2027-01-01T10:00", label: "" }, now),
      validateIntake({ substance: "caffeine", amountMg: "5000", takenAt: "2026-12-10T10:00", label: "" }, now),
      parseNewIntake({ amountMg: "x", takenAt: "x", label: 5 }, now),
      parseNewIntake({ amountMg: -1, takenAt: "x", label: "a\nb" }, now),
      parseSettingsForm({ caffeineLimitMg: "abc", nicotineLimitMg: "100000" }),
      parseSettings({ caffeineLimitMg: 1.5, nicotineLimitMg: 100000 }),
      parseSignIn({ email: "", password: "" }),
      parseSignUp({ email: "not-an-email", password: "short" }),
      parseSignUp({ email: "a@b.ee", password: "x".repeat(80) }),
      parseNewPassword({ password: "longenough", confirmPassword: "different" }),
      parseDeleteConfirmation({ confirm: "no" }),
    ].flatMap((result) =>
      typeof result === "object" && !result.ok ? Object.values(result.errors).filter((e): e is string => !!e) : [],
    );
    expect(errors.length).toBeGreaterThan(15);
    expectTranslated(errors);
  });
});

describe("translate", () => {
  it("leaves Estonian as it is", () => {
    expect(translate("et", "Võta tagasi")).toBe("Võta tagasi");
    expect(translate("et", "Lisatud: {name}, {mg}", { name: "Kohv", mg: "95 mg" })).toBe("Lisatud: Kohv, 95 mg");
  });

  it("translates and fills in values", () => {
    expect(english("Võta tagasi")).toBe("Undo");
    expect(translate("en", "Lisatud: {name}, {mg}", { name: "Coffee", mg: "95 mg" })).toBe("Added: Coffee, 95 mg");
  });

  it("matches messages that already have their numbers", () => {
    expect(english("Limiit peab olema 0–1000 mg.")).toBe("The limit must be 0–1000 mg.");
    expect(english("Kustutatud: 7 kirjet.")).toBe("Deleted: 7 entries.");
  });

  it("shows unknown texts, like a typed product name, as they are", () => {
    expect(english("Battery")).toBe("Battery");
    expect(english("constructor")).toBe("constructor");
    expect(english("Lisa piim")).toBe("Lisa piim");
  });
});
