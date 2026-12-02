// @vitest-environment node
import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// --- Mock: Supabase ---------------------------------------------------------

type DbResult = { data: unknown[] | null; error: { code?: string; message: string } | null };

const session = { signedIn: true };
const db = { results: [] as DbResult[] };

function query() {
  const chain: Record<string, unknown> = {};
  for (const method of ["select", "order", "range"]) chain[method] = () => chain;
  chain.then = (resolve: (value: DbResult) => unknown) => resolve(db.results.shift() ?? { data: [], error: null });
  return chain;
}

vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    auth: {
      getClaims: async () => (session.signedIn ? { data: { claims: { sub: "user-1" } }, error: null } : { data: null, error: null }),
    },
    from: query,
  }),
}));

const { GET } = await import("@/app/api/export/route");
const { EXPORT_FAILED } = await import("@/lib/export/fetch");

// --- Helpers -----------------------------------------------------------------

function exportRequest(query = "") {
  return new NextRequest(`http://localhost:3000/api/export${query}`);
}

const espresso = {
  id: "11111111-1111-4111-8111-111111111111",
  substance: "caffeine",
  amount_mg: 63,
  taken_at: "2026-11-25T14:05:00.000Z",
  label: "Espresso",
};

beforeEach(() => {
  session.signedIn = true;
  db.results = [];
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-11-30T22:30:00.000Z"));
});

afterEach(() => {
  vi.useRealTimers();
});

// --- Tests -------------------------------------------------------------------

describe("GET /api/export", () => {
  it("downloads the user's intakes as CSV in their time zone", async () => {
    db.results.push({ data: [espresso], error: null });

    const response = await GET(exportRequest("?tz=Europe/Tallinn"));
    const body = await response.text();

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("text/csv; charset=utf-8");
    expect(body).toContain("Kohalik aeg (Europe/Tallinn)");
    expect(body).toContain("2026-11-25T14:05:00.000Z;2026-11-25 16:05;Kofeiin;63;Espresso");
  });

  it("names the file after the user's own date", async () => {
    const tallinn = await GET(exportRequest("?tz=Europe/Tallinn"));
    const utc = await GET(exportRequest());

    expect(tallinn.headers.get("content-disposition")).toBe('attachment; filename="stimtracker-2026-12-01.csv"');
    expect(utc.headers.get("content-disposition")).toBe('attachment; filename="stimtracker-2026-11-30.csv"');
  });

  it("is never cached", async () => {
    const response = await GET(exportRequest());

    expect(response.headers.get("cache-control")).toBe("private, no-store");
  });

  it("falls back to UTC for an unknown time zone", async () => {
    const body = await (await GET(exportRequest("?tz=Not/AZone"))).text();

    expect(body).toContain("Kohalik aeg (UTC)");
  });

  it("refuses a request without a session", async () => {
    session.signedIn = false;

    const response = await GET(exportRequest());

    expect(response.status).toBe(401);
    expect(await response.text()).toBe("Logi sisse, et tarbimisi salvestada ja näha.");
  });

  it("does not leak the database error", async () => {
    db.results.push({ data: null, error: { code: "XX000", message: "internal error at row 7" } });

    const response = await GET(exportRequest());

    expect(response.status).toBe(500);
    expect(await response.text()).toBe(EXPORT_FAILED);
    expect(console.error).toHaveBeenCalledWith("[export] failed", "XX000", "internal error at row 7");
  });
});
