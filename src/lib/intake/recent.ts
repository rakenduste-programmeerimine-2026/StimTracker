import { useCallback, useEffect, useState } from "react";
import { PRESETS } from "@/lib/intake/presets";
import { isSubstance, type Substance } from "@/lib/intake/substances";

// The last few amounts the user added by hand, so they can be added again
// with one tap (e.g. "Monster 160 mg"). Kept only in this browser; the login
// page clears it, so the next person on the same device does not see them.

export type RecentPick = {
  substance: Substance;
  amountMg: number;
  label: string;
};

export const RECENT_STORAGE_KEY = "stimtracker.recent";
export const MAX_RECENT = 4;

function same(a: RecentPick, b: RecentPick): boolean {
  return a.substance === b.substance && a.amountMg === b.amountMg && a.label.trim().toLowerCase() === b.label.trim().toLowerCase();
}

// A preset already has its own button, so it is not repeated here.
function isPreset(pick: RecentPick): boolean {
  return PRESETS.some((preset) => same(preset, pick));
}

// The new list after adding `pick`: newest first, no duplicates, at most MAX_RECENT.
export function withPick(list: readonly RecentPick[], pick: RecentPick): RecentPick[] {
  if (isPreset(pick)) return [...list];
  return [pick, ...list.filter((item) => !same(item, pick))].slice(0, MAX_RECENT);
}

function isPick(value: unknown): value is RecentPick {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return isSubstance(v.substance) && typeof v.amountMg === "number" && v.amountMg > 0 && typeof v.label === "string";
}

// Storage can be missing, full or blocked (private mode); then there are
// simply no recent picks.
export function readRecentPicks(): RecentPick[] {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(RECENT_STORAGE_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter(isPick).slice(0, MAX_RECENT) : [];
  } catch {
    return [];
  }
}

function writeRecentPicks(list: readonly RecentPick[]): void {
  try {
    window.localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Not saved; the list still works until the page is closed.
  }
}

export function clearRecentPicks(): void {
  try {
    window.localStorage.removeItem(RECENT_STORAGE_KEY);
  } catch {
    // Nothing to clear.
  }
}

// Read after the first render, so the server HTML and the first client render match.
export function useRecentPicks(): [RecentPick[], (pick: RecentPick) => void] {
  const [picks, setPicks] = useState<RecentPick[]>([]);

  useEffect(() => {
    setPicks(readRecentPicks());
  }, []);

  const remember = useCallback((pick: RecentPick) => {
    setPicks((list) => {
      const next = withPick(list, pick);
      writeRecentPicks(next);
      return next;
    });
  }, []);

  return [picks, remember];
}
