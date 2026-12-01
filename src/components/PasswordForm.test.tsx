import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ActionState } from "@/lib/action-state";
import { NEW_PASSWORD_PATH } from "@/lib/auth/confirm";

type Action = (prev: ActionState, data: FormData) => Promise<ActionState>;
const actions = vi.hoisted(() => ({ requestPasswordReset: vi.fn<Action>(), updatePassword: vi.fn<Action>() }));
vi.mock("@/app/password/actions", () => actions);

import PasswordForm, { PASSWORD_SECTION_ID } from "@/components/PasswordForm";

beforeEach(() => vi.clearAllMocks());
afterEach(cleanup);

async function change(password: string, repeat: string) {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText("Uus parool"), password);
  await user.type(screen.getByLabelText("Uus parool uuesti"), repeat);
  await user.click(screen.getByRole("button", { name: "Muuda parooli" }));
}

describe("PasswordForm", () => {
  it("is where the password reset link opens the settings page", () => {
    const { container } = render(<PasswordForm />);
    expect(NEW_PASSWORD_PATH).toBe(`/settings#${PASSWORD_SECTION_ID}`);
    expect(container.querySelector(`#${PASSWORD_SECTION_ID}`)).not.toBeNull();
  });

  it("sends both fields and empties them after the change", async () => {
    actions.updatePassword.mockResolvedValue({ ok: true, message: "Parool on muudetud." });
    render(<PasswordForm />);
    await change("uusparool1", "uusparool1");

    const data = actions.updatePassword.mock.calls[0][1];
    expect(data.get("password")).toBe("uusparool1");
    expect(data.get("confirmPassword")).toBe("uusparool1");
    expect((await screen.findByRole("status")).textContent).toBe("Parool on muudetud.");
    expect((screen.getByLabelText("Uus parool") as HTMLInputElement).value).toBe("");
    expect((screen.getByLabelText("Uus parool uuesti") as HTMLInputElement).value).toBe("");
  });

  it("keeps what was typed and points at the wrong field", async () => {
    actions.updatePassword.mockResolvedValue({ ok: false, fieldErrors: { confirmPassword: "Paroolid ei ole samad." } });
    render(<PasswordForm />);
    await change("uusparool1", "uusparool2");

    expect(await screen.findByText("Paroolid ei ole samad.")).toBeTruthy();
    expect(screen.getByLabelText("Uus parool uuesti").getAttribute("aria-invalid")).toBe("true");
    expect((screen.getByLabelText("Uus parool") as HTMLInputElement).value).toBe("uusparool1");
  });

  it("explains when the user must log in first", async () => {
    actions.updatePassword.mockResolvedValue({ ok: false, message: "Logi sisse, et parooli muuta." });
    render(<PasswordForm />);
    await change("uusparool1", "uusparool1");

    expect((await screen.findByRole("alert")).textContent).toBe("Logi sisse, et parooli muuta.");
  });
});
