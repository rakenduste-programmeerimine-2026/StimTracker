import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/app/login/actions", () => ({ signIn: vi.fn(), signUp: vi.fn() }));

import LoginPage from "./page";

afterEach(cleanup);

describe("LoginPage", () => {
  it("shows the logo next to the name without changing the heading's text", () => {
    render(<LoginPage />);
    const heading = screen.getByRole("heading", { level: 1, name: "StimTracker" });
    expect(heading.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
  });
});
