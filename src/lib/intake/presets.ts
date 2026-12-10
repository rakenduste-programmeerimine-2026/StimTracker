import type { Substance } from "@/lib/intake/substances";

// One-tap amounts for common products. These are typical values; real
// amounts vary by brand and size, so the manual form is there for the rest.
// Nicotine amounts are the approximate amount absorbed by the body, not the
// amount printed on the pack.

// Products are grouped on the Add page: coffee and tea, energy drinks and
// soft drinks for caffeine; pouches, cigarettes and vapes for nicotine.
export type PresetGroup = "coffee" | "energy" | "soda" | "pouch" | "cigarette" | "vape";

export type Preset = {
  id: string;
  label: string;
  substance: Substance;
  amountMg: number;
  // Short hint under the label: size, and the strength printed on the
  // product where there is one.
  size: string;
  group: PresetGroup;
};

export const PRESET_GROUPS: Record<Substance, readonly { id: PresetGroup; label: string }[]> = {
  caffeine: [
    { id: "coffee", label: "Kohv ja tee" },
    { id: "energy", label: "Energiajoogid" },
    { id: "soda", label: "Karastusjoogid" },
  ],
  nicotine: [
    { id: "pouch", label: "Nikotiinipadjad" },
    { id: "cigarette", label: "Sigaretid" },
    { id: "vape", label: "Veip" },
  ],
};

// Caffeine is what the drink contains. Energy drinks: Monster 32 mg/100 ml
// (160 mg in 500 ml); Red Bull 80 mg in 250 ml, 114 in 355, 151 in 473 and
// 198 in 591 ml (redbull.com/ee-et).
//
// Nicotine is an estimate of what reaches the blood, not what the product
// contains. Pouches: about 15% (TAI: 1–2 mg from a 10 mg pouch); the pouch's
// own amount is in the hint, per pouch or per gram as the can prints it.
// Cigarettes: about 1 mg each, whatever the brand (TAI; EU packs no longer
// print nicotine). Vapes: about 0.1 mg per puff.
export const PRESETS: readonly Preset[] = [
  { id: "espresso", label: "Espresso", substance: "caffeine", amountMg: 63, size: "30 ml", group: "coffee" },
  { id: "coffee", label: "Kohv", substance: "caffeine", amountMg: 95, size: "tass, 240 ml", group: "coffee" },
  { id: "black-tea", label: "Must tee", substance: "caffeine", amountMg: 47, size: "tass, 240 ml", group: "coffee" },
  { id: "monster", label: "Monster", substance: "caffeine", amountMg: 160, size: "500 ml · 32 mg/100 ml", group: "energy" },
  { id: "red-bull-250", label: "Red Bull", substance: "caffeine", amountMg: 80, size: "250 ml · 32 mg/100 ml", group: "energy" },
  { id: "red-bull-355", label: "Red Bull", substance: "caffeine", amountMg: 114, size: "355 ml · 32 mg/100 ml", group: "energy" },
  { id: "red-bull-473", label: "Red Bull", substance: "caffeine", amountMg: 151, size: "473 ml · 32 mg/100 ml", group: "energy" },
  { id: "red-bull-591", label: "Red Bull", substance: "caffeine", amountMg: 198, size: "591 ml · 32 mg/100 ml", group: "energy" },
  { id: "cola", label: "Coca-Cola", substance: "caffeine", amountMg: 34, size: "330 ml", group: "soda" },
  { id: "velo-6", label: "VELO", substance: "nicotine", amountMg: 0.9, size: "1 padi · 6 mg/padi", group: "pouch" },
  { id: "velo-11", label: "VELO tugev", substance: "nicotine", amountMg: 1.6, size: "1 padi · 10,9 mg/padi", group: "pouch" },
  { id: "garant", label: "Garant", substance: "nicotine", amountMg: 1.2, size: "1 padi · 16 mg/g", group: "pouch" },
  { id: "garant-extreme", label: "Garant Extreme", substance: "nicotine", amountMg: 3.8, size: "1 padi · 50 mg/g", group: "pouch" },
  { id: "marlboro", label: "Marlboro", substance: "nicotine", amountMg: 1, size: "1 sigarett", group: "cigarette" },
  { id: "winston", label: "Winston", substance: "nicotine", amountMg: 1, size: "1 sigarett", group: "cigarette" },
  { id: "lm", label: "L&M", substance: "nicotine", amountMg: 1, size: "1 sigarett", group: "cigarette" },
  { id: "chesterfield", label: "Chesterfield", substance: "nicotine", amountMg: 1, size: "1 sigarett", group: "cigarette" },
  { id: "cigarette", label: "Muu sigarett", substance: "nicotine", amountMg: 1, size: "1 sigarett", group: "cigarette" },
  { id: "vape-short", label: "Vape lühike", substance: "nicotine", amountMg: 0.3, size: "~3 tõmmet", group: "vape" },
  { id: "vape", label: "Vape", substance: "nicotine", amountMg: 1, size: "~10 tõmmet", group: "vape" },
  { id: "vape-long", label: "Vape pikk", substance: "nicotine", amountMg: 3, size: "~30 tõmmet", group: "vape" },
];

// The preset a saved product came from, if any (same label, substance and
// amount), so the Today page can show its size too.
export function presetFor(product: { substance: Substance; amountMg: number; label: string }): Preset | undefined {
  const label = product.label.trim().toLowerCase();
  return PRESETS.find(
    (p) => p.substance === product.substance && p.amountMg === product.amountMg && p.label.toLowerCase() === label,
  );
}
