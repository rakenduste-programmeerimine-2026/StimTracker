import type { Substance } from "@/lib/intake/substances";

// One-tap amounts for common products. These are typical values; real
// amounts vary by brand and size, so the manual form is there for the rest.
// Nicotine amounts are the approximate amount absorbed by the body, not the
// amount printed on the pack.

// Nicotine products are grouped, so pouches, cigarettes and vapes are easy
// to tell apart on the Add page.
export type NicotineGroup = "snus" | "cigarette" | "vape";

export type Preset = {
  id: string;
  label: string;
  substance: Substance;
  amountMg: number;
  // Short size hint shown under the label
  size: string;
  group?: NicotineGroup;
};

export const NICOTINE_GROUPS: readonly { id: NicotineGroup; label: string }[] = [
  { id: "snus", label: "Tups (snus)" },
  { id: "cigarette", label: "Sigaret" },
  { id: "vape", label: "Veip" },
];

// Pouches: about 3/8 of the nicotine in the pouch reaches the blood
// (e.g. 3 mg from an 8 mg pouch). Cigarettes: about 1 mg per cigarette.
// Vapes: about 0.1 mg per puff.
export const PRESETS: readonly Preset[] = [
  { id: "espresso", label: "Espresso", substance: "caffeine", amountMg: 63, size: "30 ml" },
  { id: "coffee", label: "Kohv", substance: "caffeine", amountMg: 95, size: "tass, 240 ml" },
  { id: "energy-drink", label: "Energiajook", substance: "caffeine", amountMg: 80, size: "250 ml" },
  { id: "black-tea", label: "Must tee", substance: "caffeine", amountMg: 47, size: "tass, 240 ml" },
  { id: "cola", label: "Coca-Cola", substance: "caffeine", amountMg: 34, size: "330 ml" },
  { id: "snus-light", label: "Snus kerge", substance: "nicotine", amountMg: 1.5, size: "portsjon, 4 mg", group: "snus" },
  { id: "snus", label: "Snus", substance: "nicotine", amountMg: 3, size: "portsjon, 8 mg", group: "snus" },
  { id: "snus-strong", label: "Snus tugev", substance: "nicotine", amountMg: 4.5, size: "portsjon, 12 mg", group: "snus" },
  { id: "snus-extra", label: "Snus väga tugev", substance: "nicotine", amountMg: 6, size: "portsjon, 16 mg+", group: "snus" },
  { id: "cigarette-half", label: "Pool sigaretti", substance: "nicotine", amountMg: 0.5, size: "½ tk", group: "cigarette" },
  { id: "cigarette", label: "Sigaret", substance: "nicotine", amountMg: 1, size: "1 tk", group: "cigarette" },
  { id: "cigarillo", label: "Sigarillo", substance: "nicotine", amountMg: 1.5, size: "1 tk", group: "cigarette" },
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
