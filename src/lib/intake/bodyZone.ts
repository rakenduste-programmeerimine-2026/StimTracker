import { SLEEP_CAFFEINE_MG } from "@/lib/intake/sleep";

// Zones for the caffeine in the body now: under 50 mg it should not disturb
// sleep, up to 200 mg is what EFSA considers a safe single dose for adults,
// above that is a lot to have in the body at once.
export const SINGLE_DOSE_CAFFEINE_MG = 200;
// Top of the caffeine-in-body bar.
export const BODY_BAR_TOP_MG = 300;

export type BodyZone = "sleep" | "awake" | "high";

export function caffeineZone(mg: number): BodyZone {
  if (mg <= SLEEP_CAFFEINE_MG) return "sleep";
  if (mg <= SINGLE_DOSE_CAFFEINE_MG) return "awake";
  return "high";
}

export const ZONE_TEXT: Record<BodyZone, string> = {
  sleep: "ei sega und",
  awake: "üle uneks sobiva",
  high: "üle ühe doosi piiri",
};
