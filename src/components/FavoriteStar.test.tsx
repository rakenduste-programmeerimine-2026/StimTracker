import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import FavoriteStar from "@/components/FavoriteStar";

afterEach(cleanup);

describe("FavoriteStar", () => {
  it("says what it does and whether it is on", async () => {
    const onToggle = vi.fn();
    const { rerender } = render(<FavoriteStar name="Monster, 160 mg" on={false} onToggle={onToggle} />);
    const off = screen.getByRole("button", { name: "Lisa lemmikuks: Monster, 160 mg" });
    expect(off.getAttribute("aria-pressed")).toBe("false");
    await userEvent.click(off);
    expect(onToggle).toHaveBeenCalledTimes(1);

    rerender(<FavoriteStar name="Monster, 160 mg" on onToggle={onToggle} />);
    expect(screen.getByRole("button", { name: "Eemalda lemmikutest: Monster, 160 mg" }).getAttribute("aria-pressed")).toBe("true");
  });
});
