import { checkedThisShorelineDay } from "./shoreline-day";

export const GARDEN_GAZING_GLOBE = "harbor-gazing-globe";
const DAILY_FINDS = [
  { item: "orange", quantity: 2 },
  { item: "seed-seaside-daisy", quantity: 1 },
  { item: "sea-parsley", quantity: 2 },
  { item: "carrot", quantity: 2 },
  { item: "imported-island-herb-seeds", quantity: 1 },
  { item: "banana", quantity: 2 },
  { item: "rosemary", quantity: 2 },
] as const;

export interface GardenGazingGlobe {
  placed: boolean;
  checkedDay: string;
}

export const DEFAULT_GARDEN_GAZING_GLOBE: GardenGazingGlobe = { placed: false, checkedDay: "" };

export function updateGardenGazingGlobe(globe: GardenGazingGlobe, inventory: Record<string, number>, today: string) {
  if (!globe.placed) {
    const count = inventory[GARDEN_GAZING_GLOBE] || 0;
    if (count < 1) return null;
    return {
      globe: { ...globe, placed: true },
      inventory: { ...inventory, [GARDEN_GAZING_GLOBE]: count - 1 },
      find: null,
    };
  }
  if (checkedThisShorelineDay(globe.checkedDay, today)) return null;
  const day = Math.floor(Date.parse(`${today}T00:00:00Z`) / 86400000);
  const find = DAILY_FINDS[day % DAILY_FINDS.length];
  return {
    globe: { ...globe, checkedDay: today },
    inventory: { ...inventory, [find.item]: (inventory[find.item] || 0) + find.quantity },
    find,
  };
}
