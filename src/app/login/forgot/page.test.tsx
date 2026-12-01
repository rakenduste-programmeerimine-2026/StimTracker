import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { redirectFor } from "@/lib/auth/routes";

vi.mock("@/app/password/actions", () => ({ requestPasswordReset: vi.fn(), updatePassword: vi.fn() }));

import ForgotPasswordPage from "./page";

afterEach(cleanup);

describe("ForgotPasswordPage", () => {
  it("can be opened without logging in, because it is under /login", () => {
    expect(redirectFor({ pathname: "/login/forgot", signedIn: false, isServerAction: false })).toBeNull();
  });

  it("asks for the e-mail and leads back to the login page", () => {
    render(<ForgotPasswordPage />);
    expect(screen.getByRole("heading", { level: 1, name: "Unustasid parooli?" })).toBeTruthy();
    expect(screen.getByLabelText("E-post")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Tagasi sisselogimisele" }).getAttribute("href")).toBe("/login");
  });
});
