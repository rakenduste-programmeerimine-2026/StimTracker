import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { resetFakeFavorites } from "@/test/fakeFavoriteActions";
import type { FakeIntakeActions } from "@/test/fakeIntakeActions";
import { resetFakeIntakeActions } from "@/test/mockIntakeActions";

vi.mock("@/app/intake/actions", async () => (await import("@/test/mockIntakeActions")).mockedActions);
vi.mock("@/app/favorites/actions", async () => (await import("@/test/fakeFavoriteActions")).mockedFavoriteActions);

import QuickFavorites from "@/components/QuickFavorites";
import { resetFavoritesStore } from "@/lib/favorites/store";
import { resetIntakeStore } from "@/lib/intake/store";

let db: FakeIntakeActions;
const monster = { id: "a", substance: "caffeine" as const, amountMg: 160, label: "Monster", createdAt: "2026-12-01T10:00:00.000Z" };

beforeEach(() => {
  db = resetFakeIntakeActions();
  resetIntakeStore();
  resetFavoritesStore();
});
afterEach(cleanup);

describe("QuickFavorites", () => {
  it("logs a favorite from the Today page and confirms it", async () => {
    resetFakeFavorites([monster]);
    render(<QuickFavorites />);
    await userEvent.click(await screen.findByRole("button", { name: "Lisa Monster, 160 mg kofeiin" }));

    await waitFor(() => expect(db.rows).toMatchObject([{ substance: "caffeine", amountMg: 160, label: "Monster" }]));
    expect(screen.getByRole("status").textContent).toBe("Lisatud: Monster, 160 mg");
  });

  it("stays hidden without favorites", async () => {
    resetFakeFavorites();
    const { container } = render(<QuickFavorites />);
    await waitFor(() => expect(container.innerHTML).toBe(""));
    expect(screen.queryByRole("heading", { name: "Lisa lemmik" })).toBeNull();
  });
});
