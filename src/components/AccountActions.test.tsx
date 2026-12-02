import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ActionState } from "@/lib/action-state";

type Action = (prev: ActionState<"confirm">, data: FormData) => Promise<ActionState<"confirm">>;
const actions = vi.hoisted(() => ({
  getAccount: vi.fn(async () => ({ ok: true as const, account: { email: "mari@example.com" as string | null } })),
  signOutEverywhere: vi.fn(async () => {}),
  deleteMyData: vi.fn<Action>(),
  deleteAccount: vi.fn<Action>(),
}));
vi.mock("@/app/account/actions", () => actions);
const stores = vi.hoisted(() => ({ resetIntakeStore: vi.fn() }));
vi.mock("@/lib/intake/store", () => ({ resetIntakeStore: stores.resetIntakeStore }));

import AccountActions from "@/components/AccountActions";

beforeEach(() => vi.clearAllMocks());
afterEach(cleanup);

async function openAndType(button: string, word: string) {
  const user = userEvent.setup();
  render(<AccountActions />);
  await user.click(screen.getByRole("button", { name: button }));
  await user.type(screen.getByLabelText("Kirjuta kinnituseks KUSTUTA"), word);
  return user;
}

describe("AccountActions", () => {
  it("shows who is signed in", async () => {
    render(<AccountActions />);
    expect(await screen.findByText("Sisse logitud: mari@example.com")).toBeTruthy();
  });

  it("signs out on every device", async () => {
    render(<AccountActions />);
    await userEvent.click(screen.getByRole("button", { name: "Logi kõikjalt välja" }));
    expect(actions.signOutEverywhere).toHaveBeenCalled();
  });

  it("deletes all intakes only after the typed word, then reloads the list", async () => {
    actions.deleteMyData.mockResolvedValue({ ok: true, message: "Kustutatud: 3 kirjet." });
    const user = await openAndType("Kustuta kõik andmed", "kustut");
    const submit = screen.getByRole("button", { name: "Kustuta kõik andmed jäädavalt" });
    expect(submit).toHaveProperty("disabled", true);

    await user.type(screen.getByLabelText("Kirjuta kinnituseks KUSTUTA"), "a");
    await user.click(submit);

    expect((await screen.findByRole("status")).textContent).toBe("Kustutatud: 3 kirjet.");
    expect(actions.deleteMyData.mock.calls[0][1].get("confirm")).toBe("kustuta");
    expect(stores.resetIntakeStore).toHaveBeenCalled();
    expect(actions.deleteAccount).not.toHaveBeenCalled();
  });

  it("deletes the account with its own confirmation", async () => {
    actions.deleteAccount.mockResolvedValue({ ok: false, message: "Kontot ei õnnestunud kustutada. Sinu andmed on alles." });
    const user = await openAndType("Kustuta konto", "KUSTUTA");
    await user.click(screen.getByRole("button", { name: "Kustuta konto jäädavalt" }));

    expect((await screen.findByRole("alert")).textContent).toMatch(/Sinu andmed on alles/);
    expect(actions.deleteAccount).toHaveBeenCalled();
    expect((screen.getByLabelText("Kirjuta kinnituseks KUSTUTA") as HTMLInputElement).value).toBe("KUSTUTA");
  });

  it("can be cancelled", async () => {
    const user = await openAndType("Kustuta konto", "KUSTUTA");
    await user.click(screen.getByRole("button", { name: "Loobu" }));
    expect(screen.queryByLabelText("Kirjuta kinnituseks KUSTUTA")).toBeNull();
    expect(actions.deleteAccount).not.toHaveBeenCalled();
  });
});
