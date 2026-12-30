import { harborRewardId, LIFE_RING, REFLECTIVE_CRAFTS } from "./harbor-games";

export const ISLAND_GLASS = [
  "island-pirate-glass", "island-milk-glass", "island-cobalt-glass", "island-cornflower-glass",
] as const;

const WASH_UPS = [
  "island-volcanic-rock", "island-rope", "island-cork",
  ISLAND_GLASS[0], "island-metal", "island-glass-ball",
  ISLAND_GLASS[1], "island-tin", "island-volcanic-rock",
  ISLAND_GLASS[2], "island-rope", ISLAND_GLASS[3], "island-metal",
];

export const ISLAND_PROJECTS: { name: string; needs: Record<string, number> }[] = [
  { name: "Lighthouse foundation", needs: { "raw-stone": 3, "island-volcanic-rock": 2 } },
  { name: "Lighthouse tower", needs: { "raw-driftwood-planks": 5, "driftwood-oar": 1, "island-rope": 1 } },
  { name: "Lantern room", needs: { "window-glass": 1, "island-cork": 1, "glowing-wax": 1, "island-metal": 1 } },
  { name: "Supply hut", needs: { "raw-driftwood-planks": 3, "raw-stone": 2, "island-metal": 1 } },
];

export const ISLAND_SUPPLIES = ["fresh-water-serving", "coconut", "picnic-basket", "raw-driftwood-planks", "island-rope", "glowing-wax"] as const;

export interface IslandProgress {
  stage: number;
  delivered: Record<string, number>;
  supplies: Record<string, number>;
  searches: number;
  collectedAhead: number[];
  window: string | null;
  lockerOpened: boolean;
}

export const DEFAULT_ISLAND: IslandProgress = {
  stage: 0, delivered: {}, supplies: {}, searches: 0, collectedAhead: [], window: null, lockerOpened: false,
};

export type IslandAction =
  | { type: "collect"; index: number }
  | { type: "craft-reflective"; item: keyof typeof REFLECTIVE_CRAFTS }
  | { type: "find-key" | "open-locker" | "craft-float" | "claim-ring" }
  | { type: "deliver" | "store" | "take"; item: string };

const BEACH_FINDS_PER_TRIP = 3;

export function islandBeachFinds(island: IslandProgress, tripStart: number) {
  return Array.from({ length: BEACH_FINDS_PER_TRIP }, (_, slot) => {
    const index = tripStart + slot;
    const item = index === 0 ? "island-logbook" : WASH_UPS[(index - 1) % WASH_UPS.length];
    return { index, item, slot };
  }).filter(({ index }) => index >= island.searches && !island.collectedAhead.includes(index));
}

export function updateIsland(
  island: IslandProgress,
  inventory: Record<string, number>,
  action: IslandAction,
  tripStart: number,
  night: boolean,
) {
  const next = { ...island };
  const bag = { ...inventory };
  const count = (item: string) => bag[item] || 0;
  const add = (item: string) => { bag[item] = count(item) + 1; };

  switch (action.type) {
    case "claim-ring":
      if (count(LIFE_RING)) return null;
      add(LIFE_RING);
      break;
    case "collect": {
      const find = islandBeachFinds(island, tripStart).find(({ index }) => index === action.index);
      if (!find) return null;
      add(find.item);
      const collected = new Set([...next.collectedAhead, find.index]);
      while (collected.delete(next.searches)) next.searches++;
      next.collectedAhead = [...collected];
      break;
    }
    case "deliver": {
      const project = ISLAND_PROJECTS[next.stage];
      if (!project || count(action.item) < 1) return null;
      const needs: Record<string, number> = project.needs;
      const glass = ISLAND_GLASS.some(id => id === action.item);
      const requirement = glass ? "window-glass" : action.item;
      if (!Object.prototype.hasOwnProperty.call(needs, requirement) || (next.delivered[requirement] || 0) >= needs[requirement]) return null;
      bag[action.item]--;
      if (glass) next.window = action.item;
      next.delivered = { ...next.delivered, [requirement]: (next.delivered[requirement] || 0) + 1 };
      if (Object.entries(needs).every(([id, amount]) => next.delivered[id] >= amount)) {
        next.stage++;
        next.delivered = {};
      }
      break;
    }
    case "store":
    case "take": {
      if (next.stage < ISLAND_PROJECTS.length || !ISLAND_SUPPLIES.some(id => id === action.item)) return null;
      const stored = next.supplies[action.item] || 0;
      const storing = action.type === "store";
      if (storing ? count(action.item) < 1 : stored < 1) return null;
      bag[action.item] = count(action.item) + (storing ? -1 : 1);
      next.supplies = { ...next.supplies, [action.item]: stored + (storing ? 1 : -1) };
      break;
    }
    case "find-key":
      if (next.stage < 3 || !night || next.lockerOpened || count("island-saltworn-key")) return null;
      add("island-saltworn-key");
      break;
    case "open-locker":
      if (next.stage < 3 || !night || next.lockerOpened || !count("island-saltworn-key")) return null;
      next.lockerOpened = true;
      add("island-fishing-float");
      break;
    case "craft-reflective": {
      const recipe = REFLECTIVE_CRAFTS[action.item];
      const glass = harborRewardId("Reflective Sea Glass");
      if (!recipe || !count(glass) || !count(recipe.material)) return null;
      bag[glass]--;
      bag[recipe.material]--;
      add(action.item);
      break;
    }
    case "craft-float":
      if (!count("fishing-net") || !count("island-glass-ball")) return null;
      bag["fishing-net"]--;
      bag["island-glass-ball"]--;
      add("island-fishing-float");
      break;
  }
  return { island: next, inventory: bag };
}
