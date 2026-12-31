"use client";
import { CRYSTAL_BOWL_ITEM, CRYSTAL_IDS, readCrystalBowl, type CrystalBowl } from "./crystal-bowl";
import {
  POSTCARD_RECIPIENTS, RETREAT_POSTCARDS, RETREAT_PATTERN_SHELLS, readRetreatPostcards, readRetreatShellPattern,
  type PostcardRecipient, type RetreatPostcardId, type RetreatPostcards,
} from "./retreat-postcards";
import type { SpaTreatmentId } from "./spa-recipes";
import { DEFAULT_OFFSHORE, advanceOffshore, frostNightKey, type OffshoreAction, type OffshoreProgress, type DockCatch } from "./offshore";
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  availableBottleTopics, bottlePenQuestStarted, BOTTLE_NOTE_LIMIT, BOTTLE_PAPER, BOTTLE_REPLY_DELAY,
  BOTTLE_TOPICS, EMPTY_BOTTLE, SEASHELL_PEN, type BottleLetter, type BottleTopicId,
} from "./bottleMail";
import { ITEMS } from "./items";
import { DEFAULT_HARBOR, HARBOR_TIERS, harborRewardId, updateHarbor, type HarborAction, type HarborProgress } from "./harbor-games";
import { DEFAULT_ISLAND, ISLAND_PROJECTS, updateIsland, type IslandAction, type IslandProgress } from "./island";
import { restoreAntiqueInventory } from "./antique-restoration";
import {
  CADENCE_NEW_YEAR_WISH, LANTERN_BY_THE_SHORE, NEW_YEAR_BALL, newYearCelebrationYear,
  newYearKeepsakeAvailable, newYearRewards, newYearWishKey, type NewYearKeepsakeId,
} from "./new-year";
import { CHRISTMAS_STOCKING, CHRISTMAS_STOCKING_REWARDS, HANDMADE_SNOWFLAKE_STOCKING, HOT_COCOA_PLUSHY, SNOWFLAKE_SHELL_CHARM, availableSnowflakeStockings, recordLighthouseStocking, christmasStockingStatus, hangChristmasStocking, isStockingRecipe, openChristmasStocking, stockingPatternsUnlocked } from "./christmas-stocking";
import { checkedThisShorelineDay, shorelineDayKey } from "./shoreline-day";
import { DEFAULT_GARDEN_GAZING_GLOBE, updateGardenGazingGlobe, type GardenGazingGlobe } from "./garden-gazing-globe";
import { CURRENT_RIDE_KEEPSAKE, CURRENT_RIDE_REWARDS, type CurrentRideReward } from "./current-ride-exchange";
import { SEALED_JOURNALS, rollChestRewards, type ChestKind } from "./shoreline-treasures";
import { EMPTY_COVE_LOBSTER_TRAP, TRAP_DESTINATIONS, SHELBY_PACKET_SEEDS, nextTrapReleaseMilestone,
  pendingShelbySeedPackets, readLegacyCoveLobsterTrap, type CoveLobsterTrap } from "./coveLobsterTrap";
import { currentShelbyOrder, shelbyMysteryCargo, canPackItem, isPackageComplete } from "./shelbyShipping";
import { SFX_FILES } from "./media";
import { QuestDef } from "./quests";
import { favoriteGiftDiscoveryKey, MAEVE_GIFT_IDS, VILLAGERS } from "./villagers";
import { getShopDateKey, SEAWEED_DISCOVERIES, seaweedSalePrice, SHOP_STOCK, GLAZE_PACKS } from "./shop";
import { EMPTY_MUSEUM, MUSEUM_BOTTLE, MUSEUM_KEY, updateMuseum, type MuseumAction, type MuseumState } from "./museum";
import { FOUND_BOTTLE_BONUSES, FOUND_BOTTLE_MESSAGES } from "./bottleFinds";
import { calculateJewelryValue, defaultJewelryName, JEWELRY_KIND_DETAILS, jewelryMaterialIds, JewelryKind } from "./jewelry";
import { BOO_SAND_IDS, calculateSandBottleValue, CUSTOM_SAND_ACCENT_IDS, CUSTOM_SAND_IDS, defaultSandBottleName, getBooSands, getStardustNight, localDateKey } from "./customSandArt";
import { getScheduleStatus } from "./schedule";
import { getTravelingMerchantStock, isShelbyBlueprintNeeded } from "./travelingMerchants";
import { getOlliInkReward, OLLI_ART_BACKGROUNDS, OLLI_ART_PATTERNS, OLLI_ART_STAMPS, OLLI_INK_IDS, OlliHidingLocation } from "./olli";
import { NOTEBOOK_SECTIONS } from "./notebook";
import { COOKIES_AND_MILK_DISH, COOKIES_AND_MILK_RECIPE_CARD, KITCHEN_RECIPES, cookiesAndMilkUnlocked } from "./recipes";
import { BASIC_SHELL_PATTERNS, defaultPaintedShellName, NOTEBOOK_SHELL_PATTERNS, PAINTABLE_SHELL_IDS, SHELL_PAINT_COLORS, SUNNY_QUEST_PATTERN } from "./shellPainting";
import { AQUARIUM_SHELL_MILESTONES, aquariumDateKey, getAquariumSpecies, type AquariumResident } from "./aquarium";
import { getEarnedSeaGlassSisterRewards, getSeaGlassSisterItemGiftPool, sisterRewardClaimId } from "./seaGlassSisterRewards";

export type Screen = "beach" | "bucket" | "workshop" | "bottles" | "cove" | "lighthouse" | "reef" | "ship" | "sandbars" | "cottage" | "shop" | "grove";
export type Zone = "beach" | "lighthouse" | "underwater";

export interface WeatherForecast {
  id: "calm" | "low-tide" | "fog" | "wind" | "ship" | "storm" | "snow" | "cold";
  icon: string;
  title: string;
  message: string;
  effect: string;
}

export interface AudioSettings {
  master: number;
  music: number;
  ambience: number;
  musicMuted: boolean;
}

const NET_CUT_TARGET = 8;
const TRAP_PRY_TARGET = 6;
const ELLY_COOLDOWN_MS = 15000;
export const MARSHMALLOW_TREAT_COOLDOWN_MS = 30 * 60 * 1000;
export const BEE_VISIT_COOLDOWN_MS = 30 * 60 * 1000;

export interface SandcastleFeature {
  label: string;
  icon: string;
}

export interface SavedSandcastle {
  id: string;
  createdAt: number;
  features: Record<string, SandcastleFeature>;
  waveGifts: SandcastleFeature[];
}

export interface CustomJewelryPiece {
  id: string;
  kind: JewelryKind;
  name: string;
  materials: string[];
  value: number;
  favorite: boolean;
  createdAt: number;
}

export interface SavedFlowerArrangement {
 id:string; name:string; vaseId:string; stems:{id:string;slot:number}[]; createdAt:number;
}
export interface CustomSandBottle {
  id: string;
  name: string;
  layers: string[];
  accentId: string | null;
  shape?: "classic" | "leaf" | "moon";
  value: number;
  favorite: boolean;
  createdAt: number;
}

export interface OlliInkPicture {
  id: string;
  name: string;
  inkId: string;
  background: string;
  stamp: string;
  pattern: string;
  createdAt: number;
}

export interface PaintedShell {
  id: string;
  name: string;
  shellId: string;
  color: string;
  pattern: string;
  createdAt: number;
}

interface GameState {
  lilyPadRewardDate: string;
  retreatPostcards: RetreatPostcards;
  crystalBowl: CrystalBowl | null;
  jelloReadyAt: number;
  shelbyPacked: Record<string, number>;
  shelbyBoatTrapInstalled: boolean;
  coveLobsterTrap: CoveLobsterTrap;
  shelbyShipmentDate: string;
  shelbyShipmentCount: number;
  shelbyChartBonusPending: boolean;
  shelbyForecastDate: string;
  weatherForecastDate: string;
  windTreasureRewards: Record<string, string>;
  robinNestPlacedAt: number;
  robinBirdhousePlaced: boolean;
  robinNestDecorationsPlaced: boolean;
  robinNestRepairNeeded: boolean;
  robinNestStormDate: string;
  robinFeederRefills: number;
  robinFeederLastFilledAt: number;
  robinFeederPlaced: boolean;
  hummingbirdFeederPlaced: boolean;
  hummingbirdFeederFilledAt: number;
  robinGiftDate: string;
  robinGiftCount: number;
  robinBirdbathFilledAt: number;
  robinBirdbathCareDate: string;
  robinNestingSeason: string;
  robinNestingStage: number;
  robinNestingLastCheck: string;
  robinNestingCompleted: string[];
  robinWinterBubbleActive: boolean;
  weatherChartObservationDates: string[];
  offshore: OffshoreProgress;
  island: IslandProgress;
  harbor: HarborProgress;
  inventory: Record<string, number>;
  blueprints: string[];
  bucketCount: number;
  bucketsFilled: number;
  crafted: string[];
  originalBottleOpened: boolean;
  bottleHermitShellMatched: boolean;
  bottleSpyglassRestored: boolean;
  bottleLetters: BottleLetter[];
  questProgress: Record<string, boolean>;
  workshopUnlocked: boolean;
  totalCollected: number;
  audio: AudioSettings;
  rowboatRepaired: boolean;
  chestOpened: boolean;
  chestDailyClaimDate: string;
  chestDailyRewardItemId: string | null;
  hasDivingGear: boolean;
  netProgress: number;
  ghostNetCut: boolean;
  shipRestored: boolean;
  gameCompleted: boolean;
  ellyLastTap: number;
  snappyAwake: boolean;
  snappyFedCount: number;
  snappyChokerGifted: boolean;
  trapProgress: number;
  libbyRescued: boolean;
  libbyTrapBottleFound: boolean;
  marshmallowScratchCount: number;
  marshmallowGifted: boolean;
  marshmallowLastGiftAt: number;
  marshmallowBed: "none" | "fluffy" | "clamshell";
  saltyStreak: number;
  saltyTotalCatches: number;
  foundConstellations: string[];
  picnicBasketPlaced: boolean;
  umbrellaPlaced: boolean;
  hasBeachBag: boolean;
  seagullTraded: boolean;
  seagullTradeCount: number;
  seagullDismissedDate: string;
  raftInflated: boolean;
  raftAirLevel: number;
  sandbarsUnlocked: boolean;
  villagerGiftCounts: Record<string, number>;
  notebookDiscovered: Record<string, boolean>;
  coveTreasuresDiscovered: Record<string, boolean>;
  coveTimeCapsuleOpened: boolean;
  beachChest: ChestKind | null;
  beachChestChecks: Partial<Record<ChestKind, string>>;
  openedJournals: string[];
  notebookSeenCount: number;
  notebookRewardsClaimed: string[];
  sandcastleGallery: SavedSandcastle[];
  lookoutSightings: string[];
  kettleRecovered: boolean;
  weatherStationUnlocked: boolean;
  currentForecast: WeatherForecast | null;
  stormCleanupAvailable: boolean;
  stormCleanupCompletions: number;
  rainBarrelLevel: number;
  maeveTeaVisits: number;
  maeveFriendship: number;
  maeveLastConversationDate: string;
  maeveLastGiftDate: string;
  maeveRewardsClaimed: number[];
  groveNurseryAvailable: boolean;
  groveNurseryCompletions: number;
  groveNurserySeedMisses: number;
  tidePoolDiscoveries: string[];
  tidePoolSearchesCompleted: number;
  motherOfPearlMisses: number;
  penelopeRewardsClaimed: number;
  sandyStormHuntsCompleted: number;
  paintedShells: PaintedShell[];
  kaiBuriedTrades: number;
  mistyTradeDate: string;
  mistyTrades: number;
  mistyFriendshipRewardClaimed: boolean;
  sandDollars: number;
  seaweedDiscoveryPurchases: string[];
  foundBottleMessages: string[];
  museum: MuseumState;
  customJewelry: CustomJewelryPiece[];
  customSandBottles: CustomSandBottle[];
  flowerArrangements: SavedFlowerArrangement[];
  flowerDesigns: SavedFlowerArrangement[];
  booSandClaimDate: string;
  stardustClaimDate: string;
  hourglassHasStardust: boolean;
  booToolSetDelivered: boolean;
  honeybellStage: number;
  beeWaxClaimDate: string;
  gardenGazingGlobe: GardenGazingGlobe;
  beeLastVisitAt: number;
  beeHoneyMisses: number;
  beeVisits: number;
  coralCultivations: number;
  minaBakes: number;
  bubblesDeliveryDate: string;
  pearlRewardsClaimed: number;
  splashTrades: number;
  olliHidingLocation: OlliHidingLocation | null;
  olliHuntCheckDate: string;
  olliHuntMisses: number;
  olliHuntsCompleted: number;
  olliNotificationPending: boolean;
  olliClueStage: number;
  olliInkPictures: OlliInkPicture[];
  olliRingBestScore: number;
  olliRingRewardDate: string;
  aquariumResidents: AquariumResident[];
  pendingBabyFishId: string | null;
  releasedAquariumFish: string[];
  discoveredAquariumFish: string[];
  raisedAquariumFish: string[];
  aquariumCareDates: Record<string, string>;
  rareShellDisplays: string[];
  nightVisitorVisits: Record<string, number>;
  nightVisitorLastVisitDate: Record<string, string>;
}

export function windTreasureItem(date: string, slot: number): string {
  // Independent deterministic rolls avoid the almost-identical results from hashing consecutive slots.
  const pool = ["wind-glitter-ribbon", "wind-fabric-scrap", "wind-shell-button", "wind-glass-button", "wind-journal", "wind-bird-nest", "wind-bubble-lantern"];
  let hash = 2166136261;
  for (const char of `wind:${date}:slot:${slot}`) {
    hash ^= char.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  hash ^= hash >>> 16;
  hash = Math.imul(hash, 0x7feb352d);
  hash ^= hash >>> 15;
  hash = Math.imul(hash, 0x846ca68b);
  hash ^= hash >>> 16;
  const roll = (hash >>> 0) % 100;
  return roll < 27 ? pool[0] : roll < 54 ? pool[1] : roll < 76 ? pool[2] : roll < 87 ? pool[3] : roll < 95 ? pool[4] : roll < 98 ? pool[5] : pool[6];
}

// Keep the original algorithm for treasures collected before the selection update.
export function legacyWindTreasureItem(date: string, slot: number): string {
  const pool = ["wind-glitter-ribbon", "wind-fabric-scrap", "wind-shell-button", "wind-glass-button", "wind-journal", "wind-bird-nest", "wind-bubble-lantern"];
  let hash = 0;
  for (const char of `${date}:${slot}`) hash = (Math.imul(hash, 31) + char.charCodeAt(0)) | 0;
  const roll = (hash >>> 0) % 100;
  return roll < 27 ? pool[0] : roll < 54 ? pool[1] : roll < 76 ? pool[2] : roll < 87 ? pool[3] : roll < 95 ? pool[4] : roll < 98 ? pool[5] : pool[6];
}

export function savedWindTreasureItem(state: GameState, date: string, slot: number): string {
  const key = `wind-treasure:${date}:${slot}`;
  return state.windTreasureRewards?.[key] || (state.questProgress[key] ? legacyWindTreasureItem(date, slot) : windTreasureItem(date, slot));
}

const BUCKET_CAPACITY = 20;

const DEFAULT_STATE: GameState = {
  lilyPadRewardDate: "",
  retreatPostcards: {},
  crystalBowl: null,
  jelloReadyAt: 0,
  shelbyPacked: {},
  shelbyBoatTrapInstalled: false,
  coveLobsterTrap: EMPTY_COVE_LOBSTER_TRAP,
  shelbyShipmentDate: "",
  shelbyShipmentCount: 0,
  shelbyChartBonusPending: false,
  shelbyForecastDate: "",
  weatherForecastDate: "",
  windTreasureRewards: {},
  robinNestPlacedAt: 0,
  robinBirdhousePlaced: false,
  robinNestDecorationsPlaced: false,
  robinNestRepairNeeded: false,
  robinNestStormDate: "",
  robinFeederRefills: 0,
  robinFeederLastFilledAt: 0,
  robinFeederPlaced: false,
  hummingbirdFeederPlaced: false,
  hummingbirdFeederFilledAt: 0,
  robinGiftDate: "",
  robinGiftCount: 0,
  robinBirdbathFilledAt: 0,
  robinBirdbathCareDate: "",
  robinNestingSeason: "",
  robinNestingStage: 0,
  robinNestingLastCheck: "",
  robinNestingCompleted: [],
  robinWinterBubbleActive: false,
  weatherChartObservationDates: [],
  offshore: DEFAULT_OFFSHORE,
  island: DEFAULT_ISLAND,
  harbor: DEFAULT_HARBOR,
  inventory: {},
  blueprints: [],
  bucketCount: 0,
  bucketsFilled: 0,
  crafted: [],
  originalBottleOpened: false,
  bottleHermitShellMatched: false,
  bottleSpyglassRestored: false,
  bottleLetters: [],
  questProgress: {},
  workshopUnlocked: false,
  totalCollected: 0,
  audio: { master: 0.9, music: 0.8, ambience: 0.7, musicMuted: false },
  rowboatRepaired: false,
  chestOpened: false,
  chestDailyClaimDate: "",
  chestDailyRewardItemId: null,
  hasDivingGear: false,
  netProgress: 0,
  ghostNetCut: false,
  shipRestored: false,
  gameCompleted: false,
  ellyLastTap: 0,
  snappyAwake: false,
  snappyFedCount: 0,
  snappyChokerGifted: false,
  trapProgress: 0,
  libbyRescued: false,
  libbyTrapBottleFound: false,
  marshmallowScratchCount: 0,
  marshmallowGifted: false,
  marshmallowLastGiftAt: 0,
  marshmallowBed: "none",
  saltyStreak: 0,
  saltyTotalCatches: 0,
  foundConstellations: [],
  picnicBasketPlaced: false,
  umbrellaPlaced: false,
  hasBeachBag: false,
  seagullTraded: false,
  seagullTradeCount: 0,
  seagullDismissedDate: "",
  raftInflated: false,
  raftAirLevel: 0,
  sandbarsUnlocked: false,
  villagerGiftCounts: {},
  notebookDiscovered: {},
  coveTreasuresDiscovered: {},
  coveTimeCapsuleOpened: false,
  beachChest: null,
  beachChestChecks: {},
  openedJournals: [],
  notebookSeenCount: 0,
  notebookRewardsClaimed: [],
  sandcastleGallery: [],
  lookoutSightings: [],
  kettleRecovered: false,
  weatherStationUnlocked: false,
  currentForecast: null,
  stormCleanupAvailable: false,
  stormCleanupCompletions: 0,
  rainBarrelLevel: 0,
  maeveTeaVisits: 0,
  maeveFriendship: 0,
  maeveLastConversationDate: "",
  maeveLastGiftDate: "",
  maeveRewardsClaimed: [],
  groveNurseryAvailable: false,
  groveNurseryCompletions: 0,
  groveNurserySeedMisses: 0,
  tidePoolDiscoveries: [],
  tidePoolSearchesCompleted: 0,
  motherOfPearlMisses: 0,
  penelopeRewardsClaimed: 0,
  sandyStormHuntsCompleted: 0,
  paintedShells: [],
  kaiBuriedTrades: 0,
  mistyTradeDate: "",
  mistyTrades: 0,
  mistyFriendshipRewardClaimed: false,
  sandDollars: 8,
  seaweedDiscoveryPurchases: [],
  foundBottleMessages: [],
  museum: EMPTY_MUSEUM,
  customJewelry: [],
  customSandBottles: [],
  flowerArrangements: [],
  flowerDesigns: [],
  booSandClaimDate: "",
  stardustClaimDate: "",
  hourglassHasStardust: false,
  booToolSetDelivered: false,
  honeybellStage: 0,
  beeWaxClaimDate: "",
  gardenGazingGlobe: DEFAULT_GARDEN_GAZING_GLOBE,
  beeLastVisitAt: 0,
  beeHoneyMisses: 0,
  beeVisits: 0,
  coralCultivations: 0,
  minaBakes: 0,
  bubblesDeliveryDate: "",
  pearlRewardsClaimed: 0,
  splashTrades: 0,
  olliHidingLocation: null,
  olliHuntCheckDate: "",
  olliHuntMisses: 2,
  olliHuntsCompleted: 0,
  olliNotificationPending: false,
  olliClueStage: 0,
  olliInkPictures: [],
  olliRingBestScore: 0,
  olliRingRewardDate: "",
  aquariumResidents: [],
  pendingBabyFishId: null,
  releasedAquariumFish: [],
  discoveredAquariumFish: [],
  raisedAquariumFish: [],
  aquariumCareDates: {},
  rareShellDisplays: [],
  nightVisitorVisits: {},
  nightVisitorLastVisitDate: {},
};

const SCREEN_ZONE: Record<Screen, Zone> = {
  beach: "beach",
  bucket: "beach",
  workshop: "beach",
  bottles: "beach",
  cove: "beach",
  lighthouse: "lighthouse",
  reef: "underwater",
  ship: "beach",
  sandbars: "underwater",
  cottage: "beach",
  shop: "beach",
  grove: "beach",
};

const SEAGULL_LOOT_TABLE = ["sealed-frosted-bottle", "shiny-soda-tab", "glass-purple", "wind-bird-nest"];
const DAILY_CHEST_TREASURES = [
  "trophy-map",
  "salvage-spyglass",
  "magnifying-glass",
  "moonstone-moon",
  "carnelian-heart",
  "blueprint-beach-hut",
  "blueprint-library",
  "map-underwater-crystal-cave",
  "pearl-rainbow",
  "pearl-gold",
  "pearl-glow-dark",
  "glass-aquamarine-glow",
  "gold-world-globe",
  "bag-old-coins",
];
const SEPTEMBER_CHEST_TREASURES = ["charm-green-leaf", "pendant-red-apple"];

function getAvailableChestTreasures(now = new Date()) {
  return now.getUTCMonth() === 8
    ? [...DAILY_CHEST_TREASURES, ...SEPTEMBER_CHEST_TREASURES]
    : DAILY_CHEST_TREASURES;
}

const BUBBLES_BONUSES = ["ribbon", "glass-teal", "shiny-soda-tab", "sea-berry"];
const PEARL_FRIENDSHIP_REWARDS = ["pearl-white", "pearl-pink", "mother-of-pearl", "pearl-silver", "pearl-rainbow"];
const PENELOPE_CLEANUP_REWARDS = [
  { itemId: "coconut", count: 2 },
  { itemId: "wild-beach-plum", count: 2 },
  { itemId: "blueberry", count: 3 },
  { itemId: "raspberry", count: 3 },
];
const SANDY_STORM_REWARDS = [
  { itemId: "soothing-sea-salt", count: 2 },
  { itemId: "wild-beach-plum", count: 1 },
  { itemId: "pearl-silver", count: 1 },
];
const KAI_TRADEABLE_SHELL_IDS = ["shell-scallop", "shell-whelk", "shell-cowrie", "shell-clam", "shell-conch", "shell-abalone", "shell-nautilus", "shell-murex", "iridescent-shell"];
const KAI_BURIED_REWARDS = ["moss-agate", "glass-rainbow", "glass-purple", "iridescent-shell", "shell-opal-rare"];
const MISTY_EXCHANGE_REWARDS = ["luminous-sea-goo", "glass-aquamarine-glow", "pearl-glow-dark", "moonstone-moon", "star-sand"];
const SPLASH_TRADE_REWARDS = ["hemp-thread", "copper-wire", "driftwood-oar"];
const SPLASH_STORIES = [
  "Splash once followed a silver school of fish that glittered like a second moon beneath the water.",
  "A tiny fishing boat rang its bell every evening, and the seals learned to clap along with it.",
  "Splash swears the oldest reef fish knows every hidden current between the Sandbars and the lighthouse.",
  "During one calm sunrise, the sea was so still that Splash mistook the clouds below him for another ocean.",
];

interface Ctx {
  packShelbyItem: (itemId: string) => boolean;
  sendShelbyShipment: (useChart?: boolean) => boolean;
  claimShelbyShipment: () => boolean;
  recordWeatherChartObservation: () => boolean;
  recordShelbyForecast: () => boolean;
  createWeatheredShipChart: () => boolean;
  offshoreAction: (action: OffshoreAction) => string;
  islandAction: (action: IslandAction, tripStart: number, night: boolean) => string;
  harborAction: (action: HarborAction) => { message: string; sound: string; earnedTier: number };
  reelDockCatch: (night: boolean) => { message: string; dockCatch?: DockCatch };
  state: GameState;
  screen: Screen;
  zone: Zone;
  setScreen: (s: Screen) => void;
  updateCoveLobsterTrap: (update: Pick<CoveLobsterTrap, "placed" | "checked" | "creature">) => void;
  releaseCoveTrapCreature: () => string | null;
  openShelbyRescueSeedPacket: () => string | null;
  claimLilyPadReward: () => boolean;
  collectItem: (itemId: string, opts?: { silent?: boolean }) => void;
  openCoveTimeCapsule: () => boolean;
  checkBeachChest: (kind: ChestKind) => void;
  openBeachChest: () => string | null;
  tradeCurrentRideKeepsake: (id: CurrentRideReward) => boolean;
  unsealJournal: (id: string) => void;
  openWinterIceBlock: (rewardId: string) => boolean;
  talkToMaeve: () => boolean;
  giftMaeve: (itemId: string) => boolean;
  claimMaeveReward: (milestone: number) => boolean;
  collectWindTreasure: (slot: number) => string | null;
  placeRobinNest: () => boolean;
  repairRobinNest: () => boolean;
  placeRobinFeeder: () => boolean;
  placeHummingbirdFeeder: () => boolean;
  fillHummingbirdFeeder: () => boolean;
  refillRobinFeeder: () => boolean;
  replaceRobinFeeder: () => boolean;
  giftRobin: (itemId: string) => boolean;
  giveRobinBirdhouse: () => boolean;
  placeRobinNestDecorations: () => boolean;
  fillRobinBirdbath: () => boolean;
  robinNestingAction: (action: "start" | "check") => boolean;
  activateRobinGreenhouse: () => boolean;
  tendGardenGazingGlobe: () => string;
  emptyBucket: () => void;
  unlockRetreatPostcard: (id: RetreatPostcardId) => boolean;
  shareRetreatPicnic: () => { postcard: true } | { treatId: string } | null;
  sendRetreatPostcard: (id: RetreatPostcardId, recipient: PostcardRecipient) => boolean;
  saveCrystalBowl: (bowl: CrystalBowl) => boolean;
  lighthouseStockingAction: (action: "leave" | "collect") => boolean;
  collectNewYearKeepsake: (id: NewYearKeepsakeId | typeof NEW_YEAR_BALL) => boolean;
  makeCadenceNewYearWish: () => boolean;
  toggleNewYearLantern: () => void;
  grantNewYearWishes: (itemIds: readonly string[]) => string[];
  christmasStockingAction: (action: "hang" | "open") => boolean;
  craft: (recipeId: string, cost: { itemId: string; count: number }[]) => boolean;
  cook: (cost: { itemId: string; count: number }[], outputItemId: string, outputCount?: number) => boolean;
  giveCadenceBlocks: (itemId: string) => boolean;
  feedCadenceFood: (itemId: string) => boolean;
  useCadenceBubbleBath: () => boolean;
  useSpaTreatment: (id: SpaTreatmentId) => boolean;
  claimKitchenReward: (kind: "baby" | "ice" | "daily-ice" | "coffee" | "cooling" | "daily-cooling" | "soup" | "daily-soup" | "pumpkin" | "daily-pumpkin" | "mug" | "daily-marshmallow" | "vegetable-salad" | "fruit-salad" | "daily-vegetable" | "daily-fruit" | "water-bottle" | "daily-water" | "ice-cream-scoop" | "cookbook-stand", spice?: "pumpkin-spice" | "cinnamon" | "nutmeg" | "ginger-spice" | "cloves") => boolean;
  jelloAction: (action: "start" | "collect") => boolean;
  iceCreamAction: (action: "flavor" | "topping" | "assemble", first: string, second?: string, fruit?: string, toppingChoice?: string) => boolean;
  useBabyBottle: (action: "rose" | "berry" | "orange" | "water" | "feed") => boolean;
  bottleRoseMilk: () => boolean;
  openOriginalBottle: () => void;
  findSeashellPen: () => void;
  recordBottleDiscovery: (discovery: "bottleHermitShellMatched" | "bottleSpyglassRestored") => void;
  sendBottleLetter: (topicId: BottleTopicId, note: string) => boolean;
  openBottleReply: () => boolean;
  claimQuest: (quest: QuestDef) => boolean;
  openChest: (cost: { itemId: string; count: number }[]) => boolean;
  searchChest: () => string | null;
  cutNet: () => void;
  restoreShip: (cost: { itemId: string; count: number }[]) => boolean;
  hasEnough: (requires: { itemId: string; count: number }[]) => boolean;
  play: (key: string, volume?: number) => void;
  playBottleSequence: () => void;
  setAudioSetting: <K extends keyof AudioSettings>(key: K, value: AudioSettings[K]) => void;
  resetProgress: () => void;
  bucketCapacity: number;
  netCutTarget: number;
  trapPryTarget: number;
  lastToast: string | null;
  careEllyGarden: (plant: "anemone" | "kelp" | "bloom") => boolean;
  tapElly: () => { ok: boolean; secondsLeft?: number };
  feedSnappy: () => boolean;
  giftSnappyChoker: () => boolean;
  pryTrap: () => void;
  tradeWithLibby: (give: { itemId: string; count: number }, get: { itemId: string; count: number }) => boolean;
  scratchMarshmallow: () => void;
  giftMarshmallow: () => boolean;
  giveMarshmallowFluffyBed: () => boolean;
  restMarshmallowInBed: () => boolean;
  throwBallToSalty: () => { thrown: boolean; caught?: boolean };
  addFoundConstellation: (id: string) => void;
  digBeachBag: () => boolean;
  tradeWithSeagull: () => { ok: boolean; snappyDefended?: boolean; rewardItemId?: string };
  shooSeagull: () => void;
  feedKelpToBirds: () => boolean;
  splashBirds: () => void;
  ignoreBirds: () => number;
  reinflateRaft: (useAirPump?: boolean) => number;
  checkRaftAirLevel: () => number;
  giftVillager: (villagerId: string, itemId: string) => boolean;
  musicOverride: string | null;
  setMusicOverride: (key: string | null) => void;
  notebookOpen: boolean;
  setNotebookOpen: (v: boolean) => void;
  markNotebookSeen: () => void;
  markVillagerEncounter: (villagerId: string) => void;
  visitNightVisitor: (villagerId: "celeste" | "orion") => { counted: boolean; visits: number; rewardItemId: string | null };
  claimNotebookReward: (sectionId: string) => string | null;
  saveSandcastle: (castle: Omit<SavedSandcastle, "id" | "createdAt">) => void;
  addLookoutSighting: (id: string) => void;
  addTidePoolDiscovery: (id: string) => void;
  completeTidePoolSearch: () => void;
  collectTidePoolShellHollow: () => boolean;
  claimPenelopeCleanupReward: () => { itemId: string; count: number } | null;
  completeSandyStormHunt: () => { itemId: string; count: number } | null;
  createPaintedShell: (shellId: string, color: string, pattern: string, name?: string) => PaintedShell | null;
  tradeWithKai: (shellId: string) => string | null;
  tradeWithMisty: (itemId: string) => string | null;
  claimMistyFriendshipReward: () => string | null;
  recoverMaevesKettle: () => boolean;
  checkWeather: () => WeatherForecast;
  completeStormCleanup: () => boolean;
  collectRainBarrelWater: () => boolean;
  haveTeaWithMaeve: (teaItemId: string) => boolean;
  completeGroveNursery: () => { ok: boolean; foundSeed: boolean };
  advanceHoneybell: () => { ok: boolean; stage: number };
  visitGroveBees: () => { ok: boolean; wax: boolean; honey: boolean; minutesLeft?: number };
  buyFromSeaweed: (itemId: string, discoveryDate?: string) => boolean;
  buyFromTraveler: (villagerId: "shelldon" | "shelby", itemId: string) => boolean;
  openShelbyCargo: () => string | null;
  cultivateWithCoral: () => string | null;
  bakeWithMina: () => boolean;
  claimBubblesDelivery: () => { bottleItemId: string; bonusItemId: string } | null;
  claimPearlsFriendshipGift: () => string | null;
  tradeWithSplash: () => { rewardItemId: string; story: string } | null;
  dismissOlliNotification: () => void;
  requestOlliClue: () => void;
  findOlli: (location: OlliHidingLocation) => string | null;
  createOlliInkPicture: (inkId: string, background: string, stamp: string, pattern: string, name?: string) => OlliInkPicture | null;
  completeOlliRingToss: (score: number) => { rewarded: boolean; bestScore: number };
  sellToSeaweed: (itemId: string) => boolean;
  collectSeaWater: () => void;
  restoreAntique: (id: string) => boolean;
  barnabyMuseumAction: (action: MuseumAction) => string | null;
  inspectFoundBottle: () => { messageId: string; bonusItemId: string | null } | null;
  createCustomJewelry: (kind: JewelryKind, materials: string[], name?: string) => { ok: boolean; piece?: CustomJewelryPiece };
  toggleCustomJewelryFavorite: (pieceId: string) => void;
  sellCustomJewelry: (pieceId: string) => boolean;
  collectStardust: () => void;
  addHourglassStardust: () => void;
  claimBooSand: (itemId: string) => boolean;
  deliverBooToolSet: () => boolean;
  saveFlowerArrangement: (vaseId: string, stems: {id:string;slot:number}[], requestedName: string) => boolean;
  flowerArrangementValue: (arrangement: SavedFlowerArrangement) => number;
  sellFlowerArrangement: (id:string) => boolean;
  giftFlowerArrangement: (id:string,villagerId:string) => boolean;
  recreateFlowerDesign: (designId:string) => boolean;
  createCustomSandBottle: (layers: string[], accentId?: string | null, name?: string, shape?: "classic" | "leaf" | "moon") => { ok: boolean; bottle?: CustomSandBottle };
  toggleCustomSandBottleFavorite: (bottleId: string) => void;
  sellCustomSandBottle: (bottleId: string) => boolean;
  discoverBabyFish: (speciesId: string) => boolean;
  admitBabyFish: () => boolean;
  releaseAquariumFish: (residentId: string) => boolean;
  careForAquariumFish: (residentId: string) => string | null;
}

const GameCtx = createContext<Ctx | null>(null);

const STORAGE_KEY = "shoreline-save";

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<GameState>(DEFAULT_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [screen, setScreen] = useState<Screen>("beach");
  const [lastToast, setLastToast] = useState<string | null>(null);
  // Not persisted — a transient "this screen wants a specific track instead
  // of the zone default" signal that AudioEngine is the single owner of
  // actually playing. Screens/tabs must NEVER instantiate their own <audio>
  // element for music, or it plays simultaneously with AudioEngine's track
  // (this was the exact bug that caused Kitchen and the Lobster Trap to
  // double up on music).
  const [musicOverride, setMusicOverride] = useState<string | null>(null);
  const [notebookOpen, setNotebookOpen] = useState(false);
  const audioCache = useRef<Record<string, HTMLAudioElement>>({});
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const inventory = { ...(parsed.inventory || {}) };
        const blueprints = Array.isArray(parsed.blueprints) ? [...parsed.blueprints] : [];
        // Blueprint plans now have their own protected collection instead of
        // appearing among consumable bucket items.
        for (const [itemId, count] of Object.entries(inventory)) {
          if (itemId.startsWith("blueprint-") && Number(count) > 0) {
            if (!blueprints.includes(itemId)) blueprints.push(itemId);
            delete inventory[itemId];
          }
        }
        const crafted = Array.isArray(parsed.crafted) ? parsed.crafted : [];
        // Repair friendship milestones earned before physical rewards were introduced.
        const shelldonMilestones: [number, string][] = [
          [3, "shelldon-botanical-journal"],
          [5, "shelldon-verdant-tide-shell"],
          [8, "shelldon-turtle-watering-can"],
          [12, "shelldon-moon-tide-seed"],
        ];
        const shelldonGifts = Number(parsed.villagerGiftCounts?.shelldon || 0);
        for (const [required, reward] of shelldonMilestones) {
          const claim = `shelldon-friendship:${required}`;
          if (shelldonGifts >= required && !crafted.includes(claim)) {
            inventory[reward] = (inventory[reward] || 0) + 1;
            crafted.push(claim);
          }
        }

        // Earlier versions marked the Tidal Pearl Choker as crafted without
        // creating an inventory item. Restore it once so existing players can
        // give Snappy the gift without spending rare materials again.
        if (crafted.includes("tidal-pearl-choker") && !parsed.snappyChokerGifted && (inventory["tidal-pearl-choker"] || 0) < 1) {
          inventory["tidal-pearl-choker"] = 1;
        }
        // Older saves recorded the pendant craft without an inventory item.
        if (crafted.includes("sea-glass-pendant")
          && inventory["sea-glass-pendant"] === undefined
          && !parsed.notebookDiscovered?.[favoriteGiftDiscoveryKey("libby", "sea-glass-pendant")]) {
          inventory["sea-glass-pendant"] = 1;
        }
        // Restore the missing physical reward for players who completed the
        // earlier version of Oliver's picnic quest.
        if (parsed.questProgress?.oliverpicnic && (inventory["vintage-beach-blanket"] || 0) < 1) {
          inventory["vintage-beach-blanket"] = 1;
        }
        // Sand Dollars used to exist twice: as a collected shell in the
        // bucket and as separate shop currency. Migrate every loose Sand
        // Dollar into the shared wallet, then remove the duplicate stack.
        const collectedSandDollars = Math.max(0, Number(inventory["shell-sanddollar"]) || 0);
        delete inventory["shell-sanddollar"];
        const sandDollars = Math.max(0, Number(parsed.sandDollars ?? DEFAULT_STATE.sandDollars) || 0) + collectedSandDollars;
        const legacyUnclaimedRain = Math.max(0, (Number(parsed.stormCleanupCompletions) || 0) - (Number(parsed.rainGaugeVialsClaimed) || 0));
        const rainBarrelLevel = Math.min(3, Math.max(0, Number(parsed.rainBarrelLevel ?? legacyUnclaimedRain) || 0));
        const crystalBowl = readCrystalBowl(parsed.crystalBowl);
        const retreatPostcards = readRetreatPostcards(parsed.retreatPostcards);
        if (crystalBowl) retreatPostcards["jasmine-at-sea-glass-spa"] ??= [];
        const pattern = readRetreatShellPattern(localStorage);
        if (Array.isArray(pattern) && pattern.length === 9 && pattern.some(id => RETREAT_PATTERN_SHELLS.includes(id))) {
          retreatPostcards["shells-in-the-sand"] ??= [];
        }
        setState({
          ...DEFAULT_STATE,
          ...parsed,
          museum: { ...EMPTY_MUSEUM, ...parsed.museum },
          crystalBowl,
          retreatPostcards,
          coveLobsterTrap: parsed.coveLobsterTrap ?? readLegacyCoveLobsterTrap(localStorage),
          offshore: { ...DEFAULT_OFFSHORE, ...(parsed.offshore || {}) },
          island: { ...DEFAULT_ISLAND, ...(parsed.island || {}) },
          harbor: { ...DEFAULT_HARBOR, ...(parsed.harbor || {}) },
          inventory,
          coveTreasuresDiscovered: { ...Object.fromEntries(Object.entries(inventory).filter(([id, count]) => (id.startsWith('pottery-fragment-') || id.startsWith('tide-trinket-') || ['pearl-cream', 'pearl-chocolate', 'pearl-globe'].includes(id)) && Number(count) > 0).map(([id]) => [id, true])), ...(parsed.coveTreasuresDiscovered || {}) },
          blueprints,
          nightVisitorVisits: parsed.nightVisitorVisits || {},
          nightVisitorLastVisitDate: parsed.nightVisitorLastVisitDate || {},
          sandDollars,
          raftAirLevel: parsed.raftAirLevel ?? (parsed.raftInflated ? 3 : 0),
          rainBarrelLevel,
          groveNurseryAvailable: parsed.groveNurseryAvailable ?? parsed.currentForecast?.id === "storm",
          booToolSetDelivered: parsed.booToolSetDelivered ?? (Array.isArray(parsed.customSandBottles) && parsed.customSandBottles.length > 0),
          notebookDiscovered: {
            ...(parsed.notebookDiscovered || {}),
            ...Object.fromEntries(shelldonMilestones.filter(([required]) => shelldonGifts >= required).map(([, reward]) => [reward, true])),
            ...(collectedSandDollars > 0 ? { "shell-sanddollar": true } : {}),
            ...([
              "seed-beach-rose", "seed-sea-holly", "seed-seaside-daisy", "seed-coastal-sunflower",
              "seed-dune-evening-primrose", "seed-saltmarsh-mallow", "seed-sea-morning-glory",
              "furniture-beach-chair", "furniture-bird-bath", "furniture-water-fountain",
              "furniture-clamshell-cat-bed", "binoculars", "flower-vase", "picnic-blanket", "seaside-air-pump",
            ].some((id) => (parsed.inventory?.[id] || 0) > 0 || parsed.notebookDiscovered?.[id]) ? { shelldon: true } : {}),
            ...([
              "blueprint-marine-biology-lab", "blueprint-smoothie-bar", "blueprint-cadence-nursery",
            ].some((id) => blueprints.includes(id) || parsed.notebookDiscovered?.[id]) ? { shelby: true } : {}),
          },
          villagerGiftCounts: {
  ...(parsed.villagerGiftCounts || {}),
  misty: Math.max(parsed.villagerGiftCounts?.misty || 0, parsed.mistyTrades || 0),
},
          audio: { ...DEFAULT_STATE.audio, ...(parsed.audio || {}) },
        });
      }
    } catch {}
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }, [hydrated, state]);

  // Sanctuary Explorer's Notebook: the first time the player ever holds an
  // item, permanently log it as "discovered" — even if it's later spent,
  // gifted, or crafted away. This runs once per inventory change and is a
  // no-op once everything currently held has already been logged.
  useEffect(() => {
    setState((s) => {
      let changed = false;
      const notebookDiscovered = { ...s.notebookDiscovered };
      for (const [itemId, count] of Object.entries(s.inventory)) {
        if (count > 0 && !notebookDiscovered[itemId]) {
          notebookDiscovered[itemId] = true;
          changed = true;
        }
      }
      return changed ? { ...s, notebookDiscovered } : s;
    });
  }, [state.inventory]);

  // Cadence keepsakes predate individual notebook tracking. When the Ducky
  // voyage is complete, ensure all three keepsakes exist as real collectibles.
  // This also repairs older saves that already completed the quest.
  useEffect(() => {
    if (!state.questProgress["cadence-ducky"]) return;
    setState((s) => {
      const keepsakeIds = ["cadence-ducky", "cadence-silver-spoon", "cadence-golden-rattle"];
      const missing = keepsakeIds.filter((itemId) => (s.inventory[itemId] || 0) < 1);
      if (!missing.length) return s;
      const inventory = { ...s.inventory };
      for (const itemId of missing) inventory[itemId] = 1;
      return { ...s, inventory };
    });
  }, [state.questProgress["cadence-ducky"]]);

  const play = (key: string, volume = 0.75) => {
    const src = SFX_FILES[key];
    if (!src) return;
    try {
      // Detached Audio() elements do not propagate their media events to
      // document. Tell AudioEngine explicitly that an interaction sound is
      // about to play so mobile Safari can keep the background track alive.
      window.dispatchEvent(new Event("shoreline:audio-interaction"));
      let a = audioCache.current[key];
      if (!a) {
        a = new Audio(src);
        audioCache.current[key] = a;
      }
      a.currentTime = 0;
      a.volume = volume * stateRef.current.audio.master;
      void a.play()
        .then(() => window.dispatchEvent(new Event("shoreline:audio-interaction")))
        .catch(() => {});
    } catch {}
  };

  // Check once per local day. Hunts are occasional, but two quiet days
  // guarantee that Olli hides on the third. An active hunt waits indefinitely
  // until the player finds him.
  useEffect(() => {
    if (!hydrated) return;
    const current = stateRef.current;
    const today = localDateKey();
    if (current.olliHidingLocation || current.olliHuntCheckDate === today) return;

    const startsToday = current.olliHuntMisses >= 2 || Math.random() < 0.35;
    if (!startsToday) {
      setState((s) => ({ ...s, olliHuntCheckDate: today, olliHuntMisses: s.olliHuntMisses + 1 }));
      return;
    }

    const available: OlliHidingLocation[] = ["beach", "cottage", "grove"];
    if (current.workshopUnlocked) available.push("workshop");
    if (current.rowboatRepaired) available.push("cove");
    if (current.hasDivingGear) available.push("reef");
    if (current.sandbarsUnlocked) available.push("sandbars");
    if (current.gameCompleted) available.push("ship");
    const location = available[Math.floor(Math.random() * available.length)];
    setState((s) => ({
      ...s,
      olliHidingLocation: location,
      olliHuntCheckDate: today,
      olliHuntMisses: 0,
      olliNotificationPending: true,
      olliClueStage: 0,
    }));
    play("oceanWaterSplash", 0.55);
    window.setTimeout(() => play("sparkle", 0.45), 300);
  }, [hydrated, state.olliHidingLocation, state.olliHuntCheckDate]);

  const playBottleSequence = () => {
    const keys = ["bottleGlass", "bottleCork", "bottleParchment"];

    const playStep = (index: number) => {
      if (index >= keys.length) return;

      const key = keys[index];
      const src = SFX_FILES[key];

      if (!src) {
        playStep(index + 1);
        return;
      }

      try {
        window.dispatchEvent(new Event("shoreline:audio-interaction"));
        let a = audioCache.current[key];

        if (!a) {
          a = new Audio(src);
          audioCache.current[key] = a;
        }

        a.pause();
        a.currentTime = 0;
        a.volume = 0.75 * stateRef.current.audio.master;

        const handleEnded = () => {
          a?.removeEventListener("ended", handleEnded);
          window.dispatchEvent(new Event("shoreline:audio-interaction"));
          playStep(index + 1);
        };

        a.addEventListener("ended", handleEnded);

        void a.play().catch(() => {
          a?.removeEventListener("ended", handleEnded);
          playStep(index + 1);
        });
      } catch {
        playStep(index + 1);
      }
    };

    playStep(0);
  };

  const toast = (msg: string) => {
    setLastToast(msg);
    window.setTimeout(() => setLastToast((cur) => (cur === msg ? null : cur)), 2200);
  };

  const placeRobinNest = (): boolean => {
    if (stateRef.current.robinNestPlacedAt || !(stateRef.current.inventory["wind-bird-nest"] > 0)) return false;
    setState(prev => ({
      ...prev,
      robinNestPlacedAt: Date.now(),
      inventory: { ...prev.inventory, "wind-bird-nest": (prev.inventory["wind-bird-nest"] || 0) - 1 },
    }));
    toast("The rescued nest is safely placed in Coconut Grove. Robin may arrive in 24 hours!");
    return true;
  };

  const repairRobinNest = (): boolean => {
    if (!stateRef.current.robinNestPlacedAt || !stateRef.current.robinNestRepairNeeded || !(stateRef.current.inventory["wind-bird-nest"] > 0)) return false;
    setState(prev => ({
      ...prev,
      robinNestRepairNeeded: false,
      inventory: { ...prev.inventory, "wind-bird-nest": (prev.inventory["wind-bird-nest"] || 0) - 1 },
    }));
    toast("Robin's nest has been repaired using a spare rescued nest.");
    return true;
  };

  const placeHummingbirdFeeder = (): boolean => {
    if (!stateRef.current.robinNestPlacedAt || stateRef.current.hummingbirdFeederPlaced) return false;
    setState(prev => ({ ...prev, hummingbirdFeederPlaced: true }));
    toast("The sea-glass hummingbird feeder is hanging in the Woodland Trail!");
    return true;
  };
  const fillHummingbirdFeeder = (): boolean => {
    const current = stateRef.current;
    if (!current.hummingbirdFeederPlaced || (current.inventory["food-sweet-nectar"] || 0) < 1 || Date.now() - (current.hummingbirdFeederFilledAt || 0) < 48 * 60 * 60 * 1000) return false;
    setState(prev => ({ ...prev, hummingbirdFeederFilledAt: Date.now(), inventory: { ...prev.inventory, "food-sweet-nectar": Math.max(0, (prev.inventory["food-sweet-nectar"] || 0) - 1) } }));
    toast("The hummingbird feeder is filled with Sweet Nectar for two days!");
    return true;
  };
  const placeRobinFeeder = (): boolean => {
    const s = stateRef.current;
    if (!s.robinNestPlacedAt || s.robinFeederPlaced || (s.inventory["food-pinecone-bird-feeder"] || 0) < 1) return false;
    setState(prev => ({ ...prev, robinFeederPlaced: true, robinFeederRefills: 0, robinFeederLastFilledAt: Date.now(), inventory: { ...prev.inventory, "food-pinecone-bird-feeder": (prev.inventory["food-pinecone-bird-feeder"] || 0) - 1 } }));
    toast("Robin's pinecone feeder is hanging near her nest!");
    return true;
  };
  const refillRobinFeeder = (): boolean => {
    const s = stateRef.current;
    if (!s.robinFeederPlaced || (s.robinFeederRefills || 0) >= 12 || Date.now() - (s.robinFeederLastFilledAt || 0) < 48 * 60 * 60 * 1000 || (s.inventory["coconut-cream"] || 0) < 1 || (s.inventory["birdseed"] || 0) < 1) return false;
    setState(prev => ({ ...prev, robinFeederRefills: (prev.robinFeederRefills || 0) + 1, robinFeederLastFilledAt: Date.now(), inventory: { ...prev.inventory, "coconut-cream": (prev.inventory["coconut-cream"] || 0) - 1, "birdseed": (prev.inventory["birdseed"] || 0) - 1 } }));
    toast("Robin's feeder has been refilled!");
    return true;
  };
  const replaceRobinFeeder = (): boolean => {
    const s = stateRef.current;
    if (!s.robinFeederPlaced || (s.robinFeederRefills || 0) < 12 || (s.inventory["food-pinecone-bird-feeder"] || 0) < 1) return false;
    setState(prev => ({ ...prev, robinFeederRefills: 0, robinFeederLastFilledAt: Date.now(), inventory: { ...prev.inventory, "food-pinecone-bird-feeder": (prev.inventory["food-pinecone-bird-feeder"] || 0) - 1 } }));
    toast("Robin's old pinecone feeder has been replaced!");
    return true;
  };
  const giveRobinBirdhouse = (): boolean => {
    const current = stateRef.current;
    if (!current.robinNestPlacedAt || Date.now() - current.robinNestPlacedAt < 24 * 60 * 60 * 1000 || current.robinBirdhousePlaced || (current.inventory["robins-birdhouse"] || 0) < 1) return false;
    setState(prev => ({
      ...prev,
      robinBirdhousePlaced: true,
      inventory: { ...prev.inventory, "robins-birdhouse": (prev.inventory["robins-birdhouse"] || 0) - 1 },
    }));
    toast("Robin chirps happily! Her new birdhouse is hanging beside her nest.");
    return true;
  };
  const placeRobinNestDecorations = (): boolean => {
    const s = stateRef.current;
    if (!s.robinNestPlacedAt || s.robinNestDecorationsPlaced || (s.inventory["robin-nest-decorations"] || 0) < 1) return false;
    setState(prev => ({
      ...prev,
      robinNestDecorationsPlaced: true,
      inventory: { ...prev.inventory, "robin-nest-decorations": (prev.inventory["robin-nest-decorations"] || 0) - 1 },
    }));
    toast("Robin's woodland nest decorations are now placed around her nest!");
    return true;
  };
  const giftRobin = (itemId: string): boolean => {
    const s = stateRef.current;
    const today = new Date().toLocaleDateString("en-CA");
    const allowed = itemId === "dried-sugar-berries" || itemId === "cotton-balls" || itemId === "wind-fabric-scrap" || itemId.startsWith("flower-") || itemId === "rain-lily-blossom";
    if (!s.robinNestPlacedAt || Date.now() - s.robinNestPlacedAt < 24 * 60 * 60 * 1000 || s.robinGiftDate === today || !allowed || (s.inventory[itemId] || 0) < 1) return false;
    const count = (s.robinGiftCount || 0) + 1;
    setState(prev => {
      const inventory = { ...prev.inventory, [itemId]: (prev.inventory[itemId] || 0) - 1 };
      const crafted = [...prev.crafted];
      for (const [required, reward] of ([[3, "robin-feather"], [6, "robin-nest-decorations"], [10, "robin-crystal-keepsake"]] as const)) {
        const marker = `robin-friendship:${required}`;
        if (count >= required && !crafted.includes(marker)) {
          inventory[reward] = (inventory[reward] || 0) + 1;
          crafted.push(marker);
        }
      }
      return { ...prev, robinGiftDate: today, robinGiftCount: count, inventory, crafted };
    });
    toast(`Robin happily accepts the gift! Friendship: ${count} gifts.`);
    return true;
  };
  const fillRobinBirdbath = (): boolean => {
    const s = stateRef.current;
    const today = new Date().toLocaleDateString("en-CA");
    if (!s.robinNestPlacedAt || s.robinBirdbathCareDate === today || (s.inventory["fresh-water-serving"] || 0) < 1) return false;
    setState(prev => ({ ...prev, robinBirdbathFilledAt: Date.now(), robinBirdbathCareDate: today, inventory: { ...prev.inventory, "fresh-water-serving": (prev.inventory["fresh-water-serving"] || 0) - 1 } }));
    toast("You filled the woodland birdbath. Robin chirps and splashes happily!");
    return true;
  };
  const tendGardenGazingGlobe = () => {
    const current = stateRef.current;
    if (!hydrated) return "The grove is still loading.";
    const result = updateGardenGazingGlobe(current.gardenGazingGlobe, current.inventory, shorelineDayKey());
    if (!result) return current.gardenGazingGlobe.placed ?
      "You already followed today's glint. Check again after 6 AM." : "Craft a Garden Gazing Globe in Island Gear first.";
    const { find } = result;
    const next = {
      ...current,
      gardenGazingGlobe: result.globe,
      inventory: result.inventory,
      notebookDiscovered: find ? { ...current.notebookDiscovered, [find.item]: true } : current.notebookDiscovered,
    };
    stateRef.current = next;
    setState(next);
    play(find ? "seaGlass" : "craftSuccess", 0.48);
    if (!find) return "Garden Gazing Globe placed beside the greenhouse. Check it to follow its first glint.";
    const item = ITEMS[find.item].name;
    return `The globe catches the light. You found ${find.quantity === 1 ? item : `${find.quantity} × ${item}`} beneath the leaves.`;
  };

  const activateRobinGreenhouse = (): boolean => {
    const s = stateRef.current;
    const month = new Date().getMonth();
    if (!s.robinNestPlacedAt || s.robinWinterBubbleActive || ![10, 11, 0, 1].includes(month)) return false;
    setState(prev => ({ ...prev, robinWinterBubbleActive: true }));
    toast("Robin's greenhouse bubble is active! Her nest will be sheltered throughout winter.");
    return true;
  };
  const robinNestingAction = (action: "start" | "check"): boolean => {
    const s = stateRef.current;
    const date = new Date();
    const today = [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
    const month = date.getMonth();
    const season = month >= 2 && month <= 4 ? "spring" : month >= 5 && month <= 7 ? "summer" : month >= 8 && month <= 10 ? "autumn" : "winter";
    const seasonKey = `${date.getFullYear()}-${season}`;
    if (!s.robinNestPlacedAt || Date.now() - s.robinNestPlacedAt < 86400000 || s.robinNestRepairNeeded) return false;
    if (action === "start") {
      if ((s.robinNestingStage || 0) > 0 || (s.robinNestingCompleted || []).includes(seasonKey) || (season === "winter" && !s.robinWinterBubbleActive)) return false;
      setState(prev => ({ ...prev, robinNestingSeason: seasonKey, robinNestingStage: 1, robinNestingLastCheck: today }));
      toast("Robin is preparing her nest. Check again tomorrow!");
      return true;
    }
    if (!s.robinNestingStage || s.robinNestingStage >= 7 || s.robinNestingLastCheck === today) return false;
    const next = s.robinNestingStage + 1;
    const completed = next === 7;
    const completedSeason = s.robinNestingSeason.split("-").slice(1).join("-");
    const featherBySeason: Record<string, string> = {
      spring: "robin-blossom-feather",
      summer: "robin-golden-sun-feather",
      autumn: "robin-copper-leaf-feather",
      winter: "robin-frosted-crystal-feather",
    };
    const featherId = featherBySeason[completedSeason];
    setState(prev => {
      const inventory = { ...prev.inventory };
      const completedSeasons = completed ? [...(prev.robinNestingCompleted || []), prev.robinNestingSeason] : (prev.robinNestingCompleted || []);
      if (completed && featherId) inventory[featherId] = (inventory[featherId] || 0) + 1;
      const allSeasons = ["spring", "summer", "autumn", "winter"].every(season =>
        completedSeasons.some(key => key.endsWith(`-${season}`))
      );
      const crafted = [...prev.crafted];
      if (completed && allSeasons && !crafted.includes("robin-crystal-nest-awarded")) {
        inventory["robin-crystal-nest"] = (inventory["robin-crystal-nest"] || 0) + 1;
        crafted.push("robin-crystal-nest-awarded");
      }
      return {
        ...prev, inventory, crafted,
        robinNestingStage: completed ? 0 : next,
        robinNestingLastCheck: today,
        robinNestingCompleted: completedSeasons,
      };
    });
    toast(completed ? `Robin's fledglings have safely left the nest! You received the ${featherId ? ITEMS[featherId]?.name : "seasonal feather"}.` : "Robin's family is growing. Come back tomorrow!");
    return true;
  };
  const collectWindTreasure = (slot: number): string | null => {
    const now = new Date();
    const date = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, "0"), String(now.getDate()).padStart(2, "0")].join("-");
    const forecastDate = stateRef.current.weatherForecastDate;
    if (stateRef.current.currentForecast?.id !== "wind" || (forecastDate !== date && forecastDate !== now.toLocaleDateString("en-CA")) || slot < 0 || slot > 2) return null;
    const key = `wind-treasure:${date}:${slot}`;
    if (stateRef.current.questProgress[key]) return null;
    const itemId = windTreasureItem(date, slot);
    setState(prev => ({
      ...prev,
      windTreasureRewards: { ...(prev.windTreasureRewards || {}), [key]: itemId },
      questProgress: { ...prev.questProgress, [key]: true },
      inventory: { ...prev.inventory, [itemId]: (prev.inventory[itemId] || 0) + 1 },
      totalCollected: prev.totalCollected + 1,
    }));
    toast(`Windblown treasure found: ${ITEMS[itemId].name}!`);
    return itemId;
  };

  const openWinterIceBlock = (rewardId: string): boolean => {
    if (!ITEMS[rewardId] || !rewardId.startsWith("winter-") || rewardId === "winter-ice-block") return false;
    const s = stateRef.current;
    if ((s.inventory["winter-ice-block"] || 0) < 1 || (s.inventory["snowy-ice-carving-tool"] || 0) < 1) return false;
    setState(prev => {
      if ((prev.inventory["winter-ice-block"] || 0) < 1 || (prev.inventory["snowy-ice-carving-tool"] || 0) < 1) return prev;
      return { ...prev, inventory: {
        ...prev.inventory,
        "winter-ice-block": prev.inventory["winter-ice-block"] - 1,
        [rewardId]: (prev.inventory[rewardId] || 0) + 1
      }, totalCollected: prev.totalCollected + 1 };
    });
    return true;
  };

  const checkBeachChest = useCallback((kind: ChestKind) => {
    if (!hydrated) return;
    const current = stateRef.current;
    const date = shorelineDayKey();
    if (current.beachChest || checkedThisShorelineDay(current.beachChestChecks[kind], date)) return;
    const next = {
      ...current,
      beachChest: Math.random() < 0.25 ? kind : null,
      beachChestChecks: { ...current.beachChestChecks, [kind]: date },
    };
    stateRef.current = next;
    setState(next);
  }, [hydrated]);

  const tradeCurrentRideKeepsake = (id: CurrentRideReward) => {
    const current = stateRef.current;
    const count = current.inventory[CURRENT_RIDE_KEEPSAKE] || 0;
    const reward = CURRENT_RIDE_REWARDS.find(option => option.id === id);
    if (count < 2 || !reward) return false;
    const inventory: GameState["inventory"] = { ...current.inventory, [CURRENT_RIDE_KEEPSAKE]: count - 1 };
    const next = { ...current, inventory };
    if ("coins" in reward) next.sandDollars += reward.coins;
    else {
      inventory[reward.itemId] = (inventory[reward.itemId] || 0) + 1;
      next.notebookDiscovered = { ...current.notebookDiscovered, [reward.itemId]: true };
    }
    stateRef.current = next;
    setState(next);
    play("craftSuccess");
    return true;
  };

  const openBeachChest = () => {
    const current = stateRef.current;
    const key = "winter-silver-snowflake-key";
    if (!current.beachChest || !(current.inventory[key] > 0)) return null;
    const { items, coins } = rollChestRewards(current.beachChest);
    const inventory: GameState["inventory"] = { ...current.inventory, [key]: current.inventory[key] - 1 };
    const notebookDiscovered: GameState["notebookDiscovered"] = { ...current.notebookDiscovered, [key]: true };
    for (const id of items) {
      inventory[id] = (inventory[id] || 0) + 1;
      notebookDiscovered[id] = true;
    }
    const next = {
      ...current, beachChest: null, inventory, notebookDiscovered,
      sandDollars: current.sandDollars + coins,
      totalCollected: current.totalCollected + items.length,
    };
    stateRef.current = next;
    setState(next);
    play("chestOpen", 0.95);
    const names = items.map(id => ITEMS[id].name);
    if (coins) names.push(coins + " Sand Dollars");
    return "Chest opened. You found " + names.join(", ") + ".";
  };

  const unsealJournal = (id: string) => {
    const current = stateRef.current;
    const key = "winter-golden-shell-key";
    if (!(current.inventory[key] > 0) || current.openedJournals.includes(id)
      || !SEALED_JOURNALS.some(journal => journal.id === id)) return;
    const next = {
      ...current,
      inventory: { ...current.inventory, [key]: current.inventory[key] - 1 },
      notebookDiscovered: { ...current.notebookDiscovered, [key]: true },
      openedJournals: [...current.openedJournals, id],
    };
    stateRef.current = next;
    setState(next);
    play("chestOpen");
  };

  const openCoveTimeCapsule = () => {
    const current = stateRef.current;
    const today = new Date().toLocaleDateString("en-CA");
    if (current.coveTimeCapsuleOpened || !(current.inventory["tide-trinket-key"] > 0)
      || current.currentForecast?.id !== "low-tide" || current.weatherForecastDate !== today) return false;

    const next = { ...current, coveTimeCapsuleOpened: true };
    stateRef.current = next;
    setState(next);
    play("chestOpen");
    return true;
  };

  const updateCoveLobsterTrap = (update: Pick<CoveLobsterTrap, "placed" | "checked" | "creature">) => {
    setState(s => ({ ...s, coveLobsterTrap: { ...s.coveLobsterTrap, ...update } }));
  };

  const releaseCoveTrapCreature = () => {
    const previous = stateRef.current;
    const { creature, releasedAnimals, releases: previousCount } = previous.coveLobsterTrap;
    if (!creature) return null;
    const releases = previousCount + 1;
    const seed = "deep-sea-seed";
    const next: GameState = {
      ...previous,
      coveLobsterTrap: {
        ...previous.coveLobsterTrap,
        creature: "",
        releasedAnimals: Array.from(new Set([...releasedAnimals, creature])),
        releases,
      },
      inventory: releases === 10
        ? { ...previous.inventory, [seed]: (previous.inventory[seed] || 0) + 1 }
        : previous.inventory,
    };
    stateRef.current = next;
    setState(next);

    const released = `You gently release the ${creature.toLowerCase()} toward ${TRAP_DESTINATIONS[creature]}.`;
    const progress = `${releases} of ${nextTrapReleaseMilestone(releases)} animals released toward your next reward.`;
    if (releases === 10) return `${released} Shelby saved a ${ITEMS[seed].name} for you. It’s in your inventory. ${progress}`;
    if (releases % 20 === 0) return `${released} Shelby left a Mystery Seed Packet at the trap rack on her boat. ${progress}`;
    return `${released} ${progress}`;
  };

  const openShelbyRescueSeedPacket = () => {
    const previous = stateRef.current;
    if (pendingShelbySeedPackets(previous.coveLobsterTrap) === 0) return null;
    const seed = SHELBY_PACKET_SEEDS[Math.floor(Math.random() * SHELBY_PACKET_SEEDS.length)];
    const next: GameState = {
      ...previous,
      coveLobsterTrap: {
        ...previous.coveLobsterTrap,
        seedPacketsOpened: previous.coveLobsterTrap.seedPacketsOpened + 1,
      },
      inventory: { ...previous.inventory, [seed]: (previous.inventory[seed] || 0) + 2 },
    };
    stateRef.current = next;
    setState(next);
    play("bagRustle");
    return `You opened Shelby’s Mystery Seed Packet and found two ${ITEMS[seed].name}. Added to your inventory.`;
  };

  const claimLilyPadReward = () => {
    const current = stateRef.current;
    const today = getShopDateKey();
    if (current.lilyPadRewardDate === today) return false;
    const next = { ...current, lilyPadRewardDate: today, sandDollars: current.sandDollars + 2 };
    stateRef.current = next;
    setState(next);
    return true;
  };

  const collectItem = (itemId: string, opts?: { silent?: boolean }) => {
    const def = ITEMS[itemId];
    if (!def) return;
    setState((s) => {
      const isSandDollar = itemId === "shell-sanddollar";
      const nextCount = (s.inventory[itemId] || 0) + 1;
      const nextBucket = s.bucketCount + 1;
      const totalCollected = s.totalCollected + 1;
      let bucketsFilled = s.bucketsFilled;
      let bucketCount = nextBucket;
      if (nextBucket >= BUCKET_CAPACITY) {
        bucketsFilled += 1;
        bucketCount = 0;
      }
      return {
        ...s,
        inventory: isSandDollar ? s.inventory : { ...s.inventory, [itemId]: nextCount },
        coveTreasuresDiscovered: itemId.startsWith('pottery-fragment-') || itemId.startsWith('tide-trinket-') || ['pearl-cream', 'pearl-chocolate', 'pearl-globe'].includes(itemId)
          ? { ...s.coveTreasuresDiscovered, [itemId]: true } : s.coveTreasuresDiscovered,
        sandDollars: isSandDollar ? s.sandDollars + 1 : s.sandDollars,
        notebookDiscovered: isSandDollar || itemId === COOKIES_AND_MILK_RECIPE_CARD
          ? { ...s.notebookDiscovered, [itemId]: true }
          : s.notebookDiscovered,
        bucketCount,
        bucketsFilled,
        totalCollected,
      };
    });
    if (!opts?.silent) {
      play(def.sfx, def.sfx === "stone" ? 1 : undefined);
      toast(`+1 ${def.name}`);
    }
  };

  const emptyBucket = () => {
    play("bucketFull");
  };

  const hasEnough = (requires: { itemId: string; count: number }[]) => {
    return requires.every((r) =>
      r.itemId === "shell-sanddollar"
        ? stateRef.current.sandDollars >= r.count
        : (stateRef.current.inventory[r.itemId] || 0) >= r.count
    );
  };

  const deductCost = (inv: Record<string, number>, cost: { itemId: string; count: number }[]) => {
    for (const c of cost) inv[c.itemId] = (inv[c.itemId] || 0) - c.count;
    return inv;
  };

  const recordWeatherChartObservation = (): boolean => {
    const d = new Date();
    const today = [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
    const dates = stateRef.current.weatherChartObservationDates || [];
    if (dates.includes(today) || dates.length >= 3) return false;
    setState((s) => {
      const previous = s.weatherChartObservationDates || [];
      if (previous.includes(today) || previous.length >= 3) return s;
      return { ...s, weatherChartObservationDates: [...previous, today] };
    });
    toast("Weather observation recorded.");
    return true;
  };

  const createWeatheredShipChart = (): boolean => {
    if ((stateRef.current.weatherChartObservationDates || []).length < 3) return false;
    setState((s) => {
      if ((s.weatherChartObservationDates || []).length < 3) return s;
      return {
        ...s,
        weatherChartObservationDates: [],
        inventory: { ...s.inventory, "ship-chart": (s.inventory["ship-chart"] || 0) + 1 },
      };
    });
    toast("Weathered Ship Chart added to inventory!");
    return true;
  };

  const recordShelbyForecast = (): boolean => {
    const today = new Date().toLocaleDateString("en-CA");
    const current = stateRef.current;
    if (!current.currentForecast || current.weatherForecastDate !== today || current.shelbyForecastDate === today) return false;
    setState((s) => ({ ...s, shelbyForecastDate: today }));
    toast("Today's sailing forecast recorded for Shelby.");
    return true;
  };

  const packShelbyItem = (itemId: string): boolean => {
    const current = stateRef.current;
    const order = currentShelbyOrder(current.shelbyShipmentCount || 0);
    if (current.shelbyShipmentDate || !canPackItem(order, current.shelbyPacked || {}, current.inventory, itemId)) return false;
    setState((s) => {
      if (s.shelbyShipmentDate || !canPackItem(order, s.shelbyPacked || {}, s.inventory, itemId)) return s;
      return {
        ...s,
        inventory: { ...s.inventory, [itemId]: s.inventory[itemId] - 1 },
        shelbyPacked: { ...(s.shelbyPacked || {}), [itemId]: ((s.shelbyPacked || {})[itemId] || 0) + 1 },
      };
    });
    toast("Added to Shelby's shipping crate.");
    return true;
  };

  const sendShelbyShipment = (useChart = false): boolean => {
    const current = stateRef.current;
    const today = new Date().toLocaleDateString("en-CA");
    if (current.shelbyShipmentDate || !isPackageComplete(currentShelbyOrder(current.shelbyShipmentCount || 0), current.shelbyPacked || {})) return false;
    if (current.shelbyForecastDate !== today || current.weatherForecastDate !== today) {
      toast("Record today's sailing forecast at the Lighthouse before sending Shelby's crate.");
      return false;
    }
    if (current.currentForecast?.id === "storm") {
      toast("A storm is coming. Shelby will wait for safer weather before departing.");
      return false;
    }
    if (useChart && !(current.inventory["ship-chart"] > 0)) return false;
    setState((s) => {
      if (s.shelbyShipmentDate || !isPackageComplete(currentShelbyOrder(s.shelbyShipmentCount || 0), s.shelbyPacked || {})) return s;
      const inventory = { ...s.inventory };
      if (useChart) inventory["ship-chart"] = Math.max(0, (inventory["ship-chart"] || 0) - 1);
      return { ...s, inventory, shelbyChartBonusPending: useChart, shelbyShipmentDate: today, shelbyShipmentCount: (s.shelbyShipmentCount || 0) + 1 };
    });
    toast(useChart ? "Shelby's crate departed with a chart. A 10 Sand Dollar bonus awaits!" : "Shelby's crate is on its way! Return tomorrow.");
    return true;
  };

  const claimShelbyShipment = (): boolean => {
    const current = stateRef.current;
    const today = new Date().toLocaleDateString("en-CA");
    if (!current.shelbyShipmentDate || current.shelbyShipmentDate >= today) return false;
    setState((s) => {
      if (!s.shelbyShipmentDate || s.shelbyShipmentDate >= today) return s;
      const order = currentShelbyOrder(Math.max(0, (s.shelbyShipmentCount || 1) - 1));
      const rewardId = order.rewardItemId;
      const mystery = shelbyMysteryCargo(s.shelbyShipmentCount || 0);
      const inventory = { ...s.inventory, [rewardId]: (s.inventory[rewardId] || 0) + order.rewardCount };
      if (mystery) inventory[mystery.itemId] = (inventory[mystery.itemId] || 0) + mystery.count;
      return {
        ...s,
        inventory,
        sandDollars: s.sandDollars + order.sandDollars + (s.shelbyChartBonusPending ? 10 : 0),
        shelbyChartBonusPending: false,
        shelbyShipmentDate: "",
        shelbyPacked: {},
      };
    });
    toast("Shelby's returning cargo collected, including any chart bonus!");
    return true;
  };

  const shareRetreatPicnic = () => {
    const current = stateRef.current;
    const basket = "picnic-packed-keepsake";
    const postcard = "seaside-picnic";
    if (!(current.inventory[basket] > 0)) return null;
    const inventory: GameState["inventory"] = { ...current.inventory, [basket]: current.inventory[basket] - 1 };
    if (!current.retreatPostcards[postcard]) {
      const next = { ...current, inventory, retreatPostcards: { ...current.retreatPostcards, [postcard]: [] } };
      stateRef.current = next;
      setState(next);
      return { postcard: true } as const;
    }
    const treats = ["food-frosted-coconut-drink", "chocolate-seashells"];
    const treatId = treats[Math.floor(Math.random() * treats.length)];
    inventory[treatId] = (inventory[treatId] || 0) + 1;
    const next = { ...current, inventory, notebookDiscovered: { ...current.notebookDiscovered, [treatId]: true } };
    stateRef.current = next;
    setState(next);
    return { treatId };
  };

  const unlockRetreatPostcard = (id: RetreatPostcardId) => {
    const current = stateRef.current;
    if (!Object.hasOwn(RETREAT_POSTCARDS, id) || current.retreatPostcards[id]) return false;
    const next = { ...current, retreatPostcards: { ...current.retreatPostcards, [id]: [] } };
    stateRef.current = next;
    setState(next);
    if (id === "the-moonlight-crossing") toast("The Moonlight Crossing was added to the Lighthouse Library postcard album.");
    return true;
  };

  const sendRetreatPostcard = (id: RetreatPostcardId, recipient: PostcardRecipient) => {
    const current = stateRef.current;
    const sent = current.retreatPostcards[id];
    if (!sent || !Object.hasOwn(POSTCARD_RECIPIENTS, recipient) || sent.includes(recipient)) return false;
    const next = { ...current, retreatPostcards: { ...current.retreatPostcards, [id]: [...sent, recipient] } };
    stateRef.current = next;
    setState(next);
    play("notebookPage", 0.45);
    return true;
  };

  const saveCrystalBowl = (draft: CrystalBowl) => {
    const bowl = readCrystalBowl(draft);
    if (!bowl) return false;

    const current = stateRef.current;
    const inventory = { ...current.inventory };
    for (const id of current.crystalBowl?.slots ?? []) {
      if (id) inventory[id] = (inventory[id] || 0) + 1;
    }
    const crystals = bowl.slots.filter(id => id !== null);
    if (CRYSTAL_IDS.some(id => crystals.filter(crystal => crystal === id).length > (inventory[id] || 0))) return false;
    for (const id of crystals) inventory[id] -= 1;

    inventory[CRYSTAL_BOWL_ITEM] = 1;
    const retreatPostcards = current.retreatPostcards["jasmine-at-sea-glass-spa"]
      ? current.retreatPostcards
      : { ...current.retreatPostcards, "jasmine-at-sea-glass-spa": [] };
    const next = { ...current, crystalBowl: bowl, inventory, retreatPostcards };
    stateRef.current = next;
    setState(next);
    play("sparkle", 0.45);
    return true;
  };

  const lighthouseStockingAction = (action: "leave" | "collect") => {
    const today = shorelineDayKey();
    const change = (previous: GameState): GameState | null => {
      const crafted = recordLighthouseStocking(previous.crafted, action, today);
      if (!crafted) return null;
      const { inventory } = previous;
      if (action === "leave") {
        const owned = inventory[HANDMADE_SNOWFLAKE_STOCKING] || 0;
        if (availableSnowflakeStockings(owned) < 1) return null;
        return { ...previous, crafted, inventory: { ...inventory, [HANDMADE_SNOWFLAKE_STOCKING]: owned - 1 } };
      }
      return {
        ...previous,
        crafted,
        inventory: { ...inventory, [SNOWFLAKE_SHELL_CHARM]: (inventory[SNOWFLAKE_SHELL_CHARM] || 0) + 1 },
        notebookDiscovered: { ...previous.notebookDiscovered, [SNOWFLAKE_SHELL_CHARM]: true },
      };
    };
    if (!change(stateRef.current)) return false;
    setState(previous => change(previous) ?? previous);
    play(action === "leave" ? "craftSuccess" : "sparkle");
    return true;
  };

  const collectNewYearKeepsake = (id: NewYearKeepsakeId | typeof NEW_YEAR_BALL) => {
    const date = new Date();
    if (!hydrated || newYearCelebrationYear(date) === null) return false;
    const change = (previous: GameState) => {
      if (previous.notebookDiscovered[id] || previous.inventory[id]) return null;
      if (id !== NEW_YEAR_BALL && !newYearKeepsakeAvailable(id, !!previous.questProgress[CADENCE_NEW_YEAR_WISH], date)) return null;
      return {
        ...previous,
        inventory: { ...previous.inventory, [id]: 1 },
        notebookDiscovered: { ...previous.notebookDiscovered, [id]: true },
        questProgress: id === "new-year-sparkler-lantern"
          ? { ...previous.questProgress, [LANTERN_BY_THE_SHORE]: true }
          : previous.questProgress,
      };
    };
    const next = change(stateRef.current);
    if (!next) return false;
    stateRef.current = next;
    setState(previous => change(previous) ?? previous);
    if (id !== NEW_YEAR_BALL) play("sparkle", 0.35);
    return true;
  };

  const makeCadenceNewYearWish = () => {
    const date = new Date();
    if (!hydrated || !newYearKeepsakeAvailable("new-year-starlight-rattle", true, date)) return false;
    setState(previous => ({
      ...previous, questProgress: { ...previous.questProgress, [CADENCE_NEW_YEAR_WISH]: true },
    }));
    return true;
  };

  const toggleNewYearLantern = () => {
    setState(previous => ({
      ...previous, questProgress: {
        ...previous.questProgress,
        [LANTERN_BY_THE_SHORE]: !previous.questProgress[LANTERN_BY_THE_SHORE],
      },
    }));
  };

  const grantNewYearWishes = (itemIds: readonly string[]) => {
    const year = newYearCelebrationYear();
    if (!hydrated || year === null) return [];
    const key = newYearWishKey(year);
    const rewards = newYearRewards(itemIds);
    if (!rewards.length || stateRef.current.crafted.includes(key)) return [];
    setState(previous => {
      if (previous.crafted.includes(key)) return previous;
      const inventory = { ...previous.inventory };
      const notebookDiscovered = { ...previous.notebookDiscovered };
      for (const id of rewards) {
        inventory[id] = (inventory[id] || 0) + 1;
        notebookDiscovered[id] = true;
      }
      return { ...previous, inventory, notebookDiscovered, crafted: [...previous.crafted, key] };
    });
    return rewards;
  };

  const christmasStockingAction = (action: "hang" | "open") => {
    const now = new Date();
    const current = stateRef.current;
    if (!stockingChange(current, action, now)) return false;

    setState(previous => stockingChange(previous, action, now) ?? previous);
    play(action === "open" ? "sparkle" : "craftSuccess");
    return true;
  };

  const stockingChange = (previous: GameState, action: "hang" | "open", now: Date): GameState | null => {
    const status = christmasStockingStatus(previous.crafted, now);
    if (!(previous.inventory[CHRISTMAS_STOCKING] > 0)) return null;
    if (action === "hang") {
      return status.canHang ? { ...previous, crafted: hangChristmasStocking(previous.crafted, status.year) } : null;
    }
    if (!status.canOpen || status.hungYear === null) return null;

    const inventory = { ...previous.inventory };
    const notebookDiscovered = { ...previous.notebookDiscovered };
    for (const { itemId, count } of CHRISTMAS_STOCKING_REWARDS) {
      inventory[itemId] = (inventory[itemId] || 0) + count;
      notebookDiscovered[itemId] = true;
    }
    return { ...previous, inventory, notebookDiscovered, crafted: openChristmasStocking(previous.crafted, status.hungYear) };
  };

  const craft = (recipeId: string, cost: { itemId: string; count: number }[]) => {
    if (recipeId === CHRISTMAS_STOCKING && !christmasStockingStatus(stateRef.current.crafted).december) return false;
    if (recipeId === HOT_COCOA_PLUSHY && !stockingPatternsUnlocked(stateRef.current.crafted)) return false;
    if (!hasEnough(cost)) return false;
    setState((s) => {
      const inv = deductCost({ ...s.inventory }, cost);
      if (ITEMS[recipeId]) inv[recipeId] = (inv[recipeId] || 0) + (recipeId === "moonlit-artisan-polish" ? 3 : 1);
      const next: GameState = {
        ...s,
        inventory: inv,
        crafted: s.crafted.includes(recipeId) ? s.crafted : [...s.crafted, recipeId],
      };
      if (recipeId === "rowboat-repair") next.rowboatRepaired = true;
      if (recipeId === "beach-umbrella") next.umbrellaPlaced = true;
      if (recipeId === "picnic-basket") next.picnicBasketPlaced = true;
      if (recipeId === "beach-bag") next.hasBeachBag = true;
      if (recipeId === "inflatable-raft") {
        next.raftInflated = true;
        next.raftAirLevel = 3;
        next.sandbarsUnlocked = true;
      }
      return next;
    });
    const craftedItem = ITEMS[recipeId];
    play(craftedItem?.sfx || "craftSuccess");
    toast(craftedItem ? `Crafted ${craftedItem.name}!` : "Crafted!");
    return true;
  };

  const giveCadenceBlocks = (itemId: string): boolean => {
    if (!["cadence-seaside-blocks","cadence-garden-blocks","cadence-night-sky-blocks","cadence-winter-blocks"].includes(itemId)) return false;
    if ((stateRef.current.inventory[itemId] || 0) < 1) return false;
    setState(prev => ({ ...prev, inventory: { ...prev.inventory, [itemId]: Math.max(0, (prev.inventory[itemId] || 0) - 1) } }));
    return true;
  };
  const feedCadenceFood = (itemId: string): boolean => {
    if (!["food-cadence-warm-rose-milk", "food-cadence-sea-pea-puree", "food-cadence-sun-berry-mash", "food-cadence-teething-kelp-cookie"].includes(itemId)) return false;
    if ((stateRef.current.inventory[itemId] || 0) < 1) return false;
    setState(prev => ({ ...prev, inventory: { ...prev.inventory, [itemId]: Math.max(0, (prev.inventory[itemId] || 0) - 1) } }));
    return true;
  };

  const useInventoryServing = (itemId: SpaTreatmentId | "cadence-rose-milk-bubble-bath"): boolean => {
    if ((stateRef.current.inventory[itemId] || 0) < 1) return false;
    setState(prev => ({ ...prev, inventory: { ...prev.inventory, [itemId]: Math.max(0, (prev.inventory[itemId] || 0) - 1) } }));
    return true;
  };

  const cook = (cost: { itemId: string; count: number }[], outputItemId: string, outputCount = 1) => {
    if (outputItemId === COOKIES_AND_MILK_DISH && !cookiesAndMilkUnlocked(stateRef.current)) return false;
    if (isStockingRecipe(outputItemId) && !stockingPatternsUnlocked(stateRef.current.crafted)) return false;
    if (outputItemId === "food-golden-island-pumpkin-pie") {
      const pumpkins = ["white-pumpkin", "yellow-pumpkin", "green-pumpkin", "blue-pumpkin", "carnelian-crystal-pumpkin"];
      if (!pumpkins.every(id => stateRef.current.notebookDiscovered[id] || (stateRef.current.inventory[id] || 0) > 0)) {
        toast("Discover all five colored pumpkins in Coconut Grove to unlock this pie.");
        return false;
      }
    }
    if (!hasEnough(cost)) return false;
    setState((s) => {
      const inv = deductCost({ ...s.inventory }, cost);
      inv[outputItemId] = (inv[outputItemId] || 0) + outputCount;
      const recipe = KITCHEN_RECIPES.find((entry) => entry.outputItemId === outputItemId);
      const smoothieId = outputItemId.startsWith("food-smoothie-") ? outputItemId.slice("food-smoothie-".length) : null;
      return {
        ...s,
        inventory: inv,
        notebookDiscovered: recipe
          ? { ...s.notebookDiscovered, [`recipe:${recipe.id}`]: true }
          : smoothieId ? { ...s.notebookDiscovered, [`smoothie:${smoothieId}`]: true } : s.notebookDiscovered,
      };
    });
    // Play the cooking effect without competing with a simultaneous success sound.
    play("kitchenSizzle", 0.8);
    const def = ITEMS[outputItemId];
    toast(def ? `Cooked ${def.name}!` : "Cooked!");
    return true;
  };

  const jelloAction = (action: "start" | "collect") => {
    const current = stateRef.current;
    if (action === "start") {
      if (current.jelloReadyAt > 0) return false;
      const recipe = KITCHEN_RECIPES.find(entry => entry.id === "luminous-orange-jello");
      if (!recipe || !hasEnough(recipe.cost)) return false;
      setState(prev => ({ ...prev, inventory: deductCost({ ...prev.inventory }, recipe.cost), jelloReadyAt: Date.now() + 15 * 60 * 1000 }));
      play("kitchenFridge", .7);
      toast("Luminous Orange Jello is chilling for 15 minutes.");
      return true;
    }
    if (!current.jelloReadyAt || Date.now() < current.jelloReadyAt) return false;
    setState(prev => ({ ...prev, jelloReadyAt: 0, inventory: { ...prev.inventory, "food-luminous-orange-jello": (prev.inventory["food-luminous-orange-jello"] || 0) + 1 }, notebookDiscovered: { ...prev.notebookDiscovered, "recipe:luminous-orange-jello": true } }));
    play("craftSuccess"); toast("Luminous Orange Jello is ready!");
    return true;
  };

  const iceCreamAction = (action: "flavor" | "topping" | "assemble", first: string, second?: string, fruit?: string, toppingChoice?: string) => {
    const current = stateRef.current;
    if (!current.notebookDiscovered["kitchen-reward:ice-cream-scoop"]) return false;
    const flavors = ["coconut", "strawberry", "pineapple", "chocolate-seashell", "vanilla"];
    const toppings = ["chocolate-seashells", "candy-seashells", "dried-sugar-berries", "marshmallows", "coconut-flakes", "melted-chocolate"];
    const fruits = ["strawberry", "blueberry", "raspberry", "pineapple", "mango", "wild-beach-plum"];
    const date = new Date().toLocaleDateString("en-CA");
    const key = `ice-cream-daily:${date}`;
    if (action === "flavor" || action === "topping") {
      if (!(action === "flavor" ? flavors : toppings).includes(first)) return false;
      if (action === "flavor" && first === "vanilla" && !current.notebookDiscovered["recipe:classic-vanilla-ice-cream"]) return false;
      const slots = action === "flavor" ? [1, 2] : [1, 2];
      const slot = slots.find(n => !current.notebookDiscovered[`${key}:${action}:${action === "flavor" ? first + ":" : ""}${n}`]);
      if (!slot) return false;
      const id = action === "flavor" ? `ice-cream-portion-${first}` : `ice-cream-topping-${first}`;
      setState(prev => ({ ...prev, inventory: { ...prev.inventory, [id]: (prev.inventory[id] || 0) + 1 }, notebookDiscovered: { ...prev.notebookDiscovered, [`${key}:${action}:${action === "flavor" ? first + ":" : ""}${slot}`]: true, [id]: true } }));
      play("sparkle"); toast("Ice cream portion saved!"); return true;
    }
    if ((first === "vanilla" || second === "vanilla") && !current.notebookDiscovered["recipe:classic-vanilla-ice-cream"]) return false;
    if (!flavors.includes(first) || !second || !flavors.includes(second) || !fruit || (fruit !== "none" && !fruits.includes(fruit))) return false;
    if (!toppingChoice || !toppings.includes(toppingChoice)) return false;
    const topping = toppingChoice;
    const alternatives: Record<string, string[]> = {
      "chocolate-seashells": ["chocolate-seashells"],
      "dried-sugar-berries": ["dried-sugar-berries"],
      "marshmallows": ["food-campfire-marshmallow", "marshmallow-seashell"],
    };
    const savedTopping = `ice-cream-topping-${topping}`;
    const toppingItem = (current.inventory[savedTopping] || 0) > 0 ? savedTopping : (alternatives[topping] || []).find(id => (current.inventory[id] || 0) > 0);
    if (!toppingItem) return false;
    const a = `ice-cream-portion-${first}`, b = `ice-cream-portion-${second}`;
    if ((current.inventory[a] || 0) < (a === b ? 2 : 1) || (current.inventory[b] || 0) < 1 || (fruit !== "none" && (current.inventory[fruit] || 0) < 1)) return false;
    const id = "food-custom-ice-cream";
    setState(prev => {
      const inventory = { ...prev.inventory };
      inventory[a] -= 1; inventory[b] -= 1; inventory[toppingItem] -= 1;
      if (fruit !== "none") inventory[fruit] -= 1;
      inventory[id] = (inventory[id] || 0) + 1;
      return { ...prev, inventory, notebookDiscovered: { ...prev.notebookDiscovered, [id]: true } };
    });
    play("craftSuccess"); toast("Custom ice cream dessert prepared!"); return true;
  };

  const useBabyBottle = (action: "rose" | "berry" | "orange" | "water" | "feed") => {
    const current = stateRef.current;
    if (!current.notebookDiscovered["kitchen-reward:baby"]) return false;
    const roseKey = "kitchen-bottle:rose";
    const berryKey = "kitchen-bottle:berry";
    const waterKey = "kitchen-bottle:water";
    const orangeKey = "kitchen-bottle:orange";
    const filled = !!current.notebookDiscovered[roseKey] || !!current.notebookDiscovered[berryKey] || !!current.notebookDiscovered[waterKey] || !!current.notebookDiscovered[orangeKey];
    if (action === "feed" ? !filled : filled) return false;
    const cost = action === "rose" ? [{ itemId: "food-cadence-warm-rose-milk", count: 1 }] : action === "berry" ? [{ itemId: "coastal-brambleberry", count: 2 }] : action === "orange" ? [{ itemId: "food-fresh-orange-juice", count: 1 }] : action === "water" ? [{ itemId: "fresh-water-serving", count: 1 }] : [];
    if (cost.some(item => (current.inventory[item.itemId] || 0) < item.count)) return false;
    setState(prev => {
      const inventory = { ...prev.inventory };
      for (const item of cost) inventory[item.itemId] -= item.count;
      return { ...prev, inventory, notebookDiscovered: {
        ...prev.notebookDiscovered,
        [roseKey]: action === "rose",
        [berryKey]: action === "berry",
        [waterKey]: action === "water",
        [orangeKey]: action === "orange",
      }};
    });
    play(action === "feed" ? "babyBottle" : "oceanWaterSplash", .5);
    return true;
  };

  const claimKitchenReward = (kind: "baby" | "ice" | "daily-ice" | "coffee" | "cooling" | "daily-cooling" | "soup" | "daily-soup" | "pumpkin" | "daily-pumpkin" | "mug" | "daily-marshmallow" | "vegetable-salad" | "fruit-salad" | "daily-vegetable" | "daily-fruit" | "water-bottle" | "daily-water" | "ice-cream-scoop" | "cookbook-stand", spice: "pumpkin-spice" | "cinnamon" | "nutmeg" | "ginger-spice" | "cloves" = "pumpkin-spice") => {
    const babyKeys = ["cadence-warm-rose-milk", "cadence-sea-pea-puree", "cadence-sun-berry-mash", "cadence-teething-kelp-cookies"];
    const smoothieKeys = ["strawberry-banana", "tropical-pineapple", "mixed-berry", "coastal-berry-mint"];
    const teaKeys = ["sweet-sugar-berry-tea", "lemon-tea", "mint-tea"];
    const bakingKeys = ["sea-rose-pumpkin-tart", "island-spiced-gingerbread", "coastal-berry-muffins", "chocolate-cake"];
    const soupKeys = ["garden-vegetable-soup", "seaside-fish-chowder", "harvest-pumpkin-soup"];
    const pumpkinKeys = ["golden-pumpkin-bisque", "sea-rose-pumpkin-tart", "harvest-pumpkin-soup"];
    const cocoaKeys = ["coastal-spiced-cocoa", "seashell-chocolate-cocoa", "toasted-marshmallow-hot-chocolate"];
    const vegetableSalads = ["garden-vegetable-salad", "spring-herb-salad", "rainbow-vegetable-salad"];
    const fruitSalads = ["tropical-fruit-salad", "coastal-berry-salad", "spring-fruit-medley"];
    const chilledDrinks = ["iced-berry-drink", "frozen-pineapple-drink", "frosted-coconut-drink", "iced-mint-tea"];
    const iceCreamKeys = ["coconut-ice-cream", "strawberry-ice-cream", "pineapple-ice-cream", "chocolate-seashell-ice-cream"];
    const coffees = ["chocolate-seashell-mocha", "vanilla-cream-coffee", "toasted-marshmallow-coffee", "black-iced-coffee"];
    const current = stateRef.current;
    const completed = (ids: string[]) => ids.every(id => current.notebookDiscovered[`recipe:${id}`]);
    const vegetableReady = completed(vegetableSalads);
    const fruitReady = completed(fruitSalads);
    const waterReady = completed(chilledDrinks);
    const finalReady = [babyKeys, teaKeys, bakingKeys, soupKeys, pumpkinKeys, cocoaKeys, vegetableSalads, fruitSalads, chilledDrinks, coffees].every(completed) && smoothieKeys.every(id => current.notebookDiscovered[`smoothie:${id}`]);
    const cocoaReady = cocoaKeys.every(id => current.notebookDiscovered[`recipe:${id}`]);
    const soupReady = soupKeys.every(id => current.notebookDiscovered[`recipe:${id}`]);
    const bakingReady = bakingKeys.every(id => current.notebookDiscovered[`recipe:${id}`]);
    const pumpkinReady = pumpkinKeys.every(id => current.notebookDiscovered[`recipe:${id}`]);
    const teaReady = teaKeys.every(id => current.notebookDiscovered[`recipe:${id}`]);
    const babyReady = babyKeys.every(id => current.notebookDiscovered[`recipe:${id}`]);
    const iceReady = smoothieKeys.every(id => current.notebookDiscovered[`smoothie:${id}`]);
    const date = new Date().toLocaleDateString("en-CA");
    if (kind === "ice-cream-scoop" && (!completed(iceCreamKeys) || current.notebookDiscovered["kitchen-reward:ice-cream-scoop"])) return false;
    if (kind === "vegetable-salad" && (!vegetableReady || current.notebookDiscovered["kitchen-reward:vegetable-salad"])) return false;
    if (kind === "fruit-salad" && (!fruitReady || current.notebookDiscovered["kitchen-reward:fruit-salad"])) return false;
    if (kind === "water-bottle" && (!waterReady || current.notebookDiscovered["kitchen-reward:water-bottle"])) return false;
    if (kind === "cookbook-stand" && (!finalReady || current.notebookDiscovered["kitchen-reward:cookbook-stand"])) return false;
    const dailyRewards: Record<string, { reward: string; item: string; label: string }> = {
      "daily-vegetable": { reward: "vegetable-salad", item: ["cucumber", "tomato", "carrot", "broccoli"][Math.floor(new Date().getTime() / 86400000) % 4], label: "Fresh vegetable" },
      "daily-fruit": { reward: "fruit-salad", item: ["mango", "strawberry", "blueberry", "pineapple", "banana", "coconut", "watermelon"][Math.floor(new Date().getTime() / 86400000) % 7], label: "Fresh fruit" },
      "daily-water": { reward: "water-bottle", item: "fresh-water-serving", label: "Fresh water serving" },
    };
    if (dailyRewards[kind]) {
      const { reward, item, label } = dailyRewards[kind];
      const key = `kitchen-${kind}:${date}`;
      if (!current.notebookDiscovered[`kitchen-reward:${reward}`] || current.notebookDiscovered[key]) return false;
      setState(prev => ({ ...prev, inventory: { ...prev.inventory, [item]: (prev.inventory[item] || 0) + (kind === "daily-water" ? 3 : 1) }, notebookDiscovered: { ...prev.notebookDiscovered, [key]: true, [item]: true } }));
      play("sparkle");
      toast(kind === "daily-water" ? "Collected 3 Fresh Water Servings!" : `Collected ${ITEMS[item]?.name || label}!`);
      return true;
    }
    if (kind === "mug" && (!cocoaReady || current.notebookDiscovered["kitchen-reward:mug"])) return false;
    if (kind === "daily-marshmallow") {
      if (!current.notebookDiscovered["kitchen-reward:mug"] || current.notebookDiscovered[`kitchen-daily-marshmallow:${date}`]) return false;
      const month = new Date().getMonth();
      const season = month >= 2 && month <= 4 ? ["flower", "heart"] : month >= 5 && month <= 7 ? ["starfish", "seashell"] : month >= 8 && month <= 10 ? ["pumpkin", "acorn"] : ["snowflake", "snowball"];
      const previous = Object.keys(current.notebookDiscovered).filter(key => key.startsWith("kitchen-daily-marshmallow:")).length;
      const chosen = season[previous % 2];
      const itemId = `marshmallow-${chosen}`;
      setState(prev => {
        const notebookDiscovered = { ...prev.notebookDiscovered, [`kitchen-daily-marshmallow:${date}`]: true, [`kitchen-daily-marshmallow-shape:${date}:${chosen}`]: true, [itemId]: true };
        const allShapes = ["pumpkin", "acorn", "snowflake", "snowball", "flower", "heart", "starfish", "seashell"];
        const rainbow = allShapes.every(shape => notebookDiscovered[`marshmallow-${shape}`]) && !prev.notebookDiscovered["marshmallow-rainbow"];
        if (rainbow) notebookDiscovered["marshmallow-rainbow"] = true;
        const inventory = { ...prev.inventory, [itemId]: (prev.inventory[itemId] || 0) + 1 };
        if (rainbow) inventory["marshmallow-rainbow"] = (inventory["marshmallow-rainbow"] || 0) + 1;
        return { ...prev, inventory, notebookDiscovered };
      });
      play("sparkle");
      toast(`Collected ${chosen} marshmallow!`);
      return true;
    }
    if (kind === "daily-soup" && (!current.notebookDiscovered["kitchen-reward:soup"] || current.notebookDiscovered[`kitchen-daily-soup:${date}`])) return false;
    if (kind === "soup" && (!soupReady || current.notebookDiscovered["kitchen-reward:soup"])) return false;
    if (kind === "baby" && !babyReady) return false;
    if (kind === "coffee" && !teaReady) return false;
    if ((kind === "cooling" || kind === "daily-cooling") && !bakingReady) return false;
    if (kind === "daily-cooling" && (!current.notebookDiscovered["kitchen-reward:cooling"] || current.notebookDiscovered[`kitchen-daily-cooling:${date}`])) return false;
    if ((kind === "pumpkin" || kind === "daily-pumpkin") && !pumpkinReady) return false;
    if (kind === "cooling" && current.notebookDiscovered["kitchen-reward:cooling"]) return false;
    if (kind === "pumpkin" && current.notebookDiscovered["kitchen-reward:pumpkin"]) return false;
    if (kind === "daily-pumpkin" && (!current.notebookDiscovered["kitchen-reward:pumpkin"] || current.notebookDiscovered[`kitchen-daily-pumpkin:${date}`])) return false;
    if ((kind === "ice" || kind === "daily-ice") && !iceReady) return false;
    if (kind === "coffee" && current.notebookDiscovered["kitchen-reward:coffee"]) return false;
    if (kind === "baby" && current.notebookDiscovered["kitchen-reward:baby"]) return false;
    if (kind === "ice" && current.notebookDiscovered["kitchen-reward:ice"]) return false;
    if (kind === "daily-ice" && (!current.notebookDiscovered["kitchen-reward:ice"] || current.notebookDiscovered[`kitchen-daily-ice:${date}`])) return false;
    if (kind === "daily-soup") {
      setState(prev => ({ ...prev, sandDollars: prev.sandDollars + 2, notebookDiscovered: { ...prev.notebookDiscovered, [`kitchen-daily-soup:${date}`]: true } }));
      play("kitchenSizzle", 0.5);
      toast("Soup stirred! Earned 2 Sand Dollars.");
      return true;
    }
    if (kind === "daily-cooling") {
      // Every third daily cooling session awards an extra pair of baking supplies.
      const completed = Object.keys(current.notebookDiscovered).filter(key => key.startsWith("kitchen-daily-cooling:") && current.notebookDiscovered[key]).length + 1;
      const bonusReady = completed % 3 === 0;
      const ingredientPool = ["flour", "eggs", "cocoa-powder", "vanilla"];
      const bonusIds = bonusReady ? Array.from({ length: 2 }, () => ingredientPool[Math.floor(Math.random() * ingredientPool.length)]) : [];
      setState(prev => {
        const inventory = { ...prev.inventory };
        for (const id of bonusIds) inventory[id] = (inventory[id] || 0) + 1;
        return { ...prev, sandDollars: prev.sandDollars + 2, inventory, notebookDiscovered: { ...prev.notebookDiscovered, [`kitchen-daily-cooling:${date}`]: true } };
      });
      play("sparkle");
      toast(bonusReady
        ? `Baking cooled! Earned 2 Sand Dollars and Baker's Bonus: ${bonusIds.map(id => ITEMS[id]?.name || id).join(" and ")}!`
        : `Baking cooled! Earned 2 Sand Dollars. ${completed % 3} of 3 cooling sessions toward Baker's Bonus.`);
      return true;
    }
    if (kind === "daily-pumpkin" && !["pumpkin-spice", "cinnamon", "nutmeg", "ginger-spice", "cloves"].includes(spice)) return false;
    const itemId = kind === "ice-cream-scoop" ? "kitchen-ice-cream-scoop" : kind === "vegetable-salad" ? "kitchen-vegetable-salad-bowl" : kind === "fruit-salad" ? "kitchen-fruit-salad-bowl" : kind === "water-bottle" ? "kitchen-fresh-water-bottle" : kind === "cookbook-stand" ? "kitchen-seashell-cookbook-stand" : kind === "mug" ? "kitchen-hot-chocolate-mug" : kind === "baby" ? "kitchen-baby-bottle" : kind === "coffee" ? "kitchen-coffee-pot-creamer" : kind === "cooling" ? "kitchen-cooling-rack" : kind === "soup" ? "kitchen-soup-pot" : kind === "pumpkin" ? "kitchen-pumpkin-spice-jar" : kind === "daily-pumpkin" ? spice : kind === "ice" ? "kitchen-ice-maker" : "kitchen-crushed-ice";
    const count = kind === "daily-ice" ? 3 : kind === "daily-pumpkin" && spice === "pumpkin-spice" && [8, 9, 10].includes(new Date().getMonth()) ? 2 : 1;
    const key = kind === "daily-ice" ? `kitchen-daily-ice:${date}` : kind === "daily-pumpkin" ? `kitchen-daily-pumpkin:${date}` : `kitchen-reward:${kind}`;
    setState(prev => ({
      ...prev,
      inventory: { ...prev.inventory, [itemId]: (prev.inventory[itemId] || 0) + count },
      notebookDiscovered: { ...prev.notebookDiscovered, [key]: true, [itemId]: true },
    }));
    play(kind === "daily-ice" ? "kitchenIceDispenser" : "sparkle");
    toast(kind === "ice-cream-scoop" ? "Seashell Ice Cream Scoop unlocked!" : kind === "mug" ? "Hot Chocolate Mug unlocked!" : kind === "daily-pumpkin" ? `Collected ${count} ${ITEMS[itemId]?.name || "spice"}!` : kind === "cooling" ? "Cooling Rack unlocked!" : kind === "soup" ? "Soup Pot unlocked!" : kind === "pumpkin" ? "Pumpkin Spice Jar unlocked!" : kind === "daily-ice" ? "Collected 3 crushed ice!" : kind === "baby" ? "Seashell Baby Bottle unlocked!" : kind === "coffee" ? "Coffee Pot and Creamer unlocked!" : "Coastal Ice Maker unlocked!");
    return true;
  };

  const bottleRoseMilk = () => {
    if ((stateRef.current.inventory["food-sea-rose-milk"] || 0) < 1) return false;
    setState((s) => {
      if ((s.inventory["food-sea-rose-milk"] || 0) < 1) return s;
      const inventory = { ...s.inventory };
      inventory["food-sea-rose-milk"] = Math.max(0, (inventory["food-sea-rose-milk"] || 0) - 1);
      inventory["bottled-rose-milk"] = (inventory["bottled-rose-milk"] || 0) + 1;
      return { ...s, inventory };
    });
    play("roseMilkPour", 0.8);
    window.setTimeout(() => play("roseMilkBottle", 0.85), 1250);
    toast("Rose Milk bottled for Seaweed!");
    return true;
  };

  const openOriginalBottle = () => {
    setState(current => current.originalBottleOpened ? current : { ...current, originalBottleOpened: true });
    playBottleSequence();
  };

  const findSeashellPen = () => {
    const current = stateRef.current;
    if (!bottlePenQuestStarted(current) || current.inventory[SEASHELL_PEN]) return;
    const next = { ...current, inventory: { ...current.inventory, [SEASHELL_PEN]: 1 } };
    stateRef.current = next;
    setState(next);
    play("shell");
    toast("You found the Seashell Pen! Visit Bottles to write a message.");
  };

  const recordBottleDiscovery = (discovery: "bottleHermitShellMatched" | "bottleSpyglassRestored") => {
    setState(current => current[discovery] ? current : { ...current, [discovery]: true });
  };

  const sendBottleLetter = (topicId: BottleTopicId, note: string) => {
    const current = stateRef.current;
    const { inventory, bottleLetters } = current;
    if (!inventory[SEASHELL_PEN] || !inventory[BOTTLE_PAPER] || !inventory[EMPTY_BOTTLE]
      || bottleLetters.some(letter => !letter.opened) || !availableBottleTopics(current).includes(topicId)) return false;
    const topic = BOTTLE_TOPICS[topicId];
    const letter: BottleLetter = {
      topicId, note: note.trim().slice(0, BOTTLE_NOTE_LIMIT), opened: false,
      arrivesAt: Date.now() + BOTTLE_REPLY_DELAY, reply: topic.reply,
    };
    if ("gift" in topic) {
      if (bottleLetters.some(previous => previous.topicId === topicId)) letter.reply = topic.repeatReply;
      else letter.gift = topic.gift;
    }
    const next = {
      ...current,
      inventory: { ...inventory, [BOTTLE_PAPER]: inventory[BOTTLE_PAPER] - 1, [EMPTY_BOTTLE]: inventory[EMPTY_BOTTLE] - 1 },
      bottleLetters: [...bottleLetters, letter],
    };
    stateRef.current = next;
    setState(next);
    play("bottleGlass");
    return true;
  };

  const openBottleReply = () => {
    const current = stateRef.current;
    const index = current.bottleLetters.findIndex(letter => !letter.opened && letter.arrivesAt <= Date.now());
    if (index < 0) return false;
    const { gift } = current.bottleLetters[index];
    const next = {
      ...current,
      inventory: gift ? { ...current.inventory, [gift]: (current.inventory[gift] || 0) + 1 } : current.inventory,
      notebookDiscovered: gift ? { ...current.notebookDiscovered, [gift]: true } : current.notebookDiscovered,
      bottleLetters: current.bottleLetters.map((letter, i) => i === index ? { ...letter, opened: true } : letter),
    };
    stateRef.current = next;
    setState(next);
    playBottleSequence();
    return true;
  };

  const claimQuest = (quest: QuestDef) => {
    if (state.questProgress[quest.id]) return false;
    if (quest.requiresFlag && !(state as any)[quest.requiresFlag]) return false;
    if (quest.requiresCraft && !state.crafted.includes(quest.requiresCraft)) return false;
    if (quest.requires.length && !hasEnough(quest.requires)) return false;
    setState((s) => {
      const inv = { ...s.inventory };
      for (const r of quest.requires) inv[r.itemId] = (inv[r.itemId] || 0) - r.count;
      if (quest.rewardItemId) inv[quest.rewardItemId] = (inv[quest.rewardItemId] || 0) + (quest.rewardCount || 1);
      if (quest.id === "sunnyshellpalette") inv["paint-pigment"] = (inv["paint-pigment"] || 0) + 1;
      if (quest.id === "oliverpicnic") inv["glass-teal"] = (inv["glass-teal"] || 0) + 5;
      const keeperKettleComplete = quest.id === "keeperkettle";
      return {
        ...s,
        inventory: inv,
        questProgress: { ...s.questProgress, [quest.id]: true },
        workshopUnlocked: quest.unlocksWorkshop ? true : s.workshopUnlocked,
        gameCompleted: quest.id === "grandreunion" ? true : s.gameCompleted,
        weatherStationUnlocked: keeperKettleComplete ? true : s.weatherStationUnlocked,
        currentForecast: keeperKettleComplete
          ? {
              id: "storm",
              icon: "🌦️",
              title: "Clearing after the gale",
              message: "The worst has passed, but the strand below the lighthouse is littered with storm debris.",
              effect: "Storm Cleanup is available at the Weather Station.",
            }
          : s.currentForecast,
        stormCleanupAvailable: keeperKettleComplete ? true : s.stormCleanupAvailable,
        groveNurseryAvailable: keeperKettleComplete ? true : s.groveNurseryAvailable,
      };
    });
    play(quest.id === "sunnyshellpalette" ? "paintPigment" : "questComplete");
    toast("Quest complete!");
    return true;
  };

  const openChest = (cost: { itemId: string; count: number }[]) => {
    if (state.chestOpened) return false;
    if (!hasEnough(cost)) return false;
    setState((s) => {
      const sandDollarCost = cost.find((item) => item.itemId === "shell-sanddollar")?.count || 0;
      const inventoryCost = cost.filter((item) => item.itemId !== "shell-sanddollar");
      const inv = deductCost({ ...s.inventory }, inventoryCost);
      inv["trophy-map"] = (inv["trophy-map"] || 0) + 1;
      inv["trophy-compass"] = (inv["trophy-compass"] || 0) + 1;
      inv["trophy-diving-gear"] = (inv["trophy-diving-gear"] || 0) + 1;
      return { ...s, inventory: inv, sandDollars: s.sandDollars - sandDollarCost, chestOpened: true, hasDivingGear: true };
    });
    play("chestOpen", 0.95);
    window.setTimeout(() => play("questComplete", 0.7), 900);
    toast("Chest opened!");
    return true;
  };

  const searchChest = () => {
    const today = shorelineDayKey();
    if (!stateRef.current.chestOpened || checkedThisShorelineDay(stateRef.current.chestDailyClaimDate, today)) return null;
    const availableTreasures = getAvailableChestTreasures();
    const undiscoveredTreasures = availableTreasures.filter(
      (treasureId) => !stateRef.current.notebookDiscovered[treasureId]
    );
    const treasurePool = undiscoveredTreasures.length ? undiscoveredTreasures : availableTreasures;
    const itemId = treasurePool[Math.floor(Math.random() * treasurePool.length)];
    setState((s) => ({
      ...s,
      inventory: { ...s.inventory, [itemId]: (s.inventory[itemId] || 0) + 1 },
      chestDailyClaimDate: today,
      chestDailyRewardItemId: itemId,
    }));
    play("chestOpen", 0.95);
    window.setTimeout(() => play(ITEMS[itemId].sfx, 0.7), 900);
    toast(`Daily chest treasure: ${ITEMS[itemId].name}!`);
    return itemId;
  };

  const cutNet = () => {
    setState((s) => {
      if (s.ghostNetCut) return s;
      const nextProgress = Math.min(NET_CUT_TARGET, s.netProgress + 1);
      const justFinished = nextProgress >= NET_CUT_TARGET;
      return { ...s, netProgress: nextProgress, ghostNetCut: justFinished || s.ghostNetCut };
    });
    const willFinish = stateRef.current.netProgress + 1 >= NET_CUT_TARGET;
    play(willFinish ? "questComplete" : "plastic");
    toast(willFinish ? "Ghost net cleared!" : "Snip!");
  };

  const restoreShip = (cost: { itemId: string; count: number }[]) => {
    if (state.shipRestored) return false;
    if (!state.ghostNetCut) return false;
    if (!hasEnough(cost)) return false;
    setState((s) => {
      const inv = deductCost({ ...s.inventory }, cost);
      return { ...s, inventory: inv, shipRestored: true };
    });
    play("craftSuccess");
    toast("The shipwreck is restored!");
    return true;
  };

  const careEllyGarden = (plant: "anemone" | "kelp" | "bloom") => {
    if (!["anemone", "kelp", "bloom"].includes(plant)) return false;
    const date = new Date().toLocaleDateString("en-CA");
    const key = `elly-garden:${date}:${plant}`;
    if (stateRef.current.notebookDiscovered[key]) return false;
    const reward = plant === "bloom" ? "luminous-sea-goo" : plant === "kelp" ? "bioluminescent-shard" : "luminous-sea-goo";
    setState(prev => ({
      ...prev,
      inventory: { ...prev.inventory, [reward]: (prev.inventory[reward] || 0) + 1 },
      notebookDiscovered: { ...prev.notebookDiscovered, [key]: true, "elly-garden:visited": true },
    }));
    play("sparkle");
    toast(`Elly's garden glows brighter! Found ${ITEMS[reward]?.name || "a reward"}.`);
    return true;
  };

  const tapElly = () => {
    const now = Date.now();
    const elapsed = now - stateRef.current.ellyLastTap;
    if (stateRef.current.ellyLastTap && elapsed < ELLY_COOLDOWN_MS) {
      return { ok: false, secondsLeft: Math.ceil((ELLY_COOLDOWN_MS - elapsed) / 1000) };
    }
    setState((s) => {
      const inv = { ...s.inventory };
      inv["luminous-sea-goo"] = (inv["luminous-sea-goo"] || 0) + 1;
      return { ...s, inventory: inv, ellyLastTap: now };
    });
    play("pearl");
    toast("Elly shares some Luminous Sea-Goo! ✨");
    return { ok: true };
  };

  const feedSnappy = () => {
    const cost = [{ itemId: "food-sea-rose-milk", count: 1 }];
    if (!hasEnough(cost)) return false;
    setState((s) => {
      const inv = deductCost({ ...s.inventory }, cost);
      return { ...s, inventory: inv, snappyAwake: true, snappyFedCount: s.snappyFedCount + 1 };
    });
    play("craftSuccess");
    toast("Snappy wakes up, happy and refreshed! 🐢");
    return true;
  };

  const giftSnappyChoker = () => {
    if (stateRef.current.snappyChokerGifted || (stateRef.current.inventory["tidal-pearl-choker"] || 0) < 1) return false;
    setState((s) => {
      const inventory = { ...s.inventory };
      inventory["tidal-pearl-choker"] = Math.max(0, (inventory["tidal-pearl-choker"] || 0) - 1);
      return { ...s, inventory, snappyChokerGifted: true };
    });
    play("pearl", 0.85);
    window.setTimeout(() => play("sparkle", 0.65), 450);
    toast("Snappy wears the Tidal Pearl Choker, and his shell begins to sparkle!");
    return true;
  };

  const pryTrap = () => {
    setState((s) => {
      if (s.libbyRescued) return s;
      const nextProgress = Math.min(TRAP_PRY_TARGET, s.trapProgress + 1);
      const justFinished = nextProgress >= TRAP_PRY_TARGET;
      const inv = { ...s.inventory };
      if (justFinished) inv["shell-flake-blue"] = (inv["shell-flake-blue"] || 0) + 1;
      return { ...s, trapProgress: nextProgress, libbyRescued: justFinished || s.libbyRescued, inventory: inv };
    });
    const willFinish = stateRef.current.trapProgress + 1 >= TRAP_PRY_TARGET;
    play(willFinish ? "questComplete" : "driftwood");
    toast(willFinish ? "Libby the lobster is free! 🦞" : "Prying the trap...");
  };

  const tradeWithLibby = (give: { itemId: string; count: number }, get: { itemId: string; count: number }) => {
    if (!stateRef.current.libbyRescued) return false;
    if (!hasEnough([give])) return false;
    setState((s) => {
      const inv = { ...s.inventory };
      inv[give.itemId] = (inv[give.itemId] || 0) - give.count;
      inv[get.itemId] = (inv[get.itemId] || 0) + get.count;
      return { ...s, inventory: inv };
    });
    play("shell");
    toast("Libby trades treasures with you!");
    return true;
  };

  const scratchMarshmallow = () => {
    setState((s) => ({ ...s, marshmallowScratchCount: s.marshmallowScratchCount + 1 }));
    try {
      if (typeof navigator !== "undefined" && "vibrate" in navigator) {
        navigator.vibrate(40);
      }
    } catch {}
    play("shell");
    toast("Marshmallow purrs contentedly 🐈");
  };

  const giftMarshmallow = () => {
    const cost = [{ itemId: "food-campfire-marshmallow", count: 1 }];
    const now = Date.now();
    if (now - stateRef.current.marshmallowLastGiftAt < MARSHMALLOW_TREAT_COOLDOWN_MS) return false;
    if (!hasEnough(cost)) return false;
    setState((s) => {
      const inv = deductCost({ ...s.inventory }, cost);
      return { ...s, inventory: inv, marshmallowGifted: true, marshmallowLastGiftAt: now };
    });
    play("craftSuccess");
    toast("Marshmallow the cat curls up happily by the hearth 🔥");
    return true;
  };

  const giveMarshmallowFluffyBed = () => {
    if (stateRef.current.marshmallowBed !== "none") return false;
    if ((stateRef.current.inventory["furniture-fluffy-cat-bed"] || 0) < 1) return false;
    setState((s) => {
      const inv = { ...s.inventory };
      inv["furniture-fluffy-cat-bed"] = Math.max(0, (inv["furniture-fluffy-cat-bed"] || 0) - 1);
      if (inv["furniture-fluffy-cat-bed"] === 0) delete inv["furniture-fluffy-cat-bed"];
      return {
        ...s,
        inventory: inv,
        marshmallowBed: "fluffy",
        marshmallowScratchCount: s.marshmallowScratchCount + 1,
      };
    });
    play("craftSuccess");
    toast("Marshmallow circles his new fluffy bed, kneads it twice, and curls up with a happy purr. 🐈💕");
    return true;
  };

  const restMarshmallowInBed = () => {
    if (stateRef.current.marshmallowBed === "none") return false;
    const message = stateRef.current.marshmallowBed === "clamshell"
      ? "Marshmallow settles into his clamshell bed and tucks his paws beneath him. 🐚🐈"
      : "Marshmallow curls into his fluffy bed and starts purring softly. 🐈💤";
    toast(message);
    return true;
  };

  const throwBallToSalty = () => {
    const cost = [{ itemId: "beach-ball", count: 1 }];
    if (!hasEnough(cost)) return { thrown: false };
    const caught = Math.random() < 0.7;
    setState((s) => {
      const inv = deductCost({ ...s.inventory }, cost);
      const nextStreak = caught ? s.saltyStreak + 1 : 0;
      const nextTotal = caught ? s.saltyTotalCatches + 1 : s.saltyTotalCatches;
      if (caught && nextStreak % 3 === 0) {
        inv["recycled-rubber"] = (inv["recycled-rubber"] || 0) + 1;
        inv["pearl-deepsea"] = (inv["pearl-deepsea"] || 0) + 1;
      }
      return { ...s, inventory: inv, saltyStreak: nextStreak, saltyTotalCatches: nextTotal };
    });
    play(caught ? "questComplete" : "beachBall");
    toast(caught ? "Salty catches it! 🤭" : "Salty misses — try again!");
    return { thrown: true, caught };
  };

  const addFoundConstellation = (id: string) => {
    setState((s) => (s.foundConstellations.includes(id) ? s : { ...s, foundConstellations: [...s.foundConstellations, id] }));
  };

  const digBeachBag = () => {
    const cost = [
      { itemId: "dried-sea-oats", count: 3 },
      { itemId: "washed-up-canvas", count: 1 },
    ];
    if (stateRef.current.hasBeachBag) return false;
    if (!hasEnough(cost)) return false;
    setState((s) => {
      const inv = deductCost({ ...s.inventory }, cost);
      inv["beach-bag"] = (inv["beach-bag"] || 0) + 1;
      return { ...s, inventory: inv, hasBeachBag: true };
    });
    play("bagRustle");
    toast("You dig up the buried Beach Bag! 👜");
    return true;
  };

  const tradeWithSeagull = () => {
    if (!stateRef.current.picnicBasketPlaced || stateRef.current.seagullDismissedDate === localDateKey()) return { ok: false };
    const cost = [{ itemId: "coconut-cream", count: 1 }];
    if (!hasEnough(cost)) return { ok: false };
    const snappyDefended = stateRef.current.snappyAwake && Math.random() < 0.35;
    play("seagullSwoop");
    if (snappyDefended) {
      setState((s) => {
        const inv = { ...s.inventory };
        inv["glass-teal"] = (inv["glass-teal"] || 0) + 1;
        return { ...s, inventory: inv, seagullTraded: true, seagullTradeCount: s.seagullTradeCount + 1 };
      });
      toast("Snappy startles the seagull — it drops a Polished Teal Sea Glass and flees! 🐢");
      return { ok: true, snappyDefended: true, rewardItemId: "glass-teal" };
    }
    const journalNeeded = !stateRef.current.questProgress.oliverpicnic && (stateRef.current.inventory["olivers-lost-journal"] || 0) < 1;
    const rewardItemId = journalNeeded
      ? "olivers-lost-journal"
      : Math.random() < 0.15
        ? "winter-silver-snowflake-key"
        : SEAGULL_LOOT_TABLE[Math.floor(Math.random() * SEAGULL_LOOT_TABLE.length)];
    setState((s) => {
      const inv = deductCost({ ...s.inventory }, cost);
      inv[rewardItemId] = (inv[rewardItemId] || 0) + 1;
      return { ...s, inventory: inv, notebookDiscovered: { ...s.notebookDiscovered, [rewardItemId]: true }, seagullTraded: true, seagullTradeCount: s.seagullTradeCount + 1 };
    });
    toast(journalNeeded
      ? "The seagull drops Oliver's Lost Journal into your hands! 📔🕊️"
      : `The seagull trades you ${ITEMS[rewardItemId].name}! 🕊️`);
    return { ok: true, snappyDefended: false, rewardItemId };
  };

  const shooSeagull = () => {
    setState((s) => ({ ...s, seagullDismissedDate: localDateKey() }));
    play("plastic");
    toast('Cheeky Seagull: "HRAAAK!" — it flies off until tomorrow.');
  };

  const feedKelpToBirds = () => {
    const cost = [{ itemId: "food-seaweed-chips", count: 1 }];
    if (!hasEnough(cost)) return false;
    setState((s) => {
      const inv = deductCost({ ...s.inventory }, cost);
      inv["recycled-rubber"] = (inv["recycled-rubber"] || 0) + 1;
      return { ...s, inventory: inv };
    });
    play("craftSuccess");
    toast("The birds fly off to eat — raft integrity maintained! 🴟");
    return true;
  };

  const splashBirds = () => {
    play("plastic");
    toast("A gentle splash sends the birds off to the sandbars.");
  };

  const ignoreBirds = () => {
    const nextLevel = Math.max(0, stateRef.current.raftAirLevel - 1);
    setState((s) => ({ ...s, raftAirLevel: nextLevel, raftInflated: nextLevel > 0 }));
    play("plastic");
    toast(nextLevel === 0 ? "A gull tugs the valve—the raft is fully deflated." : `A gull bounces away. Raft air is now ${nextLevel} of 3.`);
    return nextLevel;
  };

  const reinflateRaft = (useAirPump = false) => {
    const hasPump = (stateRef.current.inventory["seaside-air-pump"] || 0) > 0;
    const nextLevel = useAirPump && hasPump ? 3 : Math.min(3, stateRef.current.raftAirLevel + 1);
    setState((s) => ({ ...s, raftAirLevel: nextLevel, raftInflated: nextLevel > 0 }));
    play("airPump", useAirPump && hasPump ? 0.9 : 0.65);
    toast(nextLevel === 3 ? "The raft is fully inflated: 3 of 3." : `Raft air increased to ${nextLevel} of 3.`);
    return nextLevel;
  };

  const checkRaftAirLevel = () => {
    const level = stateRef.current.raftAirLevel;
    toast(`Raft air level: ${level} of 3.`);
    return level;
  };

  const giftVillager = (villagerId: string, itemId: string) => {
    const villager = VILLAGERS[villagerId];
    if (!villager) return false;
    if (!hasEnough([{ itemId, count: 1 }])) return false;
    const equipsShelbyBoat = villagerId === "shelby" && itemId === "lobster-trap";
    const firstShelbyBoatTrap = equipsShelbyBoat && !stateRef.current.shelbyBoatTrapInstalled;
    const starWishReturned = villagerId === "angel" && itemId === "star-wish-bottle";
    const goldenWishReturned = villagerId === "angel" && itemId === "golden-wish-bottle";
    const loved = villager.gift.lovedGiftIds.includes(itemId);
    if (villagerId === "frost" && (!loved || stateRef.current.offshore.frostDiscovery !== "met"
      || !frostNightKey(new Date()))) return false;
    if (villagerId === "libby" && (!stateRef.current.libbyRescued || !loved
      || stateRef.current.notebookDiscovered[favoriteGiftDiscoveryKey(villagerId, itemId)])) return false;
    let sisterReturnGiftName: string | null = null;
    const linneaRewards = villagerId === "linnea"
      ? getEarnedSeaGlassSisterRewards(villagerId, (stateRef.current.villagerGiftCounts[villagerId] || 0) + 1)
        .filter(reward => !stateRef.current.crafted.includes(sisterRewardClaimId(villagerId, reward.gifts)))
      : [];
    const sunnyReturnGiftId = villagerId === "sunny" && loved
      ? (() => { const roll = Math.random(); return roll < 0.65 ? "paint-pigment" : roll < 0.9 ? "clear-pottery-glaze" : roll < 0.97 ? "pearl-pottery-glaze" : "iridescent-pottery-glaze"; })()
      : null;
    let angelWishRewardItemId: string | null = null;
    if (starWishReturned) {
      // Choose the reward before the React state updater so the toast and
      // VoiceOver announcement always have the exact returned item name.
      const firstWish = (stateRef.current.inventory["carnelian"] || 0) < 1 && !stateRef.current.notebookDiscovered["carnelian"];
      const angelWishPool = [
        "angel-geode",
        "mother-of-pearl",
        "bioluminescent-shard",
        "iridescent-shell",
        "kelp-resin",
        "pure-water",
        "pearl-rainbow",
        "pearl-gold",
      ];
      angelWishRewardItemId = firstWish
        ? "carnelian"
        : angelWishPool[Math.floor(Math.random() * angelWishPool.length)];
    }
    const angelWishGiftName = angelWishRewardItemId ? ITEMS[angelWishRewardItemId]?.name || "a rare treasure" : null;
    const goldenWishRewards = ["pearl-gold", "pearl-rainbow", "angel-geode"];

    setState((s) => {
      const inv = deductCost({ ...s.inventory }, [{ itemId, count: 1 }]);
      if (sunnyReturnGiftId) inv[sunnyReturnGiftId] = (inv[sunnyReturnGiftId] || 0) + 1;
      if (angelWishRewardItemId) {
        inv[angelWishRewardItemId] = (inv[angelWishRewardItemId] || 0) + 1;
      }
      if (goldenWishReturned) {
        for (const rewardId of goldenWishRewards) inv[rewardId] = (inv[rewardId] || 0) + 1;
      }

      const nextGiftCount = (s.villagerGiftCounts[villagerId] || 0) + 1;
      const villagerGiftCounts = { ...s.villagerGiftCounts, [villagerId]: nextGiftCount };
      const crafted = [...s.crafted];
      // Shelldon's favorite nursery materials build a permanent friendship.
      // Claim markers prevent duplicate milestones, including on repeated visits.
      if (villagerId === "shelldon" && loved) {
        const milestones: [number, string][] = [
          [3, "shelldon-botanical-journal"],
          [5, "shelldon-verdant-tide-shell"],
          [8, "shelldon-turtle-watering-can"],
          [12, "shelldon-moon-tide-seed"],
        ];
        for (const [count, reward] of milestones) {
          const marker = `shelldon-friendship:${count}`;
          if (nextGiftCount >= count && !crafted.includes(marker)) {
            inv[reward] = (inv[reward] || 0) + 1;
            crafted.push(marker);
          }
        }
        if (Math.random() < 0.4) {
          const surprisePool = ["seed-beach-rose", "seed-sea-holly", "seed-seaside-daisy", "rare-soil", "flower-seaside-daisy"];
          const surprise = surprisePool[Math.floor(Math.random() * surprisePool.length)];
          inv[surprise] = (inv[surprise] || 0) + 1;
        }
      }

      if (villagerId === "snowy" && loved && nextGiftCount >= 3 && !crafted.includes("snowy-friendship:carving-tool")) {
        inv["snowy-ice-carving-tool"] = (inv["snowy-ice-carving-tool"] || 0) + 1;
        crafted.push("snowy-friendship:carving-tool");
      }

      // Lacey's friendship grows through loved gifts; milestones award permanent sewing keepsakes.
      if (villagerId === "lacey" && loved) {
        for (const [required, rewardId] of ([[3, "lacey-urchin-pincushion"], [5, "lacey-clam-satchel"], [8, "lacey-turret-thimble"], [12, "lacey-embroidery-hoop"]] as const)) {
          const marker = `lacey-friendship:${required}`;
          if (nextGiftCount >= required && !crafted.includes(marker)) {
            inv[rewardId] = (inv[rewardId] || 0) + 1;
            crafted.push(marker);
          }
        }
      }

      // Sea Glass Sister milestone rewards are granted in the same state update
      // as the loved gift, so inventory/unlocks cannot be lost between renders.
      if (loved || villagerId === "linnea") {
        for (const reward of getEarnedSeaGlassSisterRewards(villagerId, nextGiftCount)) {
          const claimId = sisterRewardClaimId(villagerId, reward.gifts);
          if (crafted.includes(claimId)) continue;

          if (reward.kind === "item") {
            const rewardItemId = reward.id === "marella-white-moonstone"
              ? "white-moonstone"
              : reward.id === "marella-black-moonstone"
              ? "black-moonstone"
              : reward.id;
            inv[rewardItemId] = (inv[rewardItemId] || 0) + 1;
          } else if (!crafted.includes(reward.id)) {
            crafted.push(reward.id);
          }
          crafted.push(claimId);
        }

        // Once a physical sister reward has been unlocked, it can appear again
        // as a random return gift whenever the player gives that sister a loved gift.
        const pool = villagerId === "linnea" ? [] : getSeaGlassSisterItemGiftPool(villagerId, nextGiftCount);
        if (pool.length) {
          const reward = pool[Math.floor(Math.random() * pool.length)];
          const rewardItemId = reward.id === "marella-white-moonstone"
            ? "white-moonstone"
            : reward.id === "marella-black-moonstone"
            ? "black-moonstone"
            : reward.id;
          inv[rewardItemId] = (inv[rewardItemId] || 0) + 1;
          sisterReturnGiftName = reward.name;
        }
      }

      const notebookDiscovered = { ...s.notebookDiscovered };
      if (loved) {
        notebookDiscovered[favoriteGiftDiscoveryKey(villagerId, itemId)] = true;
      }
      if (villagerId === "shelldon") {
        for (const [required, reward] of ([[3, "shelldon-botanical-journal"], [5, "shelldon-verdant-tide-shell"], [8, "shelldon-turtle-watering-can"], [12, "shelldon-moon-tide-seed"]] as const)) {
          if (nextGiftCount >= required) notebookDiscovered[reward] = true;
        }
      }
      return { ...s, inventory: inv, villagerGiftCounts, crafted, notebookDiscovered,
        shelbyBoatTrapInstalled: s.shelbyBoatTrapInstalled || equipsShelbyBoat };
    });

    const def = ITEMS[itemId];
    play(loved ? def.sfx : "shell");
    if (starWishReturned || goldenWishReturned) window.setTimeout(() => play("pearl", 0.75), 600);
    toast(
      firstShelbyBoatTrap
        ? "Shelby accepts your Lobster Trap and secures it aboard her boat."
        : goldenWishReturned
        ? "Angel carries your Golden Feather Wish across the sea and returns with a Gold Pearl, Rainbow Pearl, and Angel’s Tide Geode!"
        : starWishReturned
        ? `Angel carries your Star Wish out to sea and returns with ${angelWishGiftName || "a rare treasure"}!`
        : sunnyReturnGiftId
        ? `${villager.name} adores the ${def.name}! ${villager.gift.reactionVisual} ✨ Sunny gives you ${ITEMS[sunnyReturnGiftId].name} in return!`
        : linneaRewards.length
        ? `Linnea thanks you for the ${def.name} and gives you ${linneaRewards.map(reward => reward.name).join(", ")} in return!`
        : sisterReturnGiftName
        ? `${villager.name} adores the ${def.name}! ${villager.gift.reactionVisual} ✨ ${villager.name} gives you ${sisterReturnGiftName} in return!`
        : loved
        ? `${villager.name} adores the ${def.name}! ${villager.gift.reactionVisual} ✨`
        : `${villager.name} accepts the ${def.name} politely.`
    );
    return true;
  };

  const markNotebookSeen = () => {
    setState((s) => {
      const villagerMet = Object.values(s.villagerGiftCounts).filter((c) => c > 0).length;
      const total = Object.keys(s.notebookDiscovered).length + villagerMet + s.lookoutSightings.length + s.tidePoolDiscoveries.length;
      return { ...s, notebookSeenCount: total };
    });
  };

  const markVillagerEncounter = (villagerId: string) => {
    setState((s) => s.notebookDiscovered[villagerId]
      ? s
      : { ...s, notebookDiscovered: { ...s.notebookDiscovered, [villagerId]: true } }
    );
  };

  const visitNightVisitor = (villagerId: "celeste" | "orion") => {
    const current = stateRef.current;
    if (!current.notebookRewardsClaimed.includes("lighthouse-lookout") && !["lookout-distant-island", "lookout-lantern-boat", "lookout-moonlit-whale", "lookout-shooting-stars"].some((id) => current.lookoutSightings.includes(id))) { toast("Discover a nighttime lighthouse lookout sighting to meet this visitor."); return { counted: false, visits: current.nightVisitorVisits[villagerId] || 0, rewardItemId: null }; }
    const now = new Date();
    const dateKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    const previousVisits = current.nightVisitorVisits[villagerId] || 0;
    if (current.nightVisitorLastVisitDate[villagerId] === dateKey) return { counted: false, visits: previousVisits, rewardItemId: null };
    const visits = previousVisits + 1;
    const milestones: Record<"celeste" | "orion", Record<number, string>> = {
      celeste: { 1: "celeste-glowing-translucent-pearl", 2: "celeste-tear-of-the-tide", 4: "celeste-echo-conch", 5: "celeste-floating-moon-lantern" },
      orion: { 1: "orion-star-charm", 3: "orion-stardust-drifts", 5: "orion-constellation-drift-shell" },
    };
    const rewardItemId = milestones[villagerId][visits] || null;
    setState((s) => ({
      ...s,
      nightVisitorVisits: { ...s.nightVisitorVisits, [villagerId]: visits },
      nightVisitorLastVisitDate: { ...s.nightVisitorLastVisitDate, [villagerId]: dateKey },
      inventory: rewardItemId ? { ...s.inventory, [rewardItemId]: (s.inventory[rewardItemId] || 0) + 1 } : s.inventory,
    }));
    if (rewardItemId) {
      play(ITEMS[rewardItemId].sfx, 0.8);
      toast(`${VILLAGERS[villagerId].name} shared ${ITEMS[rewardItemId].name} with you! Nighttime visit ${visits}.${rewardItemId === "orion-stardust-drifts" ? " You can now find Stardust Drifts on the Moonlit Sandbar." : ""}`);
    } else {
      toast(`${VILLAGERS[villagerId].name} spends a quiet moonlit moment with you. Nighttime visit ${visits}.`);
    }
    return { counted: true, visits, rewardItemId };
  };

  const claimNotebookReward = (sectionId: string) => {
    const current = stateRef.current;
    const section = NOTEBOOK_SECTIONS.find((candidate) => candidate.id === sectionId);
    if (!section?.completionRewardItemId || current.notebookRewardsClaimed.includes(sectionId)) return null;
    const complete = section.entries.every((entry) => {
      if (entry.kind === "item") return Boolean(current.notebookDiscovered[entry.id]);
      if (entry.kind === "sighting") return current.lookoutSightings.includes(entry.id);
      if (entry.kind === "tidepool") return current.tidePoolDiscoveries.includes(entry.id);
      if (entry.kind === "cadence") return Boolean(current.notebookDiscovered[entry.id]);
      return Boolean(current.notebookDiscovered[entry.id]) || (current.villagerGiftCounts[entry.id] || 0) > 0;
    });
    if (!complete) return null;
    const itemId = section.completionRewardItemId;
    setState((s) => ({
      ...s,
      notebookRewardsClaimed: [...s.notebookRewardsClaimed, sectionId],
      inventory: { ...s.inventory, [itemId]: (s.inventory[itemId] || 0) + 1 },
      notebookDiscovered: sectionId === "lighthouse-lookout"
        ? { ...s.notebookDiscovered, celeste: true, orion: true }
        : s.notebookDiscovered,
    }));
    play(ITEMS[itemId].sfx, 0.8);
    toast(`${ITEMS[itemId].name} added to your inventory!`);
    return itemId;
  };

  const saveSandcastle = (castle: Omit<SavedSandcastle, "id" | "createdAt">) => {
    setState((s) => ({
      ...s,
      sandcastleGallery: [
        ...s.sandcastleGallery,
        {
          ...castle,
          id: `${Date.now()}-${Math.random()}`,
          createdAt: Date.now(),
        },
      ].slice(-12),
    }));
  };

  const addLookoutSighting = (id: string) => {
    setState((s) => s.lookoutSightings.includes(id)
      ? s
      : { ...s, lookoutSightings: [...s.lookoutSightings, id] }
    );
  };

  const addTidePoolDiscovery = (id: string) => {
    setState((s) => s.tidePoolDiscoveries.includes(id)
      ? s
      : { ...s, tidePoolDiscoveries: [...s.tidePoolDiscoveries, id] }
    );
  };

  const collectTidePoolShellHollow = () => {
    const bonus = stateRef.current.motherOfPearlMisses >= 3 || Math.random() < 0.25;
    setState((s) => ({
      ...s,
      motherOfPearlMisses: bonus ? 0 : s.motherOfPearlMisses + 1,
      inventory: {
        ...s.inventory,
        "iridescent-shell": (s.inventory["iridescent-shell"] || 0) + 1,
        ...(bonus ? { "mother-of-pearl": (s.inventory["mother-of-pearl"] || 0) + 1 } : {}),
      },
    }));
    if (bonus) window.setTimeout(() => play("pearl", 0.8), 250);
    return bonus;
  };

  const completeTidePoolSearch = () => {
    setState((s) => ({
      ...s,
      tidePoolSearchesCompleted: s.tidePoolSearchesCompleted + 1,
      inventory: {
        ...s.inventory,
        "tide-pool-keepsake": (s.inventory["tide-pool-keepsake"] || 0) + 1,
      },
    }));
    play("questComplete");
    toast("Tide-pool field notes complete! 🌊");
  };

  const recoverMaevesKettle = () => {
    if (stateRef.current.kettleRecovered || stateRef.current.questProgress.keeperkettle) return false;
    setState((s) => ({
      ...s,
      kettleRecovered: true,
      inventory: {
        ...s.inventory,
        "antique-copper-kettle": (s.inventory["antique-copper-kettle"] || 0) + 1,
      },
    }));
    play("questComplete");
    toast("Maeve's copper kettle recovered! 🫖");
    return true;
  };


  const talkToMaeve = () => {
    const today = localDateKey();
    if (stateRef.current.maeveLastConversationDate === today) return false;
    setState(s => ({ ...s, maeveFriendship: (s.maeveFriendship || 0) + 1, maeveLastConversationDate: today }));
    return true;
  };

  const giftMaeve = (itemId: string) => {
    const today = localDateKey();
    if (!MAEVE_GIFT_IDS.some(id => id === itemId) || stateRef.current.maeveLastGiftDate === today || (stateRef.current.inventory[itemId] || 0) < 1) return false;
    setState(s => ({
      ...s,
      inventory: { ...s.inventory, [itemId]: (s.inventory[itemId] || 0) - 1 },
      maeveFriendship: (s.maeveFriendship || 0) + (itemId === "pearl-cream" ? 3 : 2),
      maeveLastGiftDate: today,
      notebookDiscovered: { ...s.notebookDiscovered, [favoriteGiftDiscoveryKey("maeve", itemId)]: true },
    }));
    return true;
  };

  const claimMaeveReward = (milestone: number) => {
    const rewards: Record<number, string> = { 3: "shell-sanddollar", 8: "glass-teal", 15: "pearl-cream" };
    const itemId = rewards[milestone];
    if (!itemId || (stateRef.current.maeveFriendship || 0) < milestone || (stateRef.current.maeveRewardsClaimed || []).includes(milestone)) return false;
    setState(s => ({
      ...s,
      maeveRewardsClaimed: [...(s.maeveRewardsClaimed || []), milestone],
      inventory: { ...s.inventory, [itemId]: (s.inventory[itemId] || 0) + 1 },
    }));
    return true;
  };

  const haveTeaWithMaeve = (teaItemId: string) => {
    const teaIds = ["food-sweet-sugar-berry-tea", "food-lemon-tea", "food-mint-tea"];
    if (!teaIds.includes(teaItemId) || !stateRef.current.questProgress.keeperkettle) return false;
    if ((stateRef.current.inventory[teaItemId] || 0) < 1) return false;
    setState((s) => {
      if ((s.inventory[teaItemId] || 0) < 1) return s;
      return {
        ...s,
        inventory: { ...s.inventory, [teaItemId]: s.inventory[teaItemId] - 1 },
        maeveTeaVisits: s.maeveTeaVisits + 1,
      };
    });
    toast("Maeve begins setting the lighthouse tea table. 🫖");
    return true;
  };

  const checkWeather = () => {
    const forecasts: WeatherForecast[] = [
      {
        id: "calm",
        icon: "☀️",
        title: "Calm water and high cloud",
        message: "The bay will stay gentle through evening. Good wandering weather, if you keep one eye on the tide.",
        effect: "A peaceful day for exploring every shoreline.",
      },
      {
        id: "low-tide",
        icon: "🪸",
        title: "An unusually low tide",
        message: "The moon is pulling the water far from the rocks. The cove and sandbars may reveal uncommon finds.",
        effect: "A good time to search the cove and sandbars.",
      },
      {
        id: "fog",
        icon: "🌫️",
        title: "Fog before evening",
        message: "A silver bank is gathering beyond the reef. Trust your ears and the lighthouse bell after sunset.",
        effect: "Listen carefully near the reef and lighthouse.",
      },
      {
        id: "wind",
        icon: "💨",
        title: "Northeast wind",
        message: "Marshmallow's ears are turned inland. Driftwood and bottles will ride the tide toward shore.",
        effect: "The wind may carry interesting salvage to the beach.",
      },
      {
        id: "ship",
        icon: "⛵",
        title: "A ship on the afternoon tide",
        message: "Maeve has the vessel's name in her ledger. Its sails should appear beyond the point before supper.",
        effect: "Watch the horizon for visiting traders.",
      },
      {
        id: "storm",
        icon: "⛈️",
        title: "A quick coastal squall",
        message: "Tie down anything light. It will blow hard, pass quickly, and leave work along the strand.",
        effect: "Storm Cleanup is now available.",
      },
    ];
    const month = new Date().getUTCMonth();
    const isWinter = month === 11 || month <= 1;
    const winterForecasts: WeatherForecast[] = isWinter
      ? [
          {
            id: "snow",
            icon: "❄️",
            title: "A soft coastal snowfall",
            message: "Small flakes are beginning to turn in the lighthouse beam. The paths should stay passable, but the stones may be slick.",
            effect: "Snowflakes are drifting across the weather station.",
          },
          {
            id: "cold",
            icon: "🧊",
            title: "A bright and bitter cold",
            message: "The sky is clear, but frost is silvering every rail. Maeve recommends mittens and something warm from the kitchen.",
            effect: "Frost sparkles along the lighthouse windows.",
          },
        ]
      : [];
    // Storms are possible, but deliberately uncommon: one storm entry in a
    // weighted set of eight outcomes.
    const weighted = [...forecasts.slice(0, 5), forecasts[0], forecasts[1], forecasts[5], ...winterForecasts];
    const today = new Date().toLocaleDateString("en-CA");
    if (stateRef.current.weatherForecastDate === today && stateRef.current.currentForecast) return stateRef.current.currentForecast;
    const forecast = weighted[Math.floor(Math.random() * weighted.length)];
    setState((s) => ({
      ...s,
      currentForecast: forecast,
      weatherForecastDate: today,
      stormCleanupAvailable: forecast.id === "storm" ? true : s.stormCleanupAvailable,
      robinNestRepairNeeded: forecast.id === "storm" && s.robinNestPlacedAt > 0 && !s.robinNestRepairNeeded && s.robinNestStormDate !== today ? true : s.robinNestRepairNeeded,
      robinNestStormDate: forecast.id === "storm" && s.robinNestPlacedAt > 0 ? today : s.robinNestStormDate,
      groveNurseryAvailable: forecast.id === "storm" ? true : s.groveNurseryAvailable,
      libbyTrapBottleFound: forecast.id === "storm" && s.libbyRescued && !s.questProgress.libbytraprepair
        ? true
        : s.libbyTrapBottleFound,
    }));
    play(forecast.id === "storm" ? "plastic" : "shell");
    return forecast;
  };

  const completeStormCleanup = () => {
    if (!stateRef.current.stormCleanupAvailable) return false;
    setState((s) => ({
      ...s,
      stormCleanupAvailable: false,
      stormCleanupCompletions: s.stormCleanupCompletions + 1,
      rainBarrelLevel: Math.min(3, s.rainBarrelLevel + 1),
      inventory: {
        ...s.inventory,
        "raw-driftwood-planks": (s.inventory["raw-driftwood-planks"] || 0) + 1,
        "glass-blue": (s.inventory["glass-blue"] || 0) + 1,
        "shiny-soda-tab": (s.inventory["shiny-soda-tab"] || 0) + 2,
        "rescue-balloon": (s.inventory["rescue-balloon"] || 0) + 1,
      },
    }));
    play("questComplete");
    toast("The shoreline is safe and tidy again! ✨");
    return true;
  };

  const collectRainBarrelWater = () => {
    if (stateRef.current.rainBarrelLevel < 3) return false;
    setState((s) => ({
      ...s,
      rainBarrelLevel: 0,
      inventory: {
        ...s.inventory,
        "pure-water": (s.inventory["pure-water"] || 0) + 3,
      },
    }));
    play("liquidBottle");
    toast("Collected 3 Pure Water Vials from Maeve's rain barrel!");
    return true;
  };

  const completeGroveNursery = () => {
    if (!stateRef.current.groveNurseryAvailable) return { ok: false, foundSeed: false };

    const foundSeed = stateRef.current.groveNurserySeedMisses >= 2 || Math.random() < 0.35;
    setState((s) => ({
      ...s,
      groveNurseryAvailable: false,
      groveNurseryCompletions: s.groveNurseryCompletions + 1,
      groveNurserySeedMisses: foundSeed ? 0 : s.groveNurserySeedMisses + 1,
      inventory: {
        ...s.inventory,
        "rare-soil": (s.inventory["rare-soil"] || 0) + 1,
        ...(foundSeed ? { "deep-sea-seed": (s.inventory["deep-sea-seed"] || 0) + 1 } : {}),
      },
    }));
    play(foundSeed ? "sparkle" : "questComplete");
    toast(foundSeed ? "Rare Enriched Soil and a Deep-Sea Seed found!" : "Rare Enriched Soil prepared!");
    return { ok: true, foundSeed };
  };

  const advanceHoneybell = () => {
    const current = stateRef.current;
    const clueFound = current.foundBottleMessages.includes("sea-rose-bees");
    if (!clueFound || current.honeybellStage >= 3) return { ok: false, stage: current.honeybellStage };
    if (current.honeybellStage === 1 && (current.inventory["honeybell-seed"] || 0) < 1) {
      return { ok: false, stage: current.honeybellStage };
    }

    const nextStage = current.honeybellStage + 1;
    setState((s) => {
      const inventory = { ...s.inventory };
      if (s.honeybellStage === 0) inventory["honeybell-seed"] = (inventory["honeybell-seed"] || 0) + 1;
      if (s.honeybellStage === 1) inventory["honeybell-seed"] = Math.max(0, (inventory["honeybell-seed"] || 0) - 1);
      return { ...s, inventory, honeybellStage: Math.min(3, s.honeybellStage + 1) };
    });

    if (nextStage === 1) {
      play("groveItemPickup");
      toast("Golden Honeybell Seed found!");
    } else if (nextStage === 2) {
      play("groveRootPull");
      toast("Golden Honeybell planted beside the sea roses.");
    } else {
      play("beeLanding", 0.75);
      toast("The Honeybell blooms, and the coastal bees return!");
    }
    return { ok: true, stage: nextStage };
  };

  const visitGroveBees = () => {
    const current = stateRef.current;
    if (current.honeybellStage < 3) return { ok: false, wax: false, honey: false };
    const now = Date.now();
    const remaining = Math.max(0, current.beeLastVisitAt + BEE_VISIT_COOLDOWN_MS - now);
    if (remaining > 0) {
      return { ok: false, wax: false, honey: false, minutesLeft: Math.ceil(remaining / 60_000) };
    }

    const dateKey = shorelineDayKey(new Date(now));
    const wax = !checkedThisShorelineDay(current.beeWaxClaimDate, dateKey);
    const honey = current.beeHoneyMisses >= 2 || Math.random() < 0.3;
    setState((s) => {
      const inventory = { ...s.inventory };
      if (wax) inventory["beeswax-jar"] = (inventory["beeswax-jar"] || 0) + 1;
      if (honey) inventory["coastal-honey-jar"] = (inventory["coastal-honey-jar"] || 0) + 1;
      return {
        ...s,
        inventory,
        beeWaxClaimDate: wax ? dateKey : s.beeWaxClaimDate,
        beeLastVisitAt: now,
        beeHoneyMisses: honey ? 0 : s.beeHoneyMisses + 1,
        beeVisits: s.beeVisits + 1,
      };
    });
    play("beeLanding", 0.7);
    if (wax || honey) window.setTimeout(() => play("honeyJar", 0.85), 900);
    const rewards = [wax ? "a jar of wax" : "", honey ? "a jar of honey" : ""].filter(Boolean).join(" and ");
    toast(rewards ? `The bees shared ${rewards}!` : "The bees are still filling their honeycomb. Visit again later.");
    return { ok: true, wax, honey };
  };

  const collectSeaWater = () => {
    setState((s) => ({
      ...s,
      inventory: {
        ...s.inventory,
        "sea-water": (s.inventory["sea-water"] || 0) + 1,
      },
    }));
    play("oceanWaterSplash", 0.85);
    toast("Collected 1 Jar of Sea Water at the ocean's edge!");
  };

  const restoreAntique = (id: string) => {
    const current = stateRef.current;
    const inventory = restoreAntiqueInventory(current.inventory, id);
    if (!inventory) return false;
    const next = { ...current, inventory };
    stateRef.current = next;
    setState(next);
    return true;
  };

  const barnabyMuseumAction = (action: MuseumAction) => {
    const current = stateRef.current;
    const result = updateMuseum(current, action, shorelineDayKey());
    if (!result) return null;
    const next = { ...current, ...result.next };
    stateRef.current = next;
    setState(next);
    play(action.type === "unlock" ? "questComplete" : "sparkle");
    return result.message;
  };

  const inspectFoundBottle = () => {
    const current = stateRef.current;
    if ((current.inventory["sealed-frosted-bottle"] || 0) < 1) return null;
    const unreadMessages = FOUND_BOTTLE_MESSAGES.filter(
      (message) => !current.foundBottleMessages.includes(message.id)
    );
    const messagePool = unreadMessages.length ? unreadMessages : FOUND_BOTTLE_MESSAGES.filter(entry => entry.id !== MUSEUM_BOTTLE);
    const message = unreadMessages.find(entry => entry.id === "sands-of-time")
      || unreadMessages.find(entry => entry.id === MUSEUM_BOTTLE)
      || messagePool[Math.floor(Math.random() * messagePool.length)];
    const bonusItemId = message.id === MUSEUM_BOTTLE ? MUSEUM_KEY
      : message.id === "sands-of-time" ? "hourglass-cap"
      : Math.random() < 0.35 ? FOUND_BOTTLE_BONUSES[Math.floor(Math.random() * FOUND_BOTTLE_BONUSES.length)]
      : null;

    const inventory = { ...current.inventory };
    inventory["sealed-frosted-bottle"] -= 1;
    inventory["empty-glass-bottle"] = (inventory["empty-glass-bottle"] || 0) + 1;
    if (bonusItemId) inventory[bonusItemId] = (inventory[bonusItemId] || 0) + 1;
    const next = {
      ...current,
      inventory,
      foundBottleMessages: current.foundBottleMessages.includes(message.id)
        ? current.foundBottleMessages
        : [...current.foundBottleMessages, message.id],
    };
    stateRef.current = next;
    setState(next);
    playBottleSequence();
    toast(bonusItemId ? `A message and ${ITEMS[bonusItemId].name} were inside!` : "A message was tucked inside the bottle!");
    return { messageId: message.id, bonusItemId };
  };

  const buyFromSeaweed = (itemId: string, discoveryDate?: string) => {
    const regular = SHOP_STOCK.find((item) => item.itemId === itemId);
    const discovery = SEAWEED_DISCOVERIES.find((item) => item.itemId === itemId);
    const listing = regular || discovery;
    if (!listing || !ITEMS[itemId]) return false;
    if (itemId === "copper-wire" && (!stateRef.current.rowboatRepaired || !stateRef.current.hasDivingGear)) return false;
    if (discoveryDate && stateRef.current.seaweedDiscoveryPurchases.includes(discoveryDate)) return false;
    if (stateRef.current.sandDollars < listing.price) return false;

    setState((s) => ({
      ...s,
      sandDollars: s.sandDollars - listing.price,
      inventory: (() => {
        const inventory = { ...s.inventory };
        const pack = GLAZE_PACKS[itemId];
        if (pack) for (const entry of pack.contents) inventory[entry.itemId] = (inventory[entry.itemId] || 0) + entry.count;
        else inventory[itemId] = (inventory[itemId] || 0) + (listing.quantity ?? 1);
        return inventory;
      })(),
      seaweedDiscoveryPurchases: discoveryDate
        ? [...s.seaweedDiscoveryPurchases, discoveryDate]
        : s.seaweedDiscoveryPurchases,
    }));
    play("sandDollarCoin");
    toast(`Purchased ${ITEMS[itemId].name}!`);
    return true;
  };

  const openShelbyCargo = (): string | null => {
    if ((stateRef.current.inventory["shelby-sealed-cargo"] || 0) < 1) return null;
    const common = ["pearl-silk-thread", "polished-driftwood", "colored-glass-pieces", "silver-jewelry-wire", "vanilla", "sea-lavender"];
    const rare = ["glass-rainbow", "pearl-blue", "shell-nautilus", "star-sand", "rare-soil", "deep-sea-seed", "storm-fiddlehead"];
    const exceptional = ["antique-captains-compass", "ship-in-a-bottle", "captains-coin"];
    const roll = Math.random();
    const pool = roll < 0.06 ? exceptional.filter(id => !stateRef.current.notebookDiscovered[id] && !(stateRef.current.inventory[id] > 0)) : roll < 0.30 ? rare : common;
    const actual = pool.length ? pool : rare;
    const reward = actual[Math.floor(Math.random() * actual.length)];
    setState(current => {
      if ((current.inventory["shelby-sealed-cargo"] || 0) < 1) return current;
      return { ...current,
        inventory: { ...current.inventory, "shelby-sealed-cargo": current.inventory["shelby-sealed-cargo"] - 1, [reward]: (current.inventory[reward] || 0) + 1 },
        notebookDiscovered: { ...current.notebookDiscovered, [reward]: true, "shelby-sealed-cargo": true },
      };
    });
    play("shelbyBox", 0.65);
    toast(`Mystery cargo opened: ${ITEMS[reward].name}!`);
    return reward;
  };

  const buyFromTraveler = (villagerId: "shelldon" | "shelby", itemId: string) => {
    // Shelby sells through her permanent shop counter even when she is away from the beach.
    if (villagerId !== "shelby" && !getScheduleStatus(villagerId).available) return false;
    const listing = getTravelingMerchantStock(villagerId, new Date(), stateRef.current).find((candidate) => candidate.itemId === itemId);
    const item = ITEMS[itemId];
    if (!listing || !item || stateRef.current.sandDollars < listing.price) return false;
    if (listing.kind === "blueprint" && (stateRef.current.blueprints.includes(itemId) || (villagerId === "shelby" && !isShelbyBlueprintNeeded(itemId, stateRef.current)))) return false;
    if (itemId === "seaside-air-pump" && (stateRef.current.inventory[itemId] || 0) > 0) return false;
    if (villagerId === "shelby" && ["antique-captains-compass", "ship-in-a-bottle", "captains-coin"].includes(itemId) &&
      ((stateRef.current.inventory[itemId] || 0) > 0 || stateRef.current.notebookDiscovered[itemId])) return false;

    setState((s) => ({
      ...s,
      sandDollars: s.sandDollars - listing.price,
      blueprints: listing.kind === "blueprint" ? [...s.blueprints, itemId] : s.blueprints,
      inventory: listing.kind === "blueprint"
        ? s.inventory
        : { ...s.inventory, [itemId]: (s.inventory[itemId] || 0) + 1 },
      notebookDiscovered: { ...s.notebookDiscovered, [itemId]: true, [villagerId]: true },
    }));
    play("sandDollarCoin");
    toast(listing.kind === "blueprint" ? `${item.name} added to your Blueprint Collection!` : `Purchased ${item.name} from ${VILLAGERS[villagerId].name}!`);
    return true;
  };

  const cultivateWithCoral = () => {
    const cost = [{ itemId: "coral-bulb", count: 1 }, { itemId: "fertilizer", count: 1 }];
    if (!hasEnough(cost)) return null;
    const nextCultivation = stateRef.current.coralCultivations + 1;
    const rewardItemId = nextCultivation % 3 === 0 ? "bioluminescent-shard" : "sea-berry";
    setState((s) => {
      const inventory = deductCost({ ...s.inventory }, cost);
      inventory[rewardItemId] = (inventory[rewardItemId] || 0) + 1;
      return { ...s, inventory, coralCultivations: s.coralCultivations + 1 };
    });
    play(rewardItemId === "bioluminescent-shard" ? "seaGlass" : "groveBerryPick");
    toast(`Coral cultivated a ${ITEMS[rewardItemId].name}!`);
    return rewardItemId;
  };

  const bakeWithMina = () => {
    const cost = [{ itemId: "kelp", count: 1 }, { itemId: "sea-berry", count: 1 }];
    if (!hasEnough(cost)) return false;
    setState((s) => {
      const inventory = deductCost({ ...s.inventory }, cost);
      inventory["food-kelp-cookie"] = (inventory["food-kelp-cookie"] || 0) + 2;
      return { ...s, inventory, minaBakes: s.minaBakes + 1 };
    });
    play("craftSuccess");
    toast("Mina baked 2 Warm Kelp Cookies!");
    return true;
  };

  const claimBubblesDelivery = () => {
    const today = localDateKey();
    if ((stateRef.current.villagerGiftCounts.bubbles || 0) < 1 || stateRef.current.bubblesDeliveryDate === today) return null;
    const bottleItemId = "sealed-frosted-bottle";
    const bonusItemId = BUBBLES_BONUSES[Math.floor(Math.random() * BUBBLES_BONUSES.length)];
    setState((s) => ({
      ...s,
      bubblesDeliveryDate: today,
      inventory: {
        ...s.inventory,
        [bottleItemId]: (s.inventory[bottleItemId] || 0) + 1,
        [bonusItemId]: (s.inventory[bonusItemId] || 0) + 1,
      },
    }));
    play("oceanWaterSplash");
    toast(`Bubbles delivered a Frosted Bottle and ${ITEMS[bonusItemId].name}!`);
    return { bottleItemId, bonusItemId };
  };

  const claimPearlsFriendshipGift = () => {
    const earnedRewards = Math.floor((stateRef.current.villagerGiftCounts.pearl || 0) / 3);
    if (stateRef.current.pearlRewardsClaimed >= earnedRewards) return null;
    const rewardItemId = PEARL_FRIENDSHIP_REWARDS[stateRef.current.pearlRewardsClaimed % PEARL_FRIENDSHIP_REWARDS.length];
    setState((s) => ({
      ...s,
      pearlRewardsClaimed: s.pearlRewardsClaimed + 1,
      inventory: { ...s.inventory, [rewardItemId]: (s.inventory[rewardItemId] || 0) + 1 },
    }));
    play("pearl");
    toast(`Pearl formed a ${ITEMS[rewardItemId].name} for you!`);
    return rewardItemId;
  };

  const claimPenelopeCleanupReward = () => {
    const earnedRewards = Math.floor((stateRef.current.villagerGiftCounts.penelope || 0) / 3);
    if (stateRef.current.penelopeRewardsClaimed >= earnedRewards) return null;
    const reward = PENELOPE_CLEANUP_REWARDS[stateRef.current.penelopeRewardsClaimed % PENELOPE_CLEANUP_REWARDS.length];
    setState((s) => ({
      ...s,
      penelopeRewardsClaimed: s.penelopeRewardsClaimed + 1,
      inventory: { ...s.inventory, [reward.itemId]: (s.inventory[reward.itemId] || 0) + reward.count },
    }));
    play(ITEMS[reward.itemId].sfx, 0.8);
    toast(`Penelope dropped ${reward.count} ${ITEMS[reward.itemId].name}${reward.count === 1 ? "" : "s"} for you!`);
    return reward;
  };

  const completeSandyStormHunt = () => {
    const current = stateRef.current;
    if (current.sandyStormHuntsCompleted >= current.stormCleanupCompletions) return null;
    const cost = [{ itemId: "trash-plastic", count: 1 }, { itemId: "glass-blue", count: 1 }];
    if (!hasEnough(cost)) return null;
    const reward = SANDY_STORM_REWARDS[current.sandyStormHuntsCompleted % SANDY_STORM_REWARDS.length];
    setState((s) => {
      const inventory = deductCost({ ...s.inventory }, cost);
      inventory[reward.itemId] = (inventory[reward.itemId] || 0) + reward.count;
      return { ...s, inventory, sandyStormHuntsCompleted: s.sandyStormHuntsCompleted + 1, sandDollars: s.sandDollars + 1 };
    });
    play("questComplete", 0.75);
    toast(`Sandy's checklist complete: ${reward.count} ${ITEMS[reward.itemId].name}${reward.count === 1 ? "" : "s"} and 1 Sand Dollar!`);
    return reward;
  };

  const tradeWithKai = (shellId: string) => {
    const current = stateRef.current;
    if (!current.questProgress.kaiburrowsecret || !KAI_TRADEABLE_SHELL_IDS.includes(shellId) || (current.inventory[shellId] || 0) < 3) return null;
    const rewardItemId = KAI_BURIED_REWARDS[current.kaiBuriedTrades % KAI_BURIED_REWARDS.length];
    setState((s) => {
      const inventory = deductCost({ ...s.inventory }, [{ itemId: shellId, count: 2 }]);
      inventory[rewardItemId] = (inventory[rewardItemId] || 0) + 1;
      return { ...s, inventory, kaiBuriedTrades: s.kaiBuriedTrades + 1 };
    });
    play("oceanWaterSplash", 0.55);
    window.setTimeout(() => play(ITEMS[rewardItemId].sfx, 0.8), 300);
    toast(`Pfft! Kai uncovered ${ITEMS[rewardItemId].name}.`);
    return rewardItemId;
  };

  const tradeWithMisty = (itemId: string) => {
    const current = stateRef.current;
    const today = localDateKey();
    if (!getScheduleStatus("misty").available || current.mistyTradeDate === today || !["bioluminescent-shard", "moonstone"].includes(itemId) || (current.inventory[itemId] || 0) < 1) return null;
    const rewardItemId = MISTY_EXCHANGE_REWARDS[current.mistyTrades % MISTY_EXCHANGE_REWARDS.length];
    setState((s) => {
      const inventory = deductCost({ ...s.inventory }, [{ itemId, count: 1 }]);
      inventory[rewardItemId] = (inventory[rewardItemId] || 0) + 1;
      return {
  ...s,
  inventory,
  mistyTradeDate: today,
  mistyTrades: s.mistyTrades + 1,

  villagerGiftCounts: {
    ...s.villagerGiftCounts,
    misty: Math.max(s.villagerGiftCounts.misty || 0, s.mistyTrades + 1),
  },
};
    });
    play("pearl", 0.75);
    window.setTimeout(() => play(ITEMS[rewardItemId].sfx, 0.75), 350);
    toast(`Misty's moonlit current reveals ${ITEMS[rewardItemId].name}.`);
    return rewardItemId;
  };

  const claimMistyFriendshipReward = () => {
    const current = stateRef.current;
    if (!getScheduleStatus("misty").available || current.mistyFriendshipRewardClaimed || (current.villagerGiftCounts.misty || 0) < 3) return null;
    const rewardItemId = "misty-moon-lantern";
    setState((s) => ({
      ...s,
      mistyFriendshipRewardClaimed: true,
      inventory: { ...s.inventory, [rewardItemId]: (s.inventory[rewardItemId] || 0) + 1 },
    }));
    play("pearl", 0.9);
    toast("Misty gives you a softly glowing Moon Jelly Lantern!");
    return rewardItemId;
  };

  const createPaintedShell = (shellId: string, color: string, pattern: string, requestedName?: string) => {
    const current = stateRef.current;
    const patterns = [
      ...BASIC_SHELL_PATTERNS,
      ...(current.questProgress.sunnyshellpalette ? [SUNNY_QUEST_PATTERN] : []),
      ...(current.notebookRewardsClaimed.includes("beachcombing-shells") ? [...NOTEBOOK_SHELL_PATTERNS] : []),
    ];
    if (
      !(PAINTABLE_SHELL_IDS as readonly string[]).includes(shellId) ||
      !(SHELL_PAINT_COLORS as readonly string[]).includes(color) ||
      !patterns.includes(pattern) ||
      (current.inventory[shellId] || 0) < 1 ||
      (current.inventory["paint-pigment"] || 0) < 1
    ) return null;
    const picture: PaintedShell = {
      id: `painted-shell-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name: requestedName?.trim().slice(0, 50) || defaultPaintedShellName(ITEMS[shellId].name, pattern),
      shellId,
      color,
      pattern,
      createdAt: Date.now(),
    };
    setState((s) => {
      const inventory = deductCost({ ...s.inventory }, [{ itemId: shellId, count: 1 }, { itemId: "paint-pigment", count: 1 }]);
      inventory["painted-shell"] = (inventory["painted-shell"] || 0) + 1;
      return { ...s, inventory, paintedShells: [...s.paintedShells, picture] };
    });
    play("paintPigment", 0.8);
    window.setTimeout(() => play("sparkle", 0.45), 350);
    toast(`${picture.name} added to Sunny's Painted Shell Gallery!`);
    return picture;
  };

  const tradeWithSplash = () => {
    const cost = [{ itemId: "fresh-reef-fish", count: 1 }];
    if (!hasEnough(cost)) return null;
    const tradeNumber = stateRef.current.splashTrades;
    const rewardItemId = SPLASH_TRADE_REWARDS[tradeNumber % SPLASH_TRADE_REWARDS.length];
    const story = SPLASH_STORIES[tradeNumber % SPLASH_STORIES.length];
    setState((s) => {
      const inventory = deductCost({ ...s.inventory }, cost);
      inventory[rewardItemId] = (inventory[rewardItemId] || 0) + 1;
      return { ...s, inventory, splashTrades: s.splashTrades + 1 };
    });
    play("craftSuccess");
    toast(`Splash traded you ${ITEMS[rewardItemId].name}!`);
    return { rewardItemId, story };
  };

  const dismissOlliNotification = () => {
    setState((s) => ({ ...s, olliNotificationPending: false }));
  };

  const requestOlliClue = () => {
    if (!stateRef.current.olliHidingLocation) return;
    setState((s) => ({
      ...s,
      olliNotificationPending: false,
      olliClueStage: Math.min(2, s.olliClueStage + 1),
    }));
    play("oceanWaterSplash", 0.45);
  };

  const findOlli = (location: OlliHidingLocation) => {
    if (stateRef.current.olliHidingLocation !== location) return null;
    const rewardItemId = getOlliInkReward(stateRef.current.olliHuntsCompleted);
    setState((s) => ({
      ...s,
      olliHidingLocation: null,
      olliNotificationPending: false,
      olliClueStage: 0,
      olliHuntsCompleted: s.olliHuntsCompleted + 1,
      inventory: { ...s.inventory, [rewardItemId]: (s.inventory[rewardItemId] || 0) + 1 },
    }));
    play("oceanWaterSplash", 0.6);
    window.setTimeout(() => play(ITEMS[rewardItemId].sfx, 0.75), 350);
    toast(`You found Olli! He shared ${ITEMS[rewardItemId].name}.`);
    return rewardItemId;
  };

  const createOlliInkPicture = (inkId: string, background: string, stamp: string, pattern: string, requestedName?: string) => {
    const allInkIds = [...OLLI_INK_IDS, "ink-pumpkin-orange"] as string[];
    if (
      !allInkIds.includes(inkId) ||
      !(OLLI_ART_BACKGROUNDS as readonly string[]).includes(background) ||
      !(OLLI_ART_STAMPS as readonly string[]).includes(stamp) ||
      !(OLLI_ART_PATTERNS as readonly string[]).includes(pattern) ||
      (stateRef.current.inventory[inkId] || 0) < 1
    ) return null;
    const picture: OlliInkPicture = {
      id: `olli-art-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name: requestedName?.trim().slice(0, 50) || `${stamp} in ${ITEMS[inkId].name}`,
      inkId,
      background,
      stamp,
      pattern,
      createdAt: Date.now(),
    };
    setState((s) => ({
      ...s,
      olliInkPictures: [...s.olliInkPictures, picture],
      inventory: (() => {
        const inventory = { ...s.inventory, [inkId]: Math.max(0, (s.inventory[inkId] || 0) - 1) };
        const rewards = ["painting-sunset-shoreline-lighthouse", "painting-seaside-spring-flowers", "painting-seaside-winter", "painting-autumn-moonlight", "painting-the-seaside-retreat"];
        const count = s.olliInkPictures.length + 1;
        rewards.forEach((id, index) => { if (count >= (index + 1) * 3 && !(inventory[id] > 0)) inventory[id] = 1; });
        return inventory;
      })(),
    }));
    play("paintPigment", 0.8);
    window.setTimeout(() => play("sparkle", 0.45), 450);
    toast(`${picture.name} added to Olli's Ink Gallery!`);
    return picture;
  };

  const completeOlliRingToss = (score: number) => {
    const safeScore = Math.max(0, Math.min(5, Math.floor(score)));
    const today = localDateKey();
    const rewarded = safeScore === 5 && stateRef.current.olliRingRewardDate !== today;
    const bestScore = Math.max(stateRef.current.olliRingBestScore, safeScore);
    setState((s) => ({
      ...s,
      olliRingBestScore: Math.max(s.olliRingBestScore, safeScore),
      olliRingRewardDate: rewarded ? today : s.olliRingRewardDate,
      sandDollars: rewarded ? s.sandDollars + 3 : s.sandDollars,
    }));
    play(safeScore > 0 ? "questComplete" : "oceanWaterSplash", 0.7);
    if (rewarded) toast("Perfect ring toss! Olli awarded 3 Sand Dollars.");
    return { rewarded, bestScore };
  };

  const sellToSeaweed = (itemId: string) => {
    const price = seaweedSalePrice(itemId);
    if (!price || (stateRef.current.inventory[itemId] || 0) < 1) return false;

    setState((s) => ({
      ...s,
      sandDollars: s.sandDollars + price,
      inventory: { ...s.inventory, [itemId]: (s.inventory[itemId] || 0) - 1 },
    }));
    play("sandDollarCoin");
    toast(`Seaweed paid ${price} Sand Dollar${price === 1 ? "" : "s"}.`);
    return true;
  };

  const createCustomJewelry = (kind: JewelryKind, materials: string[], requestedName?: string) => {
    const details = JEWELRY_KIND_DETAILS[kind];
    if (!details || materials.length !== details.slots || materials.some((id) => !jewelryMaterialIds(kind).includes(id))) {
      return { ok: false };
    }

    const costCounts: Record<string, number> = { [details.foundationId]: 1 };
    for (const material of materials) costCounts[material] = (costCounts[material] || 0) + 1;
    if (Object.entries(costCounts).some(([itemId, count]) => (stateRef.current.inventory[itemId] || 0) < count)) {
      return { ok: false };
    }

    const cleanName = requestedName?.trim().slice(0, 50) || defaultJewelryName(kind, materials);
    const piece: CustomJewelryPiece = {
      id: `jewelry-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      kind,
      name: cleanName,
      materials: [...materials],
      value: calculateJewelryValue(kind, materials),
      favorite: false,
      createdAt: Date.now(),
    };

    setState((s) => {
      const inventory = { ...s.inventory };
      for (const [itemId, count] of Object.entries(costCounts)) inventory[itemId] = Math.max(0, (inventory[itemId] || 0) - count);
      return { ...s, inventory, customJewelry: [...s.customJewelry, piece] };
    });
    play("craftSuccess");
    toast(`${piece.name} completed!`);
    return { ok: true, piece };
  };

  const toggleCustomJewelryFavorite = (pieceId: string) => {
    setState((s) => ({
      ...s,
      customJewelry: s.customJewelry.map((piece) => piece.id === pieceId ? { ...piece, favorite: !piece.favorite } : piece),
    }));
  };

  const sellCustomJewelry = (pieceId: string) => {
    const piece = stateRef.current.customJewelry.find((candidate) => candidate.id === pieceId);
    if (!piece || piece.favorite) return false;
    setState((s) => ({
      ...s,
      customJewelry: s.customJewelry.filter((candidate) => candidate.id !== pieceId),
      sandDollars: s.sandDollars + piece.value,
    }));
    play("sandDollarCoin");
    toast(`Seaweed paid ${piece.value} Sand Dollars for ${piece.name}.`);
    return true;
  };

  const collectStardust = () => {
    const night = getStardustNight();
    const current = stateRef.current;
    if (!night || (current.nightVisitorVisits.orion || 0) < 3 || current.stardustClaimDate === night) return;
    const itemId = "orion-stardust-drifts";
    const next = {
      ...current,
      stardustClaimDate: night,
      inventory: { ...current.inventory, [itemId]: (current.inventory[itemId] || 0) + 1 },
    };
    stateRef.current = next;
    setState(next);
    play("sparkle");
    toast("Collected Stardust Drifts from the Moonlit Sandbar!");
  };

  const addHourglassStardust = () => {
    const current = stateRef.current;
    const itemId = "orion-stardust-drifts";
    if (!current.crafted.includes("hourglass-restored") || current.hourglassHasStardust || !current.inventory[itemId]) return;
    const next = {
      ...current,
      hourglassHasStardust: true,
      inventory: deductCost({ ...current.inventory }, [{ itemId, count: 1 }]),
    };
    stateRef.current = next;
    setState(next);
    play("sparkle");
    toast("Stardust Drifts now shimmer inside your Sands of Time Hourglass.");
  };

  const claimBooSand = (itemId: string) => {
    const today = localDateKey();
    if (!stateRef.current.sandbarsUnlocked || !stateRef.current.booToolSetDelivered || stateRef.current.booSandClaimDate === today || !getBooSands().includes(itemId)) return false;
    setState((s) => ({
      ...s,
      booSandClaimDate: today,
      inventory: { ...s.inventory, [itemId]: (s.inventory[itemId] || 0) + 3 },
    }));
    play(ITEMS[itemId].sfx);
    toast(`Boo shared 3 scoops of ${ITEMS[itemId].name}!`);
    return true;
  };

  const deliverBooToolSet = () => {
    if (!stateRef.current.sandbarsUnlocked || stateRef.current.booToolSetDelivered || (stateRef.current.inventory["boo-sand-art-tool-set"] || 0) < 1) return false;
    setState((s) => ({
      ...s,
      booToolSetDelivered: true,
      inventory: { ...s.inventory, "boo-sand-art-tool-set": Math.max(0, (s.inventory["boo-sand-art-tool-set"] || 0) - 1) },
    }));
    play("craftSuccess");
    toast("Boo clicks his new tools together. His Custom Bottle Studio is open!");
    return true;
  };

  const saveFlowerArrangement = (vaseId:string, stems:{id:string;slot:number}[], requestedName:string) => {
    const current=stateRef.current;
    if (!ITEMS[vaseId] || !((vaseId==="flower-vase" || vaseId==="pearl-vase" || vaseId.startsWith("flower-vase--") || vaseId.startsWith("pearl-vase--"))) || stems.length<1 || stems.length>10 || new Set(stems.map(x=>x.slot)).size!==stems.length || stems.some(x=>!ITEMS[x.id] || x.slot<0 || x.slot>9)) return false;
    const counts:Record<string,number>={[vaseId]:1};
    for(const stem of stems)counts[stem.id]=(counts[stem.id]||0)+1;
    if(Object.entries(counts).some(([id,n])=>(current.inventory[id]||0)<n))return false;
    const arrangement:SavedFlowerArrangement={id:`flower-${Date.now()}-${Math.random().toString(36).slice(2,8)}`,name:requestedName.trim().slice(0,50)||"Coastal Flower Arrangement",vaseId,stems:stems.map(x=>({...x})),createdAt:Date.now()};
    setState(old=>{const inventory={...old.inventory};for(const [id,n] of Object.entries(counts))inventory[id]-=n;return {...old,inventory,flowerArrangements:[...(old.flowerArrangements||[]),arrangement],flowerDesigns:[...(old.flowerDesigns||[]),arrangement]};});
    toast(`${arrangement.name} saved to My Flower Arrangements!`);
    return true;
  };

  const flowerArrangementValue = (arrangement: SavedFlowerArrangement) => {
    const special = /moon|glow|radiant|twinkle|orchid|winter|christmas|hibiscus|rain-lily|rare/i;
    const uncommon = /sea-holly|morning-glory|primrose|mallow|lavender|sunflower/i;
    const stemValue = arrangement.stems.reduce((total,stem)=>total+(special.test(stem.id)?18:uncommon.test(stem.id)?10:6),0);
    const vaseValue = arrangement.vaseId.includes("--") ? 20 : arrangement.vaseId.startsWith("pearl-vase") ? 24 : 12;
    return vaseValue+stemValue+(arrangement.stems.length>=6?12:0);
  };
  const sellFlowerArrangement = (id:string) => {
    const arrangement=(stateRef.current.flowerArrangements||[]).find(a=>a.id===id);
    if(!arrangement)return false;
    const value=flowerArrangementValue(arrangement);
    setState(old=>({...old,flowerArrangements:(old.flowerArrangements||[]).filter(a=>a.id!==id),flowerDesigns:(old.flowerDesigns||[]).some(a=>a.id===id)?old.flowerDesigns:[...(old.flowerDesigns||[]),arrangement],sandDollars:old.sandDollars+value}));
    play("sandDollarCoin");
    toast(`Seaweed paid ${value} Sand Dollars for ${arrangement.name}.`);
    return true;
  };
  const giftFlowerArrangement = (id:string,villagerId:string) => {
    const arrangement=(stateRef.current.flowerArrangements||[]).find(a=>a.id===id);
    const villager=VILLAGERS[villagerId];
    if(!arrangement||!villager)return false;
    setState(old=>({...old,flowerArrangements:(old.flowerArrangements||[]).filter(a=>a.id!==id),flowerDesigns:(old.flowerDesigns||[]).some(a=>a.id===id)?old.flowerDesigns:[...(old.flowerDesigns||[]),arrangement]}));
    play("craftSuccess");
    toast(`${villager.name} happily received ${arrangement.name}!`);
    return true;
  };

  const recreateFlowerDesign = (designId:string) => {
    const design=(stateRef.current.flowerDesigns||[]).find(a=>a.id===designId);
    if(!design)return false;
    return saveFlowerArrangement(design.vaseId,design.stems,design.name);
  };

  const createCustomSandBottle = (layers: string[], accentId: string | null = null, requestedName?: string, shape: "classic" | "leaf" | "moon" = "classic") => {
    if (shape === "leaf" && !stateRef.current.crafted.includes("robin-friendship:3")) return { ok: false };
    if (shape === "moon" && !stateRef.current.crafted.includes("moon-shaped-sand-bottle")) return { ok: false };
    if (layers.length !== 5 || layers.some((id) => !(CUSTOM_SAND_IDS as readonly string[]).includes(id)) || (accentId && !(CUSTOM_SAND_ACCENT_IDS as readonly string[]).includes(accentId))) return { ok: false };
    const costs: Record<string, number> = { "empty-glass-bottle": 1 };
    for (const layer of layers) costs[layer] = (costs[layer] || 0) + 1;
    if (accentId) costs[accentId] = (costs[accentId] || 0) + 1;
    if (Object.entries(costs).some(([itemId, count]) => (stateRef.current.inventory[itemId] || 0) < count)) return { ok: false };
    const bottle: CustomSandBottle = {
      id: `sand-bottle-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name: requestedName?.trim().slice(0, 50) || defaultSandBottleName(layers),
      layers: [...layers],
      accentId,
      shape,
      value: calculateSandBottleValue(layers, accentId),
      favorite: false,
      createdAt: Date.now(),
    };
    setState((s) => {
      const inventory = { ...s.inventory };
      for (const [itemId, count] of Object.entries(costs)) inventory[itemId] = Math.max(0, (inventory[itemId] || 0) - count);
      return { ...s, inventory, customSandBottles: [...s.customSandBottles, bottle] };
    });
    play("craftSuccess");
    toast(`${bottle.name} completed!`);
    return { ok: true, bottle };
  };

  const toggleCustomSandBottleFavorite = (bottleId: string) => {
    setState((s) => ({ ...s, customSandBottles: s.customSandBottles.map((bottle) => bottle.id === bottleId ? { ...bottle, favorite: !bottle.favorite } : bottle) }));
  };

  const sellCustomSandBottle = (bottleId: string) => {
    const bottle = stateRef.current.customSandBottles.find((candidate) => candidate.id === bottleId);
    if (!bottle || bottle.favorite) return false;
    setState((s) => ({ ...s, customSandBottles: s.customSandBottles.filter((candidate) => candidate.id !== bottleId), sandDollars: s.sandDollars + bottle.value }));
    play("sandDollarCoin");
    toast(`Seaweed paid ${bottle.value} Sand Dollars for ${bottle.name}.`);
    return true;
  };

  const discoverBabyFish = (speciesId: string) => {
    if (!stateRef.current.ghostNetCut || stateRef.current.pendingBabyFishId || stateRef.current.aquariumResidents.some(r => r.speciesId === speciesId)) return false;
    const species = getAquariumSpecies(speciesId);
    if (!species) return false;
    setState(s => ({ ...s, pendingBabyFishId: speciesId, discoveredAquariumFish: s.discoveredAquariumFish.includes(speciesId) ? s.discoveredAquariumFish : [...s.discoveredAquariumFish, speciesId] }));
    play("sparkle");
    toast(`You discovered a ${species.babyName}! Bring the baby to Waverly’s Nursery Aquarium.`);
    return true;
  };

  const admitBabyFish = () => {
    const speciesId = stateRef.current.pendingBabyFishId;
    const species = speciesId ? getAquariumSpecies(speciesId) : null;
    if (!speciesId || !species) return false;
    const resident: AquariumResident = { id: `aquarium-${Date.now()}-${speciesId}`, speciesId, arrivedDate: aquariumDateKey() };
    setState(s => ({ ...s, pendingBabyFishId: null, aquariumResidents: [...s.aquariumResidents, resident], raisedAquariumFish: s.raisedAquariumFish.includes(speciesId) ? s.raisedAquariumFish : [...s.raisedAquariumFish, speciesId] }));
    play("sparkle");
    toast(`${species.babyName} is safely settled in Waverly’s aquarium.`);
    return true;
  };

  const releaseAquariumFish = (residentId: string) => {
    const resident = stateRef.current.aquariumResidents.find(r => r.id === residentId);
    const species = resident ? getAquariumSpecies(resident.speciesId) : null;
    if (!resident || !species) return false;
    const age = Math.floor((new Date(aquariumDateKey()+"T12:00:00").getTime() - new Date(resident.arrivedDate+"T12:00:00").getTime()) / 86400000);
    if (age < species.daysToMature) return false;
    let newlyEarned: string[] = [];
    setState(s => {
      const releasedAquariumFish = s.releasedAquariumFish.includes(species.id) ? s.releasedAquariumFish : [...s.releasedAquariumFish, species.id];
      const uniqueReleased = new Set(releasedAquariumFish).size;
      const unlocked = AQUARIUM_SHELL_MILESTONES.filter(m => uniqueReleased >= m.releases && !s.rareShellDisplays.includes(m.id));
      newlyEarned = unlocked.map(m => m.name);
      return {
        ...s,
        aquariumResidents: s.aquariumResidents.filter(r => r.id !== residentId),
        releasedAquariumFish,
        rareShellDisplays: [...s.rareShellDisplays, ...unlocked.map(m => m.id)],
      };
    });
    play("oceanWaterSplash");
    toast(newlyEarned.length ? `${species.name} returned to the restored reef! Waverly added ${newlyEarned.join(" and ")} to the Rare Shell Shelf.` : `${species.name} has returned to the restored reef!`);
    return true;
  };

  const careForAquariumFish = (residentId: string) => {
    const resident = stateRef.current.aquariumResidents.find(r => r.id === residentId);
    const species = resident ? getAquariumSpecies(resident.speciesId) : null;
    if (!resident || !species) return null;
    const today = shorelineDayKey();
    if (checkedThisShorelineDay(stateRef.current.aquariumCareDates[residentId], today)) return null;
    setState(s => ({ ...s, aquariumCareDates: { ...s.aquariumCareDates, [residentId]: today } }));
    play("sparkle");
    toast(species.careNote);
    return species.careNote;
  };

  const setAudioSetting = <K extends keyof AudioSettings>(key: K, value: AudioSettings[K]) => {
    setState((s) => ({ ...s, audio: { ...s.audio, [key]: value } }));
  };

  const applyOffshoreAction = (action: OffshoreAction) => {
    const result = advanceOffshore(stateRef.current, action);
    stateRef.current = result.state;
    setState(result.state);
    if (result.sound) play(result.sound);
    if (action.type !== 'dock-fishing' && action.type !== 'talk-about-frost'
      && action.type !== 'search-for-frost' && action.type !== 'finish-frost-hide-and-seek') toast(result.message);
    return result;
  };
  const offshoreAction = (action: OffshoreAction) => applyOffshoreAction(action).message;
  const reelDockCatch = (night: boolean) => applyOffshoreAction({ type: 'dock-fishing', night });

  const islandCollectionSounds: Record<string, string> = {
    "island-glass-ball": "islandBall",
    "island-rope": "islandRope",
    "island-cork": "islandCork",
    "island-tin": "islandTin",
    "island-metal": "islandMetal",
  };
  const islandConstructionSounds: Record<string, string> = {
    "raw-stone": "islandStone",
    "island-volcanic-rock": "islandStone",
    "raw-driftwood-planks": "islandWood",
    "driftwood-oar": "islandWood",
    "island-metal": "islandMetal",
  };

  const islandAction = (action: IslandAction, tripStart: number, night: boolean) => {
    const current = stateRef.current;
    if (!hydrated || !current.rowboatRepaired || current.offshore.voyage) return "Visit from Cove Dock when your boat is ready.";
    if (action.type === "claim-ring" && current.harbor.unlocked) return "Harbor Hoop is already unlocked.";
    const result = updateIsland(current.island, current.inventory, action, tripStart, night);
    if (!result) return "That action is unavailable.";
    const gained = Object.keys(result.inventory).filter(id => result.inventory[id] > (current.inventory[id] || 0));
    const notebookDiscovered = { ...current.notebookDiscovered };
    for (const id of gained) notebookDiscovered[id] = true;
    const harbor = action.type === "claim-ring" ? { ...current.harbor, unlocked: true } : current.harbor;
    const next = { ...current, ...result, notebookDiscovered, harbor };
    stateRef.current = next;
    setState(next);
    if (action.type === "claim-ring") {
      play("oceanWaterSplash", 0.35);
      return "Collected the weathered life preserver. Harbor Hoop unlocked!";
    }
    if (action.type === "collect") {
      const item = ITEMS[gained[0]];
      if (item) play(islandCollectionSounds[item.id] ?? item.sfx, 0.55);
    } else if (action.type === "deliver") {
      play(islandConstructionSounds[action.item] ?? ITEMS[action.item].sfx, 0.55);
    }
    if (result.island.stage > current.island.stage) {
      const completed = ISLAND_PROJECTS[current.island.stage].name;
      return result.island.stage === 3 ? "Lantern room complete. The lighthouse is lit!" : `${completed} complete!`;
    }
    if (action.type === "deliver" || action.type === "store" || action.type === "take") {
      const verb = { deliver: "Delivered", store: "Stored", take: "Packed" }[action.type];
      return `${verb} one ${ITEMS[action.item].name}.`;
    }
    const finds = gained.map(id => ITEMS[id].name).join(", ");
    return action.type === "open-locker" ? `The keeper’s locker held a ${finds}.` : (action.type === "craft-float" || action.type === "craft-reflective") ? `Crafted a ${finds}.` : `Found ${finds}.`;
  };

  const harborAction = (action: HarborAction) => {
    const current = stateRef.current;
    const result = hydrated ? updateHarbor(current.harbor, action) : null;
    if (!result) return { message: "That harbor activity is unavailable.", sound: "", earnedTier: 0 };
    if (result.progress === current.harbor) return { message: result.message, sound: result.sound, earnedTier: 0 };
    const inventory = { ...current.inventory };
    const notebookDiscovered = { ...current.notebookDiscovered };
    for (const tier of HARBOR_TIERS.slice(current.harbor.tier, result.progress.tier)) {
      for (const reward of tier.rewards) {
        const id = harborRewardId(reward);
        inventory[id] = (inventory[id] || 0) + (reward === "Reflective Sea Glass" ? 2 : 1);
        notebookDiscovered[id] = true;
      }
    }
    const next = { ...current, harbor: result.progress, inventory, notebookDiscovered };
    stateRef.current = next;
    setState(next);
    return { message: result.message, sound: result.sound,
      earnedTier: result.progress.tier > current.harbor.tier ? result.progress.tier : 0 };
  };

  const resetProgress = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
    setState(DEFAULT_STATE);
    setScreen("beach");
    toast("Progress reset");
  };

  const zone = SCREEN_ZONE[screen];

  const value = useMemo(
    () => ({
      state,
      screen,
      zone,
      setScreen,
      offshoreAction,
      islandAction,
      harborAction,
      reelDockCatch,
      collectItem,
      claimLilyPadReward,
      updateCoveLobsterTrap,
      releaseCoveTrapCreature,
      openShelbyRescueSeedPacket,
      openCoveTimeCapsule,
    checkBeachChest,
    openBeachChest,
    tradeCurrentRideKeepsake,
    unsealJournal,
      openWinterIceBlock,
      talkToMaeve,
      giftMaeve,
      claimMaeveReward,
      collectWindTreasure,
      placeRobinNest,
      repairRobinNest,
      placeRobinFeeder,
      placeHummingbirdFeeder,
      fillHummingbirdFeeder,
      refillRobinFeeder,
      replaceRobinFeeder,
      giftRobin,
      giveRobinBirdhouse,
      placeRobinNestDecorations,
      fillRobinBirdbath,
      robinNestingAction,
      activateRobinGreenhouse,
      tendGardenGazingGlobe,
      packShelbyItem,
      sendShelbyShipment,
      claimShelbyShipment,
      recordWeatherChartObservation,
      recordShelbyForecast,
      createWeatheredShipChart,
      emptyBucket,
      unlockRetreatPostcard,
      shareRetreatPicnic,
      sendRetreatPostcard,
      saveCrystalBowl,
      craft,
      collectNewYearKeepsake,
      makeCadenceNewYearWish,
      toggleNewYearLantern,
      grantNewYearWishes,
      christmasStockingAction,
      lighthouseStockingAction,
      cook,
      feedCadenceFood,
      useCadenceBubbleBath: () => useInventoryServing("cadence-rose-milk-bubble-bath"),
      useSpaTreatment: useInventoryServing,
      giveCadenceBlocks,
      claimKitchenReward,
      jelloAction,
      iceCreamAction,
      useBabyBottle,
      bottleRoseMilk,
      openOriginalBottle,
      findSeashellPen,
      recordBottleDiscovery,
      sendBottleLetter,
      openBottleReply,
      claimQuest,
      openChest,
      searchChest,
      cutNet,
      restoreShip,
      hasEnough,
      play,
      playBottleSequence,
      setAudioSetting,
      resetProgress,
      bucketCapacity: BUCKET_CAPACITY,
      netCutTarget: NET_CUT_TARGET,
      trapPryTarget: TRAP_PRY_TARGET,
      lastToast,
      tapElly,
      careEllyGarden,
      feedSnappy,
      giftSnappyChoker,
      pryTrap,
      tradeWithLibby,
      scratchMarshmallow,
      giftMarshmallow,
      giveMarshmallowFluffyBed,
      restMarshmallowInBed,
      throwBallToSalty,
      addFoundConstellation,
      digBeachBag,
      tradeWithSeagull,
      shooSeagull,
      feedKelpToBirds,
      splashBirds,
      ignoreBirds,
      reinflateRaft,
      checkRaftAirLevel,
      giftVillager,
      musicOverride,
      setMusicOverride,
      notebookOpen,
      setNotebookOpen,
      markNotebookSeen,
      markVillagerEncounter,
      visitNightVisitor,
      claimNotebookReward,
      saveSandcastle,
      addLookoutSighting,
      addTidePoolDiscovery,
      completeTidePoolSearch,
      collectTidePoolShellHollow,
      claimPenelopeCleanupReward,
      completeSandyStormHunt,
      createPaintedShell,
      tradeWithKai,
      tradeWithMisty,
      claimMistyFriendshipReward,
      recoverMaevesKettle,
      checkWeather,
      completeStormCleanup,
      collectRainBarrelWater,
      haveTeaWithMaeve,
      completeGroveNursery,
      advanceHoneybell,
      visitGroveBees,
      buyFromSeaweed,
      buyFromTraveler,
      openShelbyCargo,
      cultivateWithCoral,
      bakeWithMina,
      claimBubblesDelivery,
      claimPearlsFriendshipGift,
      tradeWithSplash,
      dismissOlliNotification,
      requestOlliClue,
      findOlli,
      createOlliInkPicture,
      completeOlliRingToss,
      sellToSeaweed,
      collectSeaWater,
      restoreAntique,
      barnabyMuseumAction,
      inspectFoundBottle,
      createCustomJewelry,
      toggleCustomJewelryFavorite,
      sellCustomJewelry,
      collectStardust,
      addHourglassStardust,
      claimBooSand,
      deliverBooToolSet,
      createCustomSandBottle,
      saveFlowerArrangement,
      flowerArrangementValue,
      sellFlowerArrangement,
      giftFlowerArrangement,
      recreateFlowerDesign,
      toggleCustomSandBottleFavorite,
      sellCustomSandBottle,
      discoverBabyFish,
      admitBabyFish,
      releaseAquariumFish,
      careForAquariumFish,
    }),
    [state, screen, zone, lastToast, musicOverride, notebookOpen, hydrated]
  );

  return <GameCtx.Provider value={value}>{children}</GameCtx.Provider>;
}

export function useGame() {
  const ctx = useContext(GameCtx);
  if (!ctx) throw new Error("useGame must be used within GameProvider");
  return ctx;
}
