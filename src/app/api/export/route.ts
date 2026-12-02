import type { NextRequest } from "next/server";
import { EXPORT_FAILED, fetchAllIntakes } from "@/lib/export/fetch";
import { intakesToCsv, localTime, parseTimeZone } from "@/lib/export/intakes";
import { NOT_SIGNED_IN } from "@/lib/intake/results";
import { createClient } from "@/lib/supabase/server";

// GET /api/export?tz=Europe/Tallinn — all of the signed-in user's intakes
// as a CSV file. The page only needs a link (the browser knows its zone):
//   const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
//   <a href={`/api/export?tz=${encodeURIComponent(tz)}`} download>Lae alla</a>
// (A route file may only export the HTTP handlers, so its messages live in
// src/lib/export/fetch.ts.)

function message(status: number, text: string): Response {
  return new Response(text, {
    status,
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "private, no-store" },
  });
}

export async function GET(request: NextRequest): Promise<Response> {
  const supabase = await createClient();
  // The middleware already sends signed-out users to /login; this answers
  // anyone who gets here without a session anyway.
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims?.sub) return message(401, NOT_SIGNED_IN);

  const result = await fetchAllIntakes(supabase);
  if (!result.ok) {
    console.error("[export] failed", result.error.code, result.error.message);
    return message(500, EXPORT_FAILED);
  }

  const timeZone = parseTimeZone(request.nextUrl.searchParams.get("tz"));
  const today = localTime(new Date().toISOString(), timeZone).slice(0, 10);
  return new Response(intakesToCsv(result.intakes, timeZone), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="stimtracker-${today}.csv"`,
      // Personal data: never kept by a browser or proxy cache.
      "Cache-Control": "private, no-store",
    },
  });
}
