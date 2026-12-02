import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const download = vi.hoisted(() => ({ downloadBlob: vi.fn(), fileNameFrom: (h: string | null, f: string) => h?.match(/filename="([^"]+)"/)?.[1] ?? f }));
vi.mock("@/lib/download", () => download);
vi.mock("@/app/intake/actions", () => ({}));

import DataExport from "@/components/DataExport";

const fetchMock = vi.fn<typeof fetch>();

function answer(body: string, init: { status?: number; type?: string; disposition?: string; redirected?: boolean } = {}) {
  const headers = new Headers({ "Content-Type": init.type ?? "text/csv; charset=utf-8" });
  if (init.disposition) headers.set("Content-Disposition", init.disposition);
  const response = new Response(body, { status: init.status ?? 200, headers });
  Object.defineProperty(response, "redirected", { value: init.redirected ?? false });
  return response;
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

async function clickDownload() {
  render(<DataExport />);
  await userEvent.click(screen.getByRole("button", { name: "Laadi alla (CSV)" }));
}

describe("DataExport", () => {
  it("downloads the file from the export route with the browser's time zone", async () => {
    fetchMock.mockResolvedValue(answer("Kuupäev;...", { disposition: 'attachment; filename="stimtracker-2026-12-02.csv"' }));
    await clickDownload();

    expect((await screen.findByRole("status")).textContent).toBe("Fail on alla laaditud.");
    expect(String(fetchMock.mock.calls[0][0])).toMatch(/^\/api\/export\?tz=/);
    expect(download.downloadBlob.mock.calls[0][0]).toBe("stimtracker-2026-12-02.csv");
  });

  it("asks to log in again when the session has expired", async () => {
    fetchMock.mockResolvedValue(answer("<html>", { type: "text/html", redirected: true }));
    await clickDownload();
    expect((await screen.findByRole("alert")).textContent).toMatch(/Logi uuesti sisse/);
    expect(download.downloadBlob).not.toHaveBeenCalled();
  });

  it("shows the route's own message when the export fails", async () => {
    fetchMock.mockResolvedValue(answer("Andmete allalaadimine ebaõnnestus.", { status: 500, type: "text/plain" }));
    await clickDownload();
    expect((await screen.findByRole("alert")).textContent).toBe("Andmete allalaadimine ebaõnnestus.");
  });

  it("explains a lost connection", async () => {
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));
    await clickDownload();
    expect((await screen.findByRole("alert")).textContent).toContain("Ühendus serveriga katkes");
  });
});
