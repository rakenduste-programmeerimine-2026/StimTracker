import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/app/login/actions", () => ({ signIn: vi.fn(), signUp: vi.fn() }));

import LoginPage from "./page";

afterEach(cleanup);

async function renderPage(params: Record<string, string> = {}) {
  render(await LoginPage({ searchParams: Promise.resolve(params) }));
}

describe("LoginPage", () => {
  it("shows the logo next to the name without changing the heading's text", async () => {
    await renderPage();
    const heading = screen.getByRole("heading", { level: 1, name: "StimTracker" });
    expect(heading.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
  });

  it("explains an expired e-mail link", async () => {
    await renderPage({ link: "expired" });
    expect(screen.getByRole("status").textContent).toMatch(/aegunud/);
  });

  it("shows no notice for an unknown reason in the URL", async () => {
    await renderPage({ link: "<b>hacked</b>" });
    expect(screen.queryByRole("status")).toBeNull();
  });
});
