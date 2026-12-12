export const NEW_YEAR_TITLE = "New Year’s Wishing Celebration";

export const NEW_YEAR_WISH_ITEMS = [
  ["raw-driftwood-arch", "wood"],
  ["shell-sanddollar", "sand dollars"],
  ["glowing-wax", "wax"],
  ["white-porcelain-clay", "porcelain clay"],
  ["advent-sea-glitter", "glitter"],
  ["advent-snowflake-pearls", "snowflake pearl"],
  ["moonwashed-shell", "moonwashed shells"],
  ["kitchen-fresh-water-bottle", "fresh water"],
] as const;

export function newYearCelebrationYear(date = new Date()) {
  return date.getMonth() === 0 && date.getDate() <= 7 ? date.getFullYear() : null;
}

export function newYearWishKey(year: number) {
  return `new-year-wishes-${year}`;
}

export function newYearRewards(itemIds: readonly string[]) {
  const unique = [...new Set(itemIds)];
  if (unique.length !== 3 || !unique.every(id => NEW_YEAR_WISH_ITEMS.some(([eligible]) => eligible === id))) {
    return [];
  }
  return unique;
}
