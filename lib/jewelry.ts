import { ITEMS } from "./items";

export type JewelryKind = "necklace" | "bracelet" | "earrings" | "ring";

export const JEWELRY_KIND_DETAILS: Record<JewelryKind, { label: string; slots: number; foundationId: string; foundationLabel: string }> = {
  necklace: { label: "Necklace", slots: 6, foundationId: "hemp-thread", foundationLabel: "1 Hemp Thread" },
  bracelet: { label: "Bracelet", slots: 5, foundationId: "hemp-thread", foundationLabel: "1 Hemp Thread" },
  ring: { label: "Ring", slots: 1, foundationId: "copper-wire", foundationLabel: "1 Copper Wire" },
  earrings: { label: "Earrings", slots: 4, foundationId: "copper-wire", foundationLabel: "1 Copper Wire" },
};

const ADDITIONAL_PEARL_IDS = ["pearl-deepsea", "advent-snowflake-pearls"];

export function isJewelryPearl(itemId: string): boolean {
  return ITEMS[itemId]?.category === "pearl" || ADDITIONAL_PEARL_IDS.includes(itemId);
}

export const JEWELRY_CHARM_IDS: readonly string[] = [
  "charm-green-leaf",
  "tide-trinket-shell",
  "lobster-charm",
  "orion-star-charm",
  "snowflake-shell-charm",
  "moon-charm",
];

const JEWELRY_MATERIAL_IDS = [...new Set([
  "pearl-silver", "pearl-pink", "pearl-black", "pearl-green", "pearl-amber", "pearl-blue",
  "pearl-yellow", "pearl-purple", "pearl-orange", "pearl-red", "pearl-white", "pearl-rainbow", "pearl-gold", "pearl-glow-dark",
  "pearl-deepsea", "mother-of-pearl",
  "glass-green", "glass-white", "glass-amber", "glass-teal", "glass-blue", "glass-pink", "glass-purple", "glass-red", "glass-rainbow", "glass-aquamarine-glow",
  "shell-scallop", "shell-whelk", "shell-cowrie", "shell-clam", "shell-conch", "shell-abalone", "shell-nautilus", "shell-murex", "shell-opal-rare", "iridescent-shell",
  "raw-stone", "raw-pebbles", "moonstone", "moss-agate", "carnelian",
  ...JEWELRY_CHARM_IDS, "pendant-red-apple",
  ...Object.keys(ITEMS).filter(isJewelryPearl),
])];

const RING_MATERIAL_IDS = ["sea-diamond", ...JEWELRY_MATERIAL_IDS];

export function jewelryMaterialIds(kind: JewelryKind): readonly string[] {
  return kind === "ring" ? RING_MATERIAL_IDS : JEWELRY_MATERIAL_IDS;
}

export function materialValue(itemId: string): number {
  const item = ITEMS[itemId];
  if (!item) return 0;
  return item.rarity === "rare" ? 3 : item.rarity === "uncommon" ? 2 : 1;
}

export function isSymmetricalDesign(kind: JewelryKind, materials: string[]): boolean {
  if (kind === "earrings" && materials.length === 4) {
    return materials[0] === materials[2] && materials[1] === materials[3];
  }
  return materials.every((material, index) => material === materials[materials.length - 1 - index]);
}

export function calculateJewelryValue(kind: JewelryKind, materials: string[]): number {
  const base = kind === "bracelet" ? 3 : 4;
  const materialTotal = materials.reduce((sum, itemId) => sum + materialValue(itemId), 0);
  return base + materialTotal + (isSymmetricalDesign(kind, materials) ? 2 : 0);
}

export function defaultJewelryName(kind: JewelryKind, materials: string[]): string {
  if (kind === "ring" && materials[0] === "sea-diamond") return "Sea Diamond Ring";
  const pearlId = materials.find(isJewelryPearl);
  const label = JEWELRY_KIND_DETAILS[kind].label;
  if (pearlId) {
    const pearlName = ITEMS[pearlId].name.replace(/Pearls$/, "Pearl");
    return `${pearlName} ${label}`;
  }
  const firstName = ITEMS[materials[0]]?.name.replace(/ Pearl| Sea Glass| Shell| Charm| Pendant/, "") || "Shoreline";
  return `${firstName} Tide ${label}`;
}
