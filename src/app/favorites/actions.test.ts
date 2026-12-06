import { beforeEach, describe, expect, it, vi } from "vitest";

// --- Mock: Supabase query builder -------------------------------------------
// Each supabase.from(...) query is recorded and, when awaited, resolves to
// the next result in `db.results` (or an empty success).

type DbResult = { data?: unknown; error: { code?: string; message: string } | null };
type Call = { method: string; args: unknown[] };

const db = {
  results: [] as DbResult[],
  queries: [] as Call[][],
};

const CHAIN_METHODS = ["insert", "delete", "select", "eq", "order", "single"];

function query(table: string) {
  const calls: Call[] = [{ method: "from", args: [table] }];
  db.queries.push(calls);
  const chain: Record<string, unknown> = {};
  for (const method of CHAIN_METHODS) {
    chain[method] = (...args: unknown[]) => {
      calls.push({ method, args });
      return chain;
    };
  }
  chain.then = (resolve: (value: DbResult) => unknown) => resolve(db.results.shift() ?? { data: null, error: null });
  return chain;
}

vi.mock("@/lib/supabase/server", () => ({ createClient: async () => ({ from: query }) }));

const actions = await import("@/app/favorites/actions");

// --- Helpers -----------------------------------------------------------------

const ID = "0a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d";
const createdAt = "2026-12-05T10:00:00.000Z";
const monsterRow = { id: ID, substance: "caffeine", label: "Monster", amount_mg: 160, created_at: createdAt };
const monster = { id: ID, substance: "caffeine", label: "Monster", amountMg: 160, createdAt };

function calls(query: Call[], method: string): Call[] {
  return query.filter((c) => c.method === method);
}

beforeEach(() => {
  db.results = [];
  db.queries = [];
  vi.spyOn(console, "error").mockImplementation(() => {});
});

// --- Tests -------------------------------------------------------------------

describe("listFavorites", () => {
  it("returns the user's favorites, oldest first", async () => {
    db.results.push({ data: [monsterRow], error: null });

    const result = await actions.listFavorites();

    expect(result).toEqual({ ok: true, favorites: [monster] });
    const [q] = db.queries;
    expect(calls(q, "from")[0].args).toEqual(["favorites"]);
    expect(calls(q, "order").map((c) => c.args)).toEqual([
      ["created_at", { ascending: true }],
      ["id", { ascending: true }],
    ]);
  });

  it("returns an empty list when the user has none", async () => {
    db.results.push({ data: [], error: null });

    expect(await actions.listFavorites()).toEqual({ ok: true, favorites: [] });
  });

  it("asks to sign in when row level security refuses", async () => {
    db.results.push({ data: null, error: { code: "42501", message: "permission denied for table favorites" } });

    expect(await actions.listFavorites()).toEqual({ ok: false, message: "Logi sisse, et lemmikuid salvestada ja näha." });
  });

  it("shows a general message for other database errors", async () => {
    db.results.push({ data: null, error: { code: "XX000", message: "boom" } });

    expect(await actions.listFavorites()).toEqual({ ok: false, message: "Lemmikute laadimine ebaõnnestus. Proovi uuesti." });
  });
});
