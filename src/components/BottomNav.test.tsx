import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import BottomNav from "@/components/BottomNav";

const pathname = vi.hoisted(() => ({ value: "/" }));
vi.mock("next/navigation", () => ({ usePathname: () => pathname.value }));

afterEach(cleanup);

describe("BottomNav", () => {
  it("links to all pages with the add button in the middle", () => {
    render(<BottomNav />);
    const links = screen.getAllByRole("link");
    expect(links.map((a) => a.getAttribute("href"))).toEqual(["/", "/stats", "/add", "/history", "/settings"]);
    expect(links[2].textContent).toBe("Lisa");
    expect(screen.getByRole("link", { name: "Nädal" }).getAttribute("href")).toBe("/stats");
    expect(screen.getByRole("link", { name: "Seaded" }).getAttribute("href")).toBe("/settings");
  });

  it("marks only the current page as active", () => {
    pathname.value = "/add";
    render(<BottomNav />);
    expect(screen.getByRole("link", { name: "Lisa" }).getAttribute("aria-current")).toBe("page");
    expect(screen.getByRole("link", { name: "Täna" }).getAttribute("aria-current")).toBeNull();
  });
});
