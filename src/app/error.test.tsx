import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import ErrorPage from "./error";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("ErrorPage", () => {
  it("lets the user try the page again", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const reset = vi.fn();
    render(<ErrorPage error={new Error("boom")} reset={reset} />);

    await userEvent.setup().click(screen.getByRole("button", { name: "Proovi uuesti" }));
    expect(reset).toHaveBeenCalledTimes(1);
  });

  it("keeps the technical error out of the page and in the console", () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    render(<ErrorPage error={new Error("relation does not exist")} reset={() => {}} />);

    expect(screen.queryByText(/relation does not exist/)).toBeNull();
    expect(log).toHaveBeenCalled();
    expect(screen.getByRole("link", { name: "Ava Täna leht" })).toBeTruthy();
  });
});
