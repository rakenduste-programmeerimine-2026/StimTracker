import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ActionState } from "@/lib/action-state";

type Action = (prev: ActionState, data: FormData) => Promise<ActionState>;
const actions = vi.hoisted(() => ({ requestPasswordReset: vi.fn<Action>(), updatePassword: vi.fn<Action>() }));
vi.mock("@/app/password/actions", () => actions);

import ForgotPasswordForm from "@/components/ForgotPasswordForm";

beforeEach(() => vi.clearAllMocks());
afterEach(cleanup);

async function send(email: string) {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText("E-post"), email);
  await user.click(screen.getByRole("button", { name: "Saada link" }));
}

describe("ForgotPasswordForm", () => {
  it("asks for a link to the typed address and says it was sent", async () => {
    actions.requestPasswordReset.mockResolvedValue({ ok: true, message: "Saatsime lingi." });
    render(<ForgotPasswordForm />);
    await send("mari@example.com");

    expect(actions.requestPasswordReset.mock.calls[0][1].get("email")).toBe("mari@example.com");
    expect((await screen.findByRole("status")).textContent).toBe("Saatsime lingi.");
    expect((screen.getByLabelText("E-post") as HTMLInputElement).value).toBe("mari@example.com");
  });

  it("shows the problem next to the field", async () => {
    actions.requestPasswordReset.mockResolvedValue({ ok: false, fieldErrors: { email: "Sisesta e-posti aadress." } });
    render(<ForgotPasswordForm />);
    await send("x");

    expect(await screen.findByText("Sisesta e-posti aadress.")).toBeTruthy();
    expect(screen.getByLabelText("E-post").getAttribute("aria-invalid")).toBe("true");
  });

  it("shows when the link could not be sent", async () => {
    actions.requestPasswordReset.mockResolvedValue({ ok: false, message: "Liiga palju katseid." });
    render(<ForgotPasswordForm />);
    await send("mari@example.com");

    expect((await screen.findByRole("alert")).textContent).toBe("Liiga palju katseid.");
  });
});
