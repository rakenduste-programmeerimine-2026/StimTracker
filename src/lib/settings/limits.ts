// How today's intake compares with the daily limit.

export type LimitLevel = "none" | "ok" | "near" | "over";

export type LimitStatus = {
  level: LimitLevel;
  limitMg: number | null;
  // Share of the limit used today, 1 = exactly at the limit. null without a limit.
  share: number | null;
  // How much is left before the limit (0 when over).
  leftMg: number;
  // How much over the limit (0 when under).
  overMg: number;
};

// From this share of the limit on, the Today page warns.
export const NEAR_LIMIT_SHARE = 0.8;

export function limitStatus(takenMg: number, limitMg: number | null): LimitStatus {
  if (limitMg === null || limitMg <= 0) {
    return { level: "none", limitMg: null, share: null, leftMg: 0, overMg: 0 };
  }
  const share = takenMg / limitMg;
  const level: LimitLevel = takenMg > limitMg ? "over" : share >= NEAR_LIMIT_SHARE ? "near" : "ok";
  return {
    level,
    limitMg,
    share,
    leftMg: Math.max(0, limitMg - takenMg),
    overMg: Math.max(0, takenMg - limitMg),
  };
}

// The top of a Today gauge: 500 mg caffeine (above the 400 mg EFSA
// considers safe per day for adults) and 50 mg nicotine. A daily limit
// higher than that raises the top to the next whole step.
export const DEFAULT_SCALE_MG: Record<"caffeine" | "nicotine", number> = {
  caffeine: 500,
  nicotine: 50,
};

// The gauge is marked in fifths of its scale: 100, 200, 300, 400 for 500 mg.
export const SCALE_STEPS = 5;

export function gaugeScale(substance: "caffeine" | "nicotine", limitMg: number | null): number {
  const base = DEFAULT_SCALE_MG[substance];
  if (limitMg === null || limitMg <= base) return base;
  const step = base / SCALE_STEPS;
  return Math.ceil(limitMg / step) * step;
}
