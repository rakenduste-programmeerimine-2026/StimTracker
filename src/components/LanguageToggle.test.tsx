import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const refresh = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));
vi.mock("@/app/intake/actions", async () => (await import("@/test/mockIntakeActions")).mockedActions);

import LanguageToggle from "@/components/LanguageToggle";
import TodayView from "@/components/TodayView";
import { LANG_COOKIE } from "@/lib/i18n/lang";
import { LangProvider } from "@/lib/i18n/LangProvider";
import type { Intake } from "@/lib/intake/types";

beforeEach(() => {
  document.cookie = `${LANG_COOKIE}=; max-age=0; path=/`;
  refresh.mockClear();
});
afterEach(cleanup);

const now = new Date(2026, 10, 25, 15, 0);
const coffee: Intake = {
  id: "c1",
  substance: "caffeine",
  amountMg: 95,
  takenAt: new Date(2026, 10, 25, 14, 0).toISOString(),
  label: "Kohv",
};

describe("LanguageToggle", () => {
  it("shows the current language's flag and switches to English and back", async () => {
    render(
      <LangProvider initialLang="et">
        <LanguageToggle />
        <TodayView intakes={[coffee]} now={now} />
      </LangProvider>,
    );
    expect(document.querySelector("[data-flag=et]")).toBeTruthy();
    expect(screen.getByRole("heading", { level: 1, name: "Täna" })).toBeTruthy();

    await userEvent.click(screen.getByRole("button", { name: "Switch to English" }));
    expect(document.cookie).toContain(`${LANG_COOKIE}=en`);
    expect(document.documentElement.lang).toBe("en");
    expect(refresh).toHaveBeenCalled();
    expect(document.querySelector("[data-flag=en]")).toBeTruthy();
    expect(screen.getByRole("heading", { level: 1, name: "Today" })).toBeTruthy();

    await userEvent.click(screen.getByRole("button", { name: "Vaheta eesti keelele" }));
    expect(document.cookie).toContain(`${LANG_COOKIE}=et`);
    expect(screen.getByRole("heading", { level: 1, name: "Täna" })).toBeTruthy();
  });
});

describe("Today page in English", () => {
  it("translates labels, product names and dates", () => {
    render(
      <LangProvider initialLang="en">
        <TodayView intakes={[coffee]} now={now} />
      </LangProvider>,
    );
    expect(screen.getByRole("article", { name: "Caffeine" })).toBeTruthy();
    expect(screen.getByRole("meter", { name: "Caffeine in the body now" })).toBeTruthy();
    expect(screen.getAllByText("In body").length).toBe(2);
    expect(screen.getByText("Wednesday 25 November")).toBeTruthy();
    expect(screen.queryByText(/Kehas|täna kokku/)).toBeNull();
  });
});
