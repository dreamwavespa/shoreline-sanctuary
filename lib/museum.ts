import { RESTORED_ANTIQUE_IDS } from "./antique-restoration";
import { ITEMS } from "./items";

export const MUSEUM_BOTTLE = "barnabys-museum";
export const MUSEUM_KEY = "antique-museum-key";
export const FOSSIL = "tidepool-ammonite-fossil";

export const MUSEUM_CASES = [
  { name: "Rare Pearls", ids: Object.keys(ITEMS).filter(id => ITEMS[id].category === "pearl" || ["pearl-deepsea", "advent-snowflake-pearls"].includes(id)) },
  { name: "Crystals", ids: ["ancient-tide-crystal", "shoreline-looking-glass", "winter-everlasting-ice-crystal", "cave-calcite", "rough-enhydro", "included-quartz", "glowing-fluorite", "tidal-heart", "polished-enhydro", "sea-diamond"] },
  { name: "Shells", ids: Object.keys(ITEMS).filter(id => (ITEMS[id].category === "shell" && id !== "shell-sanddollar") || ["whispering-seashell", "trophy-nautilus"].includes(id)) },
  { name: "Fossils", ids: [FOSSIL] },
  { name: "Antiques", ids: [
    "locket", "tide-trinket-locket", "tide-trinket-compass", "antique-captains-compass",
    "trophy-compass", "tarnished-compass", "display-mariners-compass", "trophy-brass-dial",
    "trophy-ship-bell", "ship-in-a-bottle", "shipwreck-teapot-restored", ...RESTORED_ANTIQUE_IDS,
  ] },
  { name: "Old Coins", ids: ["old-coin", "captains-coin", "bag-old-coins"] },
];

const coveFinds = ["ancient-tide-crystal", "rainbow-clear-pearl", "whispering-seashell", "shoreline-looking-glass", FOSSIL];
const caveFinds = ["cave-calcite", "rough-enhydro", "included-quartz", "glowing-fluorite", "tidal-heart", "polished-enhydro"];

export function museumFindHint(id: string): string | undefined {
  if (RESTORED_ANTIQUE_IDS.includes(id)) return "Restore an inventory find in Kaiana’s studio at the Cottage.";
  if (id === "old-coin") return "Check sealed frosted bottles for a bonus find.";
  if (["antique-captains-compass", "captains-coin", "ship-in-a-bottle"].includes(id)) return "Open sealed salvage cargo from Shelby.";
  if (["tide-trinket-locket", "tide-trinket-compass"].includes(id)) return "Search the Hidden Cove for tide trinkets.";
  if (id === "trophy-compass") return "Open the locked treasure chest in the Hidden Cove.";
  if (id === "trophy-ship-bell") return "Follow the Reef Guardian bottle quest.";
  if (id === "trophy-brass-dial") return "Follow the Star-Gazer bottle quest.";
  if (id === "display-mariners-compass") return "Bring a Tarnished Compass to Kaiana through her Sunken Relic quest.";
  if (id === "shipwreck-teapot-restored") return "Restore the teapot fragments from the deeper Tide Pool.";
  if (coveFinds.includes(id)) return "Search the deeper Tide Pool in the Cove.";
  if (caveFinds.includes(id)) return "Explore the offshore Crystal Cave and its crystal activities.";
  if (id.startsWith("winter-")) return "Look for winter finds around Snowy’s Winter Cove.";
  if (["pearl-cream", "pearl-chocolate", "pearl-globe"].includes(id)) return "Look for this pearl in the Hidden Cove.";
  if (id === "advent-snowflake-pearls") return "Check the Christmas Advent gifts.";
  if (id === "sea-diamond") return "Get to know Kaiana and check her friendship rewards.";
  if (id === "trophy-nautilus") return "Follow the Marine Biologist’s bottle quest.";
}

const supplies = {
  "sea-glitter": { id: "glitter", count: 2, label: "2 Sea Glitter" },
  "glowing-wax": { id: "glowing-wax", count: 1, label: "1 Glowing Wax" },
  "sand-dollars": { id: null, count: 3, label: "3 Sand Dollars" },
  driftwood: { id: "raw-driftwood-arch", count: 2, label: "2 Driftwood" },
};

export type MuseumSupply = keyof typeof supplies;
export const MUSEUM_SUPPLIES = Object.entries(supplies) as [MuseumSupply, (typeof supplies)[MuseumSupply]][];

const collectorFinds = [FOSSIL, "ancient-tide-crystal", "rainbow-clear-pearl", "whispering-seashell", "winter-everlasting-ice-crystal"];

export function museumSwapOffer(day: string) {
  const week = Math.floor(Date.parse(day + "T00:00:00Z") / 604_800_000);
  return { week, itemId: collectorFinds[week % collectorFinds.length] };
}

export interface MuseumState {
  opened: boolean;
  displayed: string[];
  lastSwapWeek: number | null;
  fossilRubbing: boolean;
}

export const EMPTY_MUSEUM: MuseumState = { opened: false, displayed: [], lastSwapWeek: null, fossilRubbing: false };

export type MuseumAction =
  | { type: "unlock" | "rub" }
  | { type: "display" | "donate" | "return" | "swap"; itemId: string }
  | { type: "trade"; itemId: string; supply: MuseumSupply };

type MuseumInventory = { museum: MuseumState; inventory: Record<string, number>; sandDollars: number };

export function hasMuseumSpare(state: MuseumInventory, id: string) {
  return (state.inventory[id] || 0) > (state.museum.displayed.includes(id) ? 0 : 1);
}

export function updateMuseum(state: MuseumInventory, action: MuseumAction, day: string) {
  const { museum, inventory, sandDollars } = state;
  const change = (patch: Partial<MuseumInventory>, message: string) => ({ next: { ...state, ...patch }, message });
  if (action.type === "unlock") {
    if (museum.opened || !inventory[MUSEUM_KEY]) return null;
    return change({ museum: { ...museum, opened: true }, inventory: { ...inventory, [MUSEUM_KEY]: inventory[MUSEUM_KEY] - 1 } },
      "Barnaby unlocked Shoreline Museum! The entrance is in the Lighthouse Library.");
  }
  if (!museum.opened) return null;
  if (action.type === "rub") {
    if (museum.fossilRubbing || !(inventory[FOSSIL] > 0 || museum.displayed.includes(FOSSIL))) return null;
    return change({ museum: { ...museum, fossilRubbing: true } }, "Barnaby made a fossil rubbing for the Lighthouse Library.");
  }
  if (!("itemId" in action)) return null;
  const id = action.itemId;
  if (!MUSEUM_CASES.some(group => group.ids.includes(id))) return null;
  const { name } = ITEMS[id];
  const count = inventory[id] || 0;
  const displayed = museum.displayed.includes(id);
  const restoredAntique = RESTORED_ANTIQUE_IDS.includes(id);
  if (action.type === "donate") {
    if (!restoredAntique || !count || displayed) return null;
    return change({ museum: { ...museum, displayed: [...museum.displayed, id] }, inventory: { ...inventory, [id]: count - 1 } },
      `Barnaby added your ${name} to the Antiques Case.`);
  }
  if (action.type === "display") {
    if (restoredAntique || !count || displayed) return null;
    return change({ museum: { ...museum, displayed: [...museum.displayed, id] }, inventory: { ...inventory, [id]: count - 1 } },
      `${name} is now on display.`);
  }
  if (action.type === "return") {
    if (restoredAntique || !displayed) return null;
    return change({ museum: { ...museum, displayed: museum.displayed.filter(item => item !== id) }, inventory: { ...inventory, [id]: count + 1 } },
      `${name} was returned to your inventory.`);
  }
  if (!hasMuseumSpare(state, id)) return null;
  if (action.type === "swap") {
    const offer = museumSwapOffer(day);
    if (museum.lastSwapWeek === offer.week || ITEMS[id].rarity !== "rare" || id === offer.itemId ||
      inventory[offer.itemId] > 0 || museum.displayed.includes(offer.itemId)) return null;
    return change({ museum: { ...museum, lastSwapWeek: offer.week }, inventory: { ...inventory, [id]: count - 1, [offer.itemId]: 1 } },
      `Barnaby swapped your spare ${name} for ${ITEMS[offer.itemId].name}.`);
  }
  if (action.type !== "trade") return null;
  const supply = supplies[action.supply];
  if (!supply) return null;
  const nextInventory = { ...inventory, [id]: count - 1 };
  if (supply.id) nextInventory[supply.id] = (nextInventory[supply.id] || 0) + supply.count;
  return change({ inventory: nextInventory, sandDollars: sandDollars + (supply.id ? 0 : supply.count) },
    `Barnaby traded your spare ${name} for ${supply.label}.`);
}
