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

describe("addFavorite", () => {
  const product = { substance: "caffeine" as const, label: "Monster", amountMg: 160 };
  const otherRow = { ...monsterRow, id: "1a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d", label: "Red Bull", amount_mg: 80 };

  it("checks the saved favorites, then inserts only the product and returns it", async () => {
    db.results.push({ data: [otherRow], error: null }, { data: monsterRow, error: null });

    const result = await actions.addFavorite({ ...product, label: "  Monster " });

    expect(result).toEqual({ ok: true, favorite: monster });
    const [check, insert] = db.queries;
    expect(calls(check, "from")[0].args).toEqual(["favorites"]);
    expect(calls(insert, "insert")[0].args).toEqual([{ substance: "caffeine", label: "Monster", amount_mg: 160 }]);
    expect(calls(insert, "single")).toHaveLength(1);
  });

  it("never sends a user id, even if the browser adds one", async () => {
    db.results.push({ data: [], error: null }, { data: monsterRow, error: null });

    await actions.addFavorite({ ...product, user_id: "someone-else" } as typeof product);

    expect(calls(db.queries[1], "insert")[0].args[0]).not.toHaveProperty("user_id");
  });

  it("rejects invalid input without touching the database", async () => {
    const result = await actions.addFavorite({ ...product, amountMg: -1 });

    expect(result).toEqual({ ok: false, message: "Andmed on vigased. Värskenda lehte ja proovi uuesti." });
    expect(db.queries).toHaveLength(0);
  });

  it("refuses the same product twice, whatever the capitals", async () => {
    db.results.push({ data: [monsterRow], error: null });

    const result = await actions.addFavorite({ ...product, label: "MONSTER" });

    expect(result).toEqual({ ok: false, message: "See on juba lemmikutes." });
    expect(db.queries).toHaveLength(1);
  });

  it("refuses a new favorite when there are already 12", async () => {
    const twelve = Array.from({ length: 12 }, (_, i) => ({ ...otherRow, label: `Toode ${i}` }));
    db.results.push({ data: twelve, error: null });

    const result = await actions.addFavorite(product);

    expect(result).toEqual({ ok: false, message: "Lemmikuid saab olla kuni 12. Eemalda mõni, et uus lisada." });
    expect(db.queries).toHaveLength(1);
  });

  it("says it is already a favorite when the table's unique rule refuses", async () => {
    db.results.push({ data: [], error: null }, { data: null, error: { code: "23505", message: "duplicate key value" } });

    expect(await actions.addFavorite(product)).toEqual({ ok: false, message: "See on juba lemmikutes." });
  });

  it("asks to sign in when row level security refuses", async () => {
    db.results.push({ data: null, error: { code: "42501", message: "permission denied for table favorites" } });

    expect(await actions.addFavorite(product)).toEqual({ ok: false, message: "Logi sisse, et lemmikuid salvestada ja näha." });
  });

  it("shows a general message when saving fails", async () => {
    db.results.push({ data: [], error: null }, { data: null, error: { code: "XX000", message: "boom" } });

    expect(await actions.addFavorite(product)).toEqual({ ok: false, message: "Lemmiku salvestamine ebaõnnestus. Proovi uuesti." });
  });
});

describe("deleteFavorite", () => {
  it("deletes the favorite with this id", async () => {
    db.results.push({ data: null, error: null });

    expect(await actions.deleteFavorite(ID)).toEqual({ ok: true });
    const [q] = db.queries;
    expect(calls(q, "from")[0].args).toEqual(["favorites"]);
    expect(calls(q, "delete")).toHaveLength(1);
    expect(calls(q, "eq")[0].args).toEqual(["id", ID]);
  });

  it("rejects an id that is not a UUID without touching the database", async () => {
    for (const id of ["", "1", "abc; drop table favorites", null as unknown as string]) {
      expect(await actions.deleteFavorite(id)).toEqual({ ok: false, message: "Andmed on vigased. Värskenda lehte ja proovi uuesti." });
    }
    expect(db.queries).toHaveLength(0);
  });

  it("asks to sign in when row level security refuses", async () => {
    db.results.push({ data: null, error: { code: "42501", message: "permission denied for table favorites" } });

    expect(await actions.deleteFavorite(ID)).toEqual({ ok: false, message: "Logi sisse, et lemmikuid salvestada ja näha." });
  });

  it("shows a general message when deleting fails", async () => {
    db.results.push({ data: null, error: { code: "XX000", message: "boom" } });

    expect(await actions.deleteFavorite(ID)).toEqual({ ok: false, message: "Lemmiku eemaldamine ebaõnnestus. Proovi uuesti." });
  });
});
