export const CHRISTMAS_STOCKING = "sewing-fluffy-christmas-stocking";
export const CHRISTMAS_STOCKING_ART = "/images/Christmas/Gifts/Fluffy-Snowflake-Stocking.png";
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
