import { beforeEach, describe, expect, it } from "vitest";
import { MAX_PAGES, PAGE_SIZE, fetchAllIntakes } from "@/lib/export/fetch";

// --- Mock: Supabase query builder -------------------------------------------
// Every query is recorded and, when awaited, resolves to the next result.

type DbResult = { data: unknown[] | null; error: { code?: string; message: string } | null };
type Call = { method: string; args: unknown[] };

const db = { results: [] as DbResult[], queries: [] as Call[][] };

function query(table: string) {
  const calls: Call[] = [{ method: "from", args: [table] }];
  db.queries.push(calls);
  const chain: Record<string, unknown> = {};
  for (const method of ["select", "order", "range"]) {
    chain[method] = (...args: unknown[]) => {
      calls.push({ method, args });
      return chain;
    };
  }
  chain.then = (resolve: (value: DbResult) => unknown) => resolve(db.results.shift() ?? { data: [], error: null });
  return chain;
}

const supabase = { from: query } as never;

function rows(count: number, start = 0) {
  return Array.from({ length: count }, (_, i) => ({
    id: `00000000-0000-4000-8000-${String(start + i).padStart(12, "0")}`,
    substance: "caffeine",
    amount_mg: 95,
    taken_at: new Date(Date.UTC(2026, 0, 1) + (start + i) * 60_000).toISOString(),
    label: "Kohv",
  }));
}

beforeEach(() => {
  db.results = [];
  db.queries = [];
});

// --- Tests -------------------------------------------------------------------

describe("fetchAllIntakes", () => {
  it("reads the intakes oldest first in a stable order", async () => {
    db.results.push({ data: rows(2), error: null });

    const result = await fetchAllIntakes(supabase);

    expect(result.ok && result.intakes.map((i) => i.label)).toEqual(["Kohv", "Kohv"]);
    expect(db.queries[0]).toEqual([
      { method: "from", args: ["intakes"] },
      { method: "select", args: ["id, substance, amount_mg, taken_at, label"] },
      { method: "order", args: ["taken_at", { ascending: true }] },
      { method: "order", args: ["id", { ascending: true }] },
      { method: "range", args: [0, PAGE_SIZE - 1] },
    ]);
  });

  it("reads page after page until a page is not full", async () => {
    db.results.push({ data: rows(PAGE_SIZE), error: null }, { data: rows(3, PAGE_SIZE), error: null });

    const result = await fetchAllIntakes(supabase);

    expect(result.ok && result.intakes).toHaveLength(PAGE_SIZE + 3);
    expect(db.queries).toHaveLength(2);
    expect(db.queries[1].at(-1)).toEqual({ method: "range", args: [PAGE_SIZE, 2 * PAGE_SIZE - 1] });
  });

  it("asks once more after an exactly full last page", async () => {
    db.results.push({ data: rows(PAGE_SIZE), error: null }, { data: [], error: null });

    const result = await fetchAllIntakes(supabase);

    expect(result.ok && result.intakes).toHaveLength(PAGE_SIZE);
    expect(db.queries).toHaveLength(2);
  });

  it("returns the database error", async () => {
    db.results.push({ data: null, error: { code: "42501", message: "permission denied" } });

    expect(await fetchAllIntakes(supabase)).toEqual({ ok: false, error: { code: "42501", message: "permission denied" } });
  });

  it("stops after the page limit", async () => {
    for (let page = 0; page < MAX_PAGES + 1; page++) db.results.push({ data: rows(PAGE_SIZE), error: null });

    const result = await fetchAllIntakes(supabase);

    expect(result.ok).toBe(false);
    expect(db.queries).toHaveLength(MAX_PAGES);
  });
});
