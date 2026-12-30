export const LIFE_RING = "island-life-ring";
export const HARBOR_GLOBE = "harbor-interactive-shoreline-world-globe";
export const harborArt = (asset: string) => `/images/offshore-island/harbor/${asset}.webp`;
export const HARBOR_MODES = ["Calm Cove", "Incoming Tide", "Double Ring"] as const;
export const HARBOR_BALLS = ["Practice Ball", "Striped Beach Ball", "Bouncy Cork Ball", "Glass Fishing Float Ball"] as const;
export const HARBOR_TIERS = [
  { name: "Calm Cove", badge: "First Splash", requirement: "Land a ringer", rewards: ["Seafoam Sea Glass", "Frosted White Sea Glass", "Restored Canvas Life Ring"] },
  { name: "Steady Hand", badge: "Cove Tosser", requirement: "Score 3 lifetime ringers", rewards: ["Coastal Paint Set"] },
  { name: "Tide Rhythm", badge: "Wave Reader", requirement: "Score 3 ringers in a row in Incoming Tide", rewards: ["Weathered Copper", "Brass Fittings", "Brass Ring Mount"] },
  { name: "Breeze Master", badge: "Wind Whisperer", requirement: "Score with the Striped Beach Ball in a coastal wind", rewards: ["Swirl Sea Glass", "Bonfire Sea Glass"] },
  { name: "Heavy Arc", badge: "Buoy Builder", requirement: "Score 10 lifetime ringers", rewards: ["Sea Pottery", "Barnacle Key", "Glass Fishing Float Ball"] },
  { name: "Twin Rings", badge: "Harbor Ace", requirement: "Score in both rings in Double Ring", rewards: ["Lavender Sea Glass", "Sun-Purple Sea Glass", "Painted Harbor Buoys"] },
  { name: "Night Watch", badge: "Beacon Keeper", requirement: "Score 25 lifetime ringers or toss at night", rewards: ["Reflective Sea Glass", "Vaseline Sea Glass", "Lantern-Lit Life Ring"] },
  { name: "Shoreline Legend", badge: "Sanctuary Skipper", requirement: "Score 50 lifetime ringers and unlock every ball", rewards: ["Fresnel Prism Shards", "Interactive Shoreline World Globe"] },
] as const;
export const harborRewardId = (name: string) => `harbor-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

export const MOORING_LEVELS: number[][][] = [
  [[0,0,0,1],[1,1,1,0],[]],
  [[1,1,0,0],[0,0,1,1],[]],
  [[0,2,0,0],[0,1,2,2],[1,2,1,1],[]],
  [[0,0,1,2],[0,1,1,1],[2,2,2,0],[]],
  [[1,1,3,3],[3,2,2,0],[0,1,0,1],[2,3,0,2],[]],
  [[3,1,2,1],[2,2,1,2],[0,0,3,0],[0,3,1,3],[],[]],
  [[1,3,3,2],[0,1,3,3],[1,2,1,2],[2,0,0,0],[],[]],
  [[0,2,3,1],[0,1,1,0],[3,2,3,1],[3,0,2,2],[],[]],
  [[0,3,0,1],[3,1,2,3],[0,0,2,3],[1,2,2,1],[],[]],
];
export const FOG_LEVEL = 8;
export const BUOYS = ["Beacon Red", "Weathered Navy", "Seafoam", "Sun-Bleached Coral"];
export const buoyName = (id: number, level: number) => level >= 5 ? `${BUOYS[id]}, ${["solid", "striped", "dotted", "banded"][id]}` : BUOYS[id];
export const tiedLane = (lane: number[]) => lane.length === 4 && lane.every(id => id === lane[0]);

export const GLOBE_ZONES = ["Lighthouse Cove", "Traveler’s Depot", "Benthic Pocket", "Coconut Grove", "Visiting boat routes", "Harbor mini-games"] as const;
export const REFLECTIVE_CRAFTS = {
  "harbor-cove-mirror": { name: "Driftwood-Framed Cove Mirror", material: "raw-driftwood-arch" },
  "harbor-gazing-globe": { name: "Reflective Garden Gazing Globe", material: "island-glass-ball" },
} as const;

export interface HarborProgress {
  unlocked: boolean;
  tier: number;
  ringers: number;
  tosses: number;
  tideStreak: number;
  tideRecord: number;
  windRinger: boolean;
  twinRings: number;
  nightToss: boolean;
  level: number;
  lanes: number[][] | null;
  undo: number[][][];
  solved: number[];
  globeMarks: number[];
}
export const DEFAULT_HARBOR: HarborProgress = {
  unlocked: false, tier: 0, ringers: 0, tosses: 0, tideStreak: 0, tideRecord: 0, windRinger: false, twinRings: 0,
  nightToss: false, level: 0, lanes: null, undo: [], solved: [], globeMarks: [],
};
export type HarborAction =
  | { type: "toss"; mode: number; ball: number; angle: number; power: number; target: number; night: boolean }
  | { type: "move"; from: number; to: number }
  | { type: "level"; level: number }
  | { type: "mark-zone"; zone: number }
  | { type: "undo" | "reset" };

export const ballAvailable = (tier: number, ball: number) => Number.isInteger(ball) && ball >= 0 &&
  ball <= (tier >= 5 ? 3 : tier >= 2 ? 2 : tier >= 1 ? 1 : 0);
export function harborTarget(mode: number, tosses: number, target: number) {
  const phase = tosses % 4;
  return { angle: mode === 0 ? [3, 3, 4, 3][phase] : mode === 1 ? [2, 4, 5, 3][phase] : target === 0 ? 2 : 4,
    power: mode === 0 ? 3 : mode === 1 ? [4, 4, 5, 4][phase] : target === 0 ? 3 : 5,
    wind: mode === 0 ? 0 : [1, -1, 1, -1][phase] };
}

export function harborAimingHint(mode: number, tosses: number, target: number, ball: number) {
  const ring = harborTarget(mode, tosses, target);
  return { angle: ring.angle - (ball === 1 ? ring.wind : 0), power: ring.power + (ball === 3 ? 1 : 0), ring };
}

export function harborLanes(progress: HarborProgress) {
  return progress.lanes ?? MOORING_LEVELS[progress.level];
}
export function canMoor(lanes: number[][], from: number, to: number) {
  const source = lanes[from];
  const destination = lanes[to];
  return !!source && !!destination && from !== to && source.length > 0 && !tiedLane(source) &&
    destination.length < 4 && (!destination.length || source[source.length - 1] === destination[destination.length - 1]);
}
export function updateHarbor(progress: HarborProgress, action: HarborAction) {
  if (!progress.unlocked) return null;
  if (action.type === "toss") {
    const { mode, ball, angle, power, target, night } = action;
    if (!Number.isInteger(mode) || mode < 0 || mode > 2 || !ballAvailable(progress.tier, ball) ||
        !Number.isInteger(angle) || angle < 1 || angle > 5 || !Number.isInteger(power) || power < 1 || power > 6 ||
        (target !== 0 && !(mode === 2 && target === 1))) return null;
    const hint = harborAimingHint(mode, progress.tosses, target, ball);
    const error = Math.abs(angle - hint.angle) + Math.abs(power - hint.power);
    const assisted = error === 1 && progress.tier >= 4 && progress.tosses % 5 === 4;
    const landed = error === 0 || assisted;
    const next = { ...progress, tosses: progress.tosses + 1, ringers: progress.ringers + Number(landed) };
    if (mode === 1) {
      next.tideStreak = landed ? next.tideStreak + 1 : 0;
      next.tideRecord = Math.max(next.tideRecord, next.tideStreak);
    }
    if (mode !== 0 && ball === 1 && landed) next.windRinger = true;
    if (mode === 2 && landed) next.twinRings |= 1 << target;
    if (night) next.nightToss = true;
    const met = [next.ringers >= 1, next.ringers >= 3, next.tideRecord >= 3, next.windRinger,
      next.ringers >= 10, next.twinRings === 3, next.ringers >= 25 || next.nightToss, next.ringers >= 50];
    while (met[next.tier]) next.tier++;
    const result = assisted ? progress.tosses % 2 === 0 ? "Seaweed nudged the ball in. Ringer!" : "Boo peeked out and nudged the ball in. Ringer!" : landed ? "Plop! Ringer." :
      error === 1 ? "The ball skimmed the rim and bobbed back." : "Splash. The ball floated back for another try.";
    const badges = HARBOR_TIERS.slice(progress.tier, next.tier).map(tier => tier.badge);
    const message = badges.length ? `${result} Earned ${badges.join(", ")}.${progress.tier < 5 && next.tier >= 5 ? " Harbor Buoy Sort is unlocked." : ""}` : result;
    return { progress: next, message, sound: landed ? "ringer" : error === 1 ? "rim" : "splash" };
  }

  if (action.type === "mark-zone") {
    const zone = GLOBE_ZONES[action.zone];
    if (progress.tier < 8 || !zone) return null;
    const marked = progress.globeMarks.includes(action.zone);
    const globeMarks = marked ? progress.globeMarks.filter(id => id !== action.zone) : [...progress.globeMarks, action.zone];
    return { progress: { ...progress, globeMarks }, message: `${zone} ${marked ? "marker cleared" : "marked"}.`, sound: "" };
  }
  if (progress.tier < 5) return null;
  if (action.type === "level") {
    if (!MOORING_LEVELS[action.level] || (action.level !== FOG_LEVEL && action.level > 0 && !progress.solved.includes(action.level - 1))) return null;
    return { progress: { ...progress, level: action.level, lanes: null, undo: [] }, message: "Moorings ready.", sound: "" };
  }
  if (action.type === "reset") return { progress: { ...progress, lanes: null, undo: [] }, message: "Moorings reset.", sound: "" };
  if (action.type === "undo") {
    const lanes = progress.undo[progress.undo.length - 1];
    if (!lanes) return null;
    return { progress: { ...progress, lanes, undo: progress.undo.slice(0, -1) }, message: "Last move undone.", sound: "" };
  }
  if (action.type !== "move") return null;
  const lanes = harborLanes(progress);
  if (!canMoor(lanes, action.from, action.to)) return { progress, message: "That lane needs space and a matching front buoy.", sound: "bump" };
  const arrangement = lanes.map(lane => [...lane]);
  const picked = arrangement[action.from].pop()!;
  const destination = arrangement[action.to];
  destination.push(picked);
  const complete = arrangement.every(lane => lane.length === 0 || tiedLane(lane));
  const secured = tiedLane(destination);
  const solved = complete && !progress.solved.includes(progress.level) ? [...progress.solved, progress.level] : progress.solved;
  const message = complete ? "Level complete. All moorings are sorted!" :
    secured ? `Lane ${action.to + 1} tied off with four matching buoys.` :
      `Moved ${buoyName(picked, progress.level)} to lane ${action.to + 1}.`;
  return { progress: { ...progress, lanes: arrangement, undo: [...progress.undo, lanes], solved },
    message, sound: complete ? "complete" : secured ? "tied" : `drop${destination.length}` };
}
