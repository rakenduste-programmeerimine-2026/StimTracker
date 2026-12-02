import { beforeEach, describe, expect, it, vi } from "vitest";

// Tests for listIntakePage (the other intake actions are in actions.test.ts).

// --- Mock: Supabase query builder -------------------------------------------

type DbResult = { data?: unknown; error: { code?: string; message: string } | null };
type Call = { method: string; args: unknown[] };

const db = { results: [] as DbResult[], queries: [] as Call[][] };

function query(table: string) {
  const calls: Call[] = [{ method: "from", args: [table] }];
  db.queries.push(calls);
  const chain: Record<string, unknown> = {};
  for (const method of ["select", "lt", "or", "order", "limit"]) {
    chain[method] = (...args: unknown[]) => {
      calls.push({ method, args });
      return chain;
    };
  }
  chain.then = (resolve: (value: DbResult) => unknown) => resolve(db.results.shift() ?? { data: [], error: null });
  return chain;
}

vi.mock("@/lib/supabase/server", () => ({ createClient: async () => ({ from: query }) }));

const { listIntakePage } = await import("@/app/intake/actions");

// --- Helpers -----------------------------------------------------------------

// Rows newest first, one hour apart, ids ...0001, ...0002 and so on.
function rows(count: number) {
  return Array.from({ length: count }, (_, i) => ({
    id: `00000000-0000-4000-8000-${String(i + 1).padStart(12, "0")}`,
    substance: "caffeine",
    amount_mg: 95,
    taken_at: new Date(Date.UTC(2026, 10, 25, 20) - i * 3_600_000).toISOString(),
    label: `Kohv ${i + 1}`,
  }));
}

function calls(method: string): Call[] {
  return db.queries[0].filter((c) => c.method === method);
}

beforeEach(() => {
  db.results = [];
  db.queries = [];
  vi.spyOn(console, "error").mockImplementation(() => {});
});

// --- Tests -------------------------------------------------------------------

describe("listIntakePage", () => {
  it("reads the newest intakes and asks for one more to see if there is another page", async () => {
    db.results.push({ data: rows(3), error: null });

    const result = await listIntakePage({ limit: 2 });

    expect(calls("order").map((c) => c.args)).toEqual([
      ["taken_at", { ascending: false }],
      ["id", { ascending: false }],
    ]);
    expect(calls("limit")[0].args).toEqual([3]);
    expect(result.ok && result.intakes.map((i) => i.label)).toEqual(["Kohv 1", "Kohv 2"]);
    expect(result.ok && result.next).toEqual({
      takenAt: "2026-11-25T19:00:00.000Z",
      id: "00000000-0000-4000-8000-000000000002",
    });
  });

  it("says there is no next page when fewer rows came back", async () => {
    db.results.push({ data: rows(2), error: null });

    const result = await listIntakePage({ limit: 2 });

    expect(result.ok && result.intakes).toHaveLength(2);
    expect(result.ok && result.next).toBeNull();
  });

  it("uses 50 per page by default", async () => {
    await listIntakePage();

    expect(calls("limit")[0].args).toEqual([51]);
  });

  it("continues after the cursor", async () => {
    await listIntakePage({ before: { takenAt: "2026-11-25T19:00:00.000Z", id: "00000000-0000-4000-8000-000000000002" } });

    expect(calls("or")[0].args).toEqual([
      'taken_at.lt."2026-11-25T19:00:00.000Z",and(taken_at.eq."2026-11-25T19:00:00.000Z",id.lt.00000000-0000-4000-8000-000000000002)',
    ]);
  });

  it("writes the cursor time in UTC whatever zone the browser sent", async () => {
    await listIntakePage({ before: { takenAt: "2026-11-25T21:00:00+02:00", id: "00000000-0000-4000-8000-000000000002" } });

    expect(calls("or")[0].args[0]).toContain('taken_at.lt."2026-11-25T19:00:00.000Z"');
  });

  it("never puts browser text into the filter", async () => {
    const result = await listIntakePage({
      before: { takenAt: "2026-11-25T19:00:00.000Z", id: "00000000-0000-4000-8000-000000000002),id.gt.(0" },
    });

    expect(result.ok).toBe(false);
    expect(db.queries).toHaveLength(0);
  });

  it("rejects a bad request without touching the database", async () => {
    const result = await listIntakePage({ limit: 1000 });

    expect(result).toEqual({ ok: false, message: "Andmed on vigased. Värskenda lehte ja proovi uuesti." });
    expect(db.queries).toHaveLength(0);
  });

  it("asks to sign in when the user has no session", async () => {
    db.results.push({ data: null, error: { code: "42501", message: "permission denied for table intakes" } });

    expect(await listIntakePage()).toEqual({ ok: false, message: "Logi sisse, et tarbimisi salvestada ja näha." });
  });
});
