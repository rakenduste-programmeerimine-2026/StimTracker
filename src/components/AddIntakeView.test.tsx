import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { FakeIntakeActions } from "@/test/fakeIntakeActions";
import { resetFakeIntakeActions } from "@/test/mockIntakeActions";

vi.mock("@/app/intake/actions", async () => (await import("@/test/mockIntakeActions")).mockedActions);
vi.mock("@/app/favorites/actions", async () => (await import("@/test/fakeFavoriteActions")).mockedFavoriteActions);

import AddIntakeView from "@/components/AddIntakeView";
import { resetFavoritesStore } from "@/lib/favorites/store";
import { resetIntakeStore } from "@/lib/intake/store";
import { favoritesDb, resetFakeFavorites } from "@/test/fakeFavoriteActions";

let db: FakeIntakeActions;

beforeEach(() => {
  db = resetFakeIntakeActions();
  resetIntakeStore();
  resetFakeFavorites();
  resetFavoritesStore();
});
afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

describe("AddIntakeView", () => {
  it("saves a preset with one tap and confirms it", async () => {
    render(<AddIntakeView />);
    await userEvent.click(screen.getByRole("button", { name: "Lisa Marlboro, 1 mg" }));

    await waitFor(() => expect(screen.getByRole("status").textContent).toContain("Lisatud: Marlboro, 1 mg"));
    expect(db.rows).toMatchObject([{ substance: "nicotine", amountMg: 1, label: "Marlboro" }]);
  });

  it("undoes the last added intake on the server", async () => {
    render(<AddIntakeView />);
    await userEvent.click(screen.getByRole("button", { name: "Lisa Kohv, 95 mg" }));
    await userEvent.click(await screen.findByRole("button", { name: "Võta tagasi" }));

    await waitFor(() => expect(db.rows).toEqual([]));
    expect(screen.getByRole("status").textContent).toBe("");
  });

  it("saves an intake from the manual form", async () => {
    render(<AddIntakeView />);
    await userEvent.click(screen.getByRole("button", { name: "Muu kogus või aeg" }));
    await userEvent.type(screen.getByLabelText("Kogus (mg)"), "200");
    await userEvent.click(screen.getByRole("button", { name: "Lisa" }));

    await waitFor(() => expect(db.rows).toMatchObject([{ substance: "caffeine", amountMg: 200, label: "Kofeiin" }]));
  });

  it("shows no confirmation when saving fails", async () => {
    db.failNext("throw");
    render(<AddIntakeView />);
    await userEvent.click(screen.getByRole("button", { name: "Lisa Marlboro, 1 mg" }));

    await waitFor(() => expect(db.rows).toEqual([]));
    expect(screen.getByRole("status").textContent).toBe("");
  });

  it("offers a hand-made amount again with one tap", async () => {
    render(<AddIntakeView />);
    await userEvent.click(screen.getByRole("button", { name: "Muu kogus või aeg" }));
    await userEvent.type(screen.getByLabelText("Kogus (mg)"), "160");
    await userEvent.click(screen.getByRole("button", { name: "Lisa" }));

    const again = await screen.findByRole("button", { name: "Lisa uuesti Kofeiin, 160 mg kofeiin" });
    await userEvent.click(again);
    await waitFor(() => expect(db.rows).toHaveLength(2));
    expect(db.rows[1]).toMatchObject({ substance: "caffeine", amountMg: 160 });
  });

  it("does not repeat presets among the recent amounts", async () => {
    render(<AddIntakeView />);
    await userEvent.click(screen.getByRole("button", { name: "Lisa Kohv, 95 mg" }));
    await screen.findByText(/Lisatud: Kohv/);
    expect(screen.queryByRole("region", { name: "Viimati lisatud" })).toBeNull();
  });

  it("shows recent amounts saved earlier on this device", async () => {
    window.localStorage.setItem("stimtracker.recent", JSON.stringify([{ substance: "nicotine", amountMg: 11, label: "Garant Extreme" }]));
    render(<AddIntakeView />);
    expect(await screen.findByRole("button", { name: "Lisa uuesti Garant Extreme, 11 mg nikotiin" })).toBeTruthy();
  });

  it("logs a favorite as an intake at the current time", async () => {
    resetFakeFavorites([{ id: "a", substance: "caffeine", amountMg: 160, label: "Battery", createdAt: "2026-12-01T10:00:00.000Z" }]);
    render(<AddIntakeView />);
    await userEvent.click(await screen.findByRole("button", { name: "Lisa Battery, 160 mg kofeiin" }));

    await waitFor(() => expect(db.rows).toMatchObject([{ substance: "caffeine", amountMg: 160, label: "Battery" }]));
    expect(Math.abs(Date.parse(db.rows[0].takenAt) - Date.now())).toBeLessThan(60_000);
  });

  it("keeps the amount just added as a favorite with the star", async () => {
    const user = userEvent.setup();
    render(<AddIntakeView />);
    await user.click(screen.getByRole("button", { name: "Lisa Kohv, 95 mg" }));
    const toast = screen.getByRole("status");
    await user.click(await within(toast).findByRole("button", { name: "Lisa lemmikuks: Kohv, 95 mg" }));

    await waitFor(() => expect(favoritesDb.rows).toMatchObject([{ substance: "caffeine", amountMg: 95, label: "Kohv" }]));
    const star = within(toast).getByRole("button", { name: "Eemalda lemmikutest: Kohv, 95 mg" });
    expect(star.getAttribute("aria-pressed")).toBe("true");
    expect(await screen.findByRole("button", { name: "Lisa Kohv, 95 mg kofeiin" })).toBeTruthy();
  });

  it("stars a recent amount and unstars it again", async () => {
    window.localStorage.setItem("stimtracker.recent", JSON.stringify([{ substance: "nicotine", amountMg: 11, label: "Garant Extreme" }]));
    const user = userEvent.setup();
    render(<AddIntakeView />);

    await user.click(await screen.findByRole("button", { name: "Lisa lemmikuks: Garant Extreme, 11 mg" }));
    await waitFor(() => expect(favoritesDb.rows).toHaveLength(1));

    await user.click(screen.getByRole("button", { name: "Eemalda lemmikutest: Garant Extreme, 11 mg" }));
    await waitFor(() => expect(favoritesDb.rows).toEqual([]));
  });

  it("stars a product card straight away, without adding it", async () => {
    const user = userEvent.setup();
    render(<AddIntakeView />);
    await screen.findByText(/Vajuta toote juures tähte/);

    await user.click(screen.getByRole("button", { name: "Lisa lemmikuks: Red Bull, 80 mg" }));
    await waitFor(() => expect(favoritesDb.rows).toMatchObject([{ substance: "caffeine", amountMg: 80, label: "Red Bull" }]));
    expect(db.rows).toEqual([]);
    expect(await screen.findByRole("button", { name: "Lisa Red Bull, 80 mg kofeiin" })).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "Eemalda lemmikutest: Red Bull, 80 mg" }));
    await waitFor(() => expect(favoritesDb.rows).toEqual([]));
  });

  it("shows why a favorite could not be saved", async () => {
    window.localStorage.setItem("stimtracker.recent", JSON.stringify([{ substance: "nicotine", amountMg: 11, label: "Garant Extreme" }]));
    render(<AddIntakeView />);
    await screen.findByText(/Vajuta toote juures tähte/);
    favoritesDb.failNext("Lemmikute salvestamine pole veel valmis.");
    await userEvent.click(await screen.findByRole("button", { name: "Lisa lemmikuks: Garant Extreme, 11 mg" }));
    expect((await screen.findByRole("alert")).textContent).toContain("pole veel valmis");
  });
});
