import { INTAKE_COLUMNS, rowsToIntakes } from "@/lib/intake/rows";
import type { Intake } from "@/lib/intake/types";
import type { createClient } from "@/lib/supabase/server";

// All of the signed-in user's intakes, oldest first, for the data export.
// Supabase returns at most 1000 rows per request (max_rows), so they are
// read page by page. Row level security keeps other users' rows out.

type Supabase = Awaited<ReturnType<typeof createClient>>;

export const PAGE_SIZE = 1000;
// 50 000 intakes is decades of coffee; more than that is not a real user,
// and the export stops instead of keeping the server busy.
export const MAX_PAGES = 50;

// Shown when the export fails; the database error is only logged.
export const EXPORT_FAILED = "Andmete allalaadimine ebaõnnestus. Proovi uuesti.";

export type DbError = { code?: string; message: string };
export type FetchAllResult = { ok: true; intakes: Intake[] } | { ok: false; error: DbError };

export async function fetchAllIntakes(supabase: Supabase): Promise<FetchAllResult> {
  const intakes: Intake[] = [];
  for (let page = 0; page < MAX_PAGES; page++) {
    const from = page * PAGE_SIZE;
    // Sorted by time and id, so no row is skipped or repeated between pages.
    const { data, error } = await supabase
      .from("intakes")
      .select(INTAKE_COLUMNS)
      .order("taken_at", { ascending: true })
      .order("id", { ascending: true })
      .range(from, from + PAGE_SIZE - 1);
    if (error) return { ok: false, error };

    const rows = data ?? [];
    intakes.push(...rowsToIntakes(rows));
    if (rows.length < PAGE_SIZE) return { ok: true, intakes };
  }
  return { ok: false, error: { message: `more than ${MAX_PAGES * PAGE_SIZE} intakes` } };
}
