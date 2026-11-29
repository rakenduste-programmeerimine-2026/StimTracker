"use server";

import { settingsDbErrorMessage } from "@/lib/settings/errors";
import { SETTINGS_COLUMNS, rowToSettings } from "@/lib/settings/rows";
import { SETTINGS_UNAVAILABLE, type GetSettingsResult, type SaveSettingsResult, type Settings } from "@/lib/settings/types";
import { createClient } from "@/lib/supabase/server";

// Server Actions for the daily limits (contract in src/lib/settings/types.ts).
// The signed-in user comes from the session cookie; row level security makes
// sure nobody can read or change another user's settings.

// The user's limits. A user who has never saved any has no row yet, which
// means no limits, not an error.
export async function getSettings(): Promise<GetSettingsResult> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("user_settings").select(SETTINGS_COLUMNS).maybeSingle();
  if (error) return { ok: false, message: settingsDbErrorMessage(error, "load") };

  return { ok: true, settings: rowToSettings(data) };
}

// PLACEHOLDER until saving is in: answers that settings are not available.
export async function saveSettings(input: Settings): Promise<SaveSettingsResult> {
  void input;
  return { ok: false, message: SETTINGS_UNAVAILABLE };
}
