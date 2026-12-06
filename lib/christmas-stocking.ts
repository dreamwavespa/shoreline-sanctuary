export const CHRISTMAS_STOCKING = "sewing-fluffy-christmas-stocking";
export const CHRISTMAS_STOCKING_ART = "/images/Christmas/Gifts/Fluffy-Christmas-Stocking.webp";
export const ADVENT_STOCKING = "advent-snowflake-stocking";
export const HANDMADE_SNOWFLAKE_STOCKING = "sewing-fluffy-snowflake-stocking";
export const SNOWFLAKE_SHELL_CHARM = "snowflake-shell-charm";
export const HUT_DISPLAYS_KEY = "shoreline-hut-displays-v1";

const LIGHTHOUSE_GIFT = "lighthouse-stocking:left:";
const LIGHTHOUSE_THANKS = "lighthouse-stocking:received";

export function lighthouseStockingStatus(crafted: readonly string[], today: string) {
  const left = crafted.find(entry => entry.startsWith(LIGHTHOUSE_GIFT));
  const received = crafted.includes(LIGHTHOUSE_THANKS);
  return { left: Boolean(left), received, ready: Boolean(left && !received && today > left.slice(LIGHTHOUSE_GIFT.length)) };
}

export function recordLighthouseStocking(crafted: readonly string[], action: "leave" | "collect", today: string) {
  const status = lighthouseStockingStatus(crafted, today);
  if (action === "leave") return status.left ? null : [...crafted, LIGHTHOUSE_GIFT + today];
  return status.ready ? [...crafted, LIGHTHOUSE_THANKS] : null;
}

export function availableSnowflakeStockings(inventoryCount: number) {
  try {
    const displays = JSON.parse(window.localStorage.getItem(HUT_DISPLAYS_KEY) || "{}") as Record<string, unknown>;
    return Math.max(0, inventoryCount - Object.values(displays).filter(id => id === HANDMADE_SNOWFLAKE_STOCKING).length);
  } catch {
    return inventoryCount;
  }
}
export const FOREVER_SNOWMAN = "forever-snowman";
export const HOT_COCOA_PLUSHY = "sewing-hot-cocoa-plushy";
export const WINTER_SPICE_DRINK = "food-winter-spice-drink";
export const FLUFFY_SNOWBALL_COOKIES = "food-fluffy-snowball-cookies";

const HUNG = "christmas-stocking:hung:";
const OPENED = "christmas-stocking:opened:";
const UNLOCKED = "christmas-stocking:patterns";

export const stockingPatternsUnlocked = (crafted: readonly string[]) => crafted.includes(UNLOCKED);
export const isStockingRecipe = (id: string) => id === WINTER_SPICE_DRINK || id === FLUFFY_SNOWBALL_COOKIES;

export function christmasStockingStatus(crafted: readonly string[], now = new Date()) {
  const december = now.getMonth() === 11;
  const year = now.getFullYear();
  const hung = crafted.find(entry => entry.startsWith(HUNG) && !crafted.includes(OPENED + entry.slice(HUNG.length)));
  const hungYear = hung ? Number(hung.slice(HUNG.length)) : null;
  const openedThisYear = crafted.includes(OPENED + year);
  return {
    december, year, hungYear, openedThisYear,
    canHang: december && now.getDate() < 25 && hungYear === null && !openedThisYear,
    canOpen: hungYear !== null && (year > hungYear || (year === hungYear && december && now.getDate() >= 25)),
  };
}

export function hangChristmasStocking(crafted: string[], year: number) {
  return [...crafted, HUNG + year];
}

export function openChristmasStocking(crafted: string[], year: number) {
  return stockingPatternsUnlocked(crafted) ? [...crafted, OPENED + year] : [...crafted, OPENED + year, UNLOCKED];
}

export const CHRISTMAS_STOCKING_REWARDS = [
  { itemId: "winter-everlasting-snowball-small", count: 1 },
  { itemId: "winter-everlasting-snowball-medium", count: 1 },
  { itemId: "winter-everlasting-snowball-large", count: 1 },
  { itemId: "sand-starlight-snow", count: 3 },
  { itemId: FOREVER_SNOWMAN, count: 1 },
] as const;
