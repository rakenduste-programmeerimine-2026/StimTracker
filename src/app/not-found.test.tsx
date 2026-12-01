import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import NotFound from "./not-found";

afterEach(cleanup);

describe("NotFound", () => {
  it("says the page does not exist and leads to the Today page", () => {
    render(<NotFound />);
    expect(screen.getByRole("heading", { level: 1, name: "Sellist lehte pole" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Ava Täna leht" }).getAttribute("href")).toBe("/");
  });
});
