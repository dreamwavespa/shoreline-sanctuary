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

export const NEW_YEAR_BALL = "new-year-sea-glass-ball";
export const CADENCE_NEW_YEAR_WISH = "new-year-cadence-wish";
export const LANTERN_BY_THE_SHORE = "new-year-lantern-by-the-shore";
export const NEW_YEAR_ART = "/images/NewYear/";

export const NEW_YEAR_KEEPSAKES = {
  "new-year-sparkler-lantern": {
    day: 1, image: "lantern.webp",
    name: "Sparkler Sea Glass Lantern", action: "Light the Sparkler Sea Glass Lantern",
    clue: "Look for a faint golden glimmer along the shore at the Beach.",
    sound: "newYearLantern", effect: "Tiny golden sparks spill from the lantern and a gentle chime rings.",
    ornament: "✦", description: "A hand-blown jar of champagne, frosted gold, and iridescent white sea glass.",
  },
  "new-year-tide-hourglass": {
    day: 3, image: "hourglass.webp",
    name: "Tide-Turned Hourglass", action: "Flip the Tide-Turned Hourglass",
    clue: "Check the Lighthouse Library for a clue about sand that came from the sea.",
    sound: "newYearHourglass", effect: "The hourglass turns and soft waves roll in.",
    ornament: "", description: "A driftwood-and-brass hourglass filled with pearl dust and crushed blue sea glass.",
  },
  "new-year-starlight-rattle": {
    day: 5, image: "rattle.webp",
    name: "Baby Cadence’s Starlight Rattle", action: "Shake Baby Cadence’s Starlight Rattle",
    clue: "Make a wish for Cadence at the sea-glass ball, then visit her nursery.",
    sound: "newYearRattle", effect: "The pearl-shell rattle chimes and sends up tiny star bubbles.",
    ornament: "✧", description: "A carved pearl-shell rattle with tiny, glowing sea pebbles inside.",
  },
  "new-year-firework-tea": {
    day: 7, image: "tea-set.webp",
    name: "Firework Fizz Tea Set", action: "Pour Firework Fizz Tea",
    clue: "Look for fireworks small enough to fit in a teacup in the lighthouse’s downstairs tea room.",
    sound: "newYearTea", effect: "Shimmering bubbles rise from the kelp-blossom tea and pop like distant fireworks.",
    ornament: "◌", description: "A pearlescent porcelain teapot and cups filled with shimmering kelp-blossom tea.",
  },
} as const;

export type NewYearKeepsakeId = keyof typeof NEW_YEAR_KEEPSAKES;
export const NEW_YEAR_KEEPSAKE_IDS = Object.keys(NEW_YEAR_KEEPSAKES) as NewYearKeepsakeId[];

export function newYearKeepsakeAvailable(id: NewYearKeepsakeId, cadenceWished: boolean, date = new Date()) {
  return newYearCelebrationYear(date) !== null && date.getDate() >= NEW_YEAR_KEEPSAKES[id].day
    && (id !== "new-year-starlight-rattle" || cadenceWished);
}

export function newYearBallStyle(date = new Date()) {
  const month = date.getMonth();
  if (month >= 2 && month <= 4) return { file: "ball-spring.webp", colors: "Seafoam and rose quartz" };
  if (month >= 5 && month <= 7) return { file: "ball-summer.webp", colors: "Sun-amber and turquoise" };
  if (month >= 8 && month <= 10) return { file: "ball-autumn.webp", colors: "Amber and deep teal" };
  return { file: "sea-glass-ball.webp", colors: "Frosted ice-blue and silver" };
}
