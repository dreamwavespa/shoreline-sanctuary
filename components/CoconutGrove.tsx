"use client";

import NewYearKeepsake from "./NewYearKeepsake";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { ITEMS } from "@/lib/items";
import { SCENES } from "@/lib/media";
import { checkedThisShorelineDay } from "@/lib/shoreline-day";
import { GARDEN_GAZING_GLOBE } from "@/lib/garden-gazing-globe";
import { useShorelineDay } from "./useShorelineDay";
import { BEE_VISIT_COOLDOWN_MS, useGame } from "@/lib/store";
import HiddenGroveNursery, { WateringCanIcon } from "./HiddenGroveNursery";
import WoodlandTrail from "./WoodlandTrail";
import SnowyWinterCove from "./SnowyWinterCove";


type NodeId = "orange" | "palms" | "berries" | "herbs" | "coastal" | "fruit" | "roots" | "seasonal" | "vegetables";
type HarvestTimes = Partial<Record<NodeId, number>>;

const groveImageButton = "absolute z-20 aspect-square min-h-11 min-w-11 w-[16%] max-w-20 rounded-xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-yellow-300 active:brightness-110";
const grovePathButton = groveImageButton + " overflow-hidden bg-emerald-950 shadow-lg ring-2 ring-amber-100/90";

const COLORED_PUMPKINS = ["white-pumpkin", "yellow-pumpkin", "green-pumpkin", "blue-pumpkin", "carnelian-crystal-pumpkin"] as const;
const MYSTERY_HERB_KEY = "shoreline-imported-herb-v1";
const MYSTERY_HERB_GROW_MS = 45 * 60_000;
const MYSTERY_HERBS = ["island-vanilla-orchid", "moonmint-leaves", "tropical-hibiscus"] as const;
type MysteryHerb = { result: typeof MYSTERY_HERBS[number]; plantedAt: number; rareSeedBonus?: boolean };
const FLOWER_BED_KEY = "shoreline-grove-flowerbed-v1";
const FLOWER_GROW_MS = 30 * 60_000;
const flowerGrowMs = (hasTurtleCan: boolean) => hasTurtleCan ? 20 * 60_000 : FLOWER_GROW_MS;
const FLOWERS = [
  { seed: "shelldon-moon-tide-seed", flower: "shelldon-moon-tide-blossom" },
  { seed: "seed-beach-rose", flower: "flower-beach-rose" },
  { seed: "seed-sea-holly", flower: "flower-sea-holly" },
  { seed: "seed-seaside-daisy", flower: "flower-seaside-daisy" },
  { seed: "seed-coastal-sunflower", flower: "flower-coastal-sunflower" },
  { seed: "seed-dune-evening-primrose", flower: "flower-dune-evening-primrose" },
  { seed: "seed-saltmarsh-mallow", flower: "flower-saltmarsh-mallow" },
  { seed: "seed-sea-morning-glory", flower: "flower-sea-morning-glory" },
] as const;
type FlowerPlant = { seed: string; flower: string; plantedAt: number };
const STORAGE_KEY = "shoreline-coconut-grove-harvests";
const BASE_COOLDOWN: Record<NodeId, number> = {
  orange: 30 * 60_000,
  palms: 30 * 60_000,
  berries: 20 * 60_000,
  herbs: 25 * 60_000,
  coastal: 25 * 60_000,
  fruit: 30 * 60_000,
  roots: 35 * 60_000,
  seasonal: 24 * 60 * 60_000,
  vegetables: 30 * 60_000,
};

const NODES: { id: NodeId; icon: string; title: string; instruction: string }[] = [
  { id: "palms", icon: "🥥", title: "Coconut Palms", instruction: "Shake a palm, then gather what falls into the sand." },
  { id: "berries", icon: "🫐", title: "Berry Bramble", instruction: "Pick a bundle of coastal berries, strawberries, blueberries, or raspberries." },
  { id: "herbs", icon: "🌿", title: "Botanical Herb Thicket", instruction: "Snip fragrant lemongrass, beach mint, or rosemary beside the mossy log." },
  { id: "coastal", icon: "🫛", title: "Coastal Edibles Patch", instruction: "Gather sea peas with tender sea parsley or flowering sea lavender." },
  { id: "fruit", icon: "🍍", title: "Tropical Fruit Garden", instruction: "Harvest pineapple, mangoes, bananas, grapes from the vine, or lemons from the tree." },
  { id: "roots", icon: "🫚", title: "Sandy Root Patch", instruction: "Pull a fresh root from the soft, dark island soil." },
  { id: "vegetables", icon: "🥕", title: "Vegetable Garden", instruction: "Harvest carrots, potatoes, broccoli, cucumbers, and tomatoes from the year-round vegetable beds." },
  { id: "seasonal", icon: "🎃", title: "Seasonal Garden", instruction: "Harvest the crop growing in the stone-ringed garden." },
];

function choose<T>(weighted: { value: T; weight: number }[]): T {
  const total = weighted.reduce((sum, item) => sum + item.weight, 0);
  let roll = Math.random() * total;
  for (const item of weighted) {
    if (roll < item.weight) return item.value;
    roll -= item.weight;
  }
  return weighted[0].value;
}

export default function CoconutGrove() {
  const { state, collectItem, craft, play, setMusicOverride, setScreen, advanceHoneybell, visitGroveBees, placeRobinNest, repairRobinNest, tendGardenGazingGlobe } = useGame();
  const [harvestedAt, setHarvestedAt] = useState<HarvestTimes>({});
  const [message, setMessage] = useState("The grove is ready to explore.");
  const [now, setNow] = useState(() => Date.now());
  const [nurseryOpen, setNurseryOpen] = useState(false);
  const [woodlandOpen, setWoodlandOpen] = useState(false);
  const [snowyCoveOpen, setSnowyCoveOpen] = useState(false);
  const [flowerBedOpen, setFlowerBedOpen] = useState(false);
  const [mysteryHerbOpen, setMysteryHerbOpen] = useState(false);
  const [mysteryHerb, setMysteryHerb] = useState<MysteryHerb | null>(null);
  const [flowerPlant, setFlowerPlant] = useState<FlowerPlant | null>(null);
  const [beePanelOpen, setBeePanelOpen] = useState(false);
  const [woodlandFind, setWoodlandFind] = useState<string | null>(null);
  const woodlandRef = useRef<HTMLButtonElement>(null);
  const winterCoveRef = useRef<HTMLButtonElement>(null);
  const mysteryHerbRef = useRef<HTMLButtonElement>(null);
  const flowerBedRef = useRef<HTMLButtonElement>(null);
  const plantingHeadingRef = useRef<HTMLHeadingElement>(null);
  const nurseryButtonRef = useRef<HTMLButtonElement>(null);
  const beeHotspotRef = useRef<HTMLButtonElement>(null);
  const nurseryHotspotRef = useRef<HTMLButtonElement>(null);
  const postStorm = state.currentForecast?.id === "storm" || state.stormCleanupAvailable;
  const month = new Date().getMonth();
  const season = month >= 2 && month <= 4 ? "spring" : month >= 5 && month <= 7 ? "summer" : month >= 8 && month <= 10 ? "autumn" : "winter";
  const seasonalGardenImage = {
    spring: "/images/coconut-grove-spring.png",
    summer: "/images/coconut-grove-summer.png",
    autumn: "/images/coconut-grove-autumn.png",
    winter: "/images/coconut-grove-winter.png",
  }[season];
  const beeClueFound = state.foundBottleMessages.includes("sea-rose-bees") || state.honeybellStage > 0;
  const beesUnlocked = state.honeybellStage >= 3;
  const beeVisitRemaining = Math.max(0, state.beeLastVisitAt + BEE_VISIT_COOLDOWN_MS - now);
  const beeVisitMinutes = Math.ceil(beeVisitRemaining / 60_000);
  const hiveDay = useShorelineDay();
  const gazingGlobe = state.gardenGazingGlobe;
  const hasGazingGlobe = (state.inventory[GARDEN_GAZING_GLOBE] || 0) > 0;
  const globeChecked = checkedThisShorelineDay(gazingGlobe.checkedDay, hiveDay);
  const globeLabel = gazingGlobe.placed ?
    `Check the Garden Gazing Globe. ${globeChecked ? "Today's find has been collected." : "A daily garden find is ready."}` :
    "Place the Garden Gazing Globe beside the greenhouse";
  const dailyWaxReady = !!hiveDay && !checkedThisShorelineDay(state.beeWaxClaimDate, hiveDay);

  useEffect(() => {
    setMusicOverride("grove");
    play("groveTrail", 0.65);
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setHarvestedAt(JSON.parse(saved));
      const flowerSaved = localStorage.getItem(FLOWER_BED_KEY);
      if (flowerSaved) setFlowerPlant(JSON.parse(flowerSaved));
      const herbSaved = localStorage.getItem(MYSTERY_HERB_KEY);
      if (herbSaved) { const planted = JSON.parse(herbSaved) as MysteryHerb; if (MYSTERY_HERBS.includes(planted.result) && Number.isFinite(planted.plantedAt)) setMysteryHerb(planted); }
    } catch {}
    const timer = window.setInterval(() => setNow(Date.now()), 15_000);
    return () => {
      window.clearInterval(timer);
      setMusicOverride(null);
    };
    // Enter/exit lifecycle only. Re-running this when context callbacks change
    // would restart the trail sound after every harvested item.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (mysteryHerbOpen || flowerBedOpen) plantingHeadingRef.current?.focus();
  }, [mysteryHerbOpen, flowerBedOpen]);

  const cooldowns = useMemo(() => {
    const factor = postStorm ? 0.5 : 1;
    return Object.fromEntries(Object.entries(BASE_COOLDOWN).map(([id, ms]) => [id, ms * factor])) as Record<NodeId, number>;
  }, [postStorm]);

  const remaining = (id: NodeId) => Math.max(0, (harvestedAt[id] || 0) + cooldowns[id] - now);
  const waitLabel = (id: NodeId) => {
    const ms = remaining(id);
    if (!ms) return "Ready to harvest";
    const minutes = Math.ceil(ms / 60_000);
    return `Regrowing — about ${minutes} minute${minutes === 1 ? "" : "s"} remaining`;
  };

  const add = (itemId: string, count: number) => {
    for (let i = 0; i < count; i += 1) collectItem(itemId, { silent: true });
  };

  const harvest = (id: NodeId) => {
    if (remaining(id)) return;
    const rewards: { itemId: string; count: number }[] = [];

    if (id === "palms") {
      play("groveLeafRustle");
      const itemId = postStorm && Math.random() < 0.25
        ? "sweet-green-coconut"
        : choose([{ value: "coconut", weight: 85 }, { value: "dry-palm-frond", weight: 15 }]);
      rewards.push({ itemId, count: itemId === "coconut" ? 1 + Math.floor(Math.random() * 2) : 1 });
      window.setTimeout(() => play("grovePalmFall"), 180);
      window.setTimeout(() => play("groveCoconutImpact"), 420);
    } else if (id === "berries") {
      const companionBerry = postStorm && Math.random() < 0.3
        ? "wild-dewdrop-currant"
        : choose([
            { value: "coastal-brambleberry", weight: 25 },
            { value: "wild-beach-plum", weight: 15 },
            { value: "strawberry", weight: 20 },
            { value: "blueberry", weight: 20 },
            { value: "raspberry", weight: 20 },
          ]);
      rewards.push({ itemId: "sea-berry", count: 1 });
      rewards.push({ itemId: companionBerry, count: companionBerry === "wild-beach-plum" ? 1 : 3 });
      play("groveBerryPick");
      window.setTimeout(() => play("groveBasketFill"), 380);
    } else if (id === "herbs") {
      const itemId = postStorm && Math.random() < 0.45
        ? "rain-lily-blossom"
        : choose([
            { value: "wild-lemongrass", weight: 35 },
            { value: "coastal-beach-mint", weight: 35 },
            { value: "rosemary", weight: 30 },
          ]);
      rewards.push({ itemId, count: itemId === "rain-lily-blossom" ? 1 : 2 });
      play("groveHerbSnip");
    } else if (id === "coastal") {
      const companionPlant = choose([
        { value: "sea-parsley", weight: 60 },
        { value: "sea-lavender", weight: 40 },
      ]);
      rewards.push({ itemId: "sea-peas", count: 2 });
      rewards.push({ itemId: companionPlant, count: companionPlant === "sea-lavender" ? 1 : 2 });
      play("groveHerbSnip");
      window.setTimeout(() => play("groveBasketFill"), 380);
    } else if (id === "orange") {
      rewards.push({ itemId: "orange", count: 2 + Math.floor(Math.random() * 3) });
      try { void new Audio("/audio/Orange-harvest.mp3").play().catch(() => {}); } catch {}
    } else if (id === "fruit") {
      const itemId = choose([
        { value: "pineapple", weight: 20 },
        { value: "mango", weight: 20 },
        { value: "banana", weight: 20 },
        { value: "grapes", weight: 20 },
        { value: "lemon", weight: 20 },
      ]);
      rewards.push({ itemId, count: itemId === "grapes" || itemId === "banana" ? 2 : 1 });
      play(itemId === "grapes" ? "groveBerryPick" : "groveItemPickup");
      window.setTimeout(() => play("groveBasketFill"), 380);
    } else if (id === "roots") {
      const itemId = postStorm && Math.random() < 0.35
        ? "storm-fiddlehead"
        : choose([{ value: "dune-ginger", weight: 55 }, { value: "sweet-island-cane", weight: 45 }]);
      rewards.push({ itemId, count: itemId === "sweet-island-cane" ? 2 + Math.floor(Math.random() * 2) : 1 + Math.floor(Math.random() * 2) });
      play("groveRootPull");
    } else if (id === "vegetables") {
      const itemId = choose([{ value: "carrot", weight: 25 }, { value: "potato", weight: 20 }, { value: "broccoli", weight: 20 }, { value: "cucumber", weight: 18 }, { value: "tomato", weight: 17 }]);
      rewards.push({ itemId, count: 2 });
      play("groveRootPull");
    } else if (season === "autumn") {
      rewards.push({ itemId: Math.random() < 0.75 ? "golden-island-pumpkin" : "miniature-sugar-squash", count: 1 });
      play("groveHerbSnip");
    } else if (season === "winter") {
      rewards.push({ itemId: choose([{ value: "winter-spice-bark", weight: 30 }, { value: "winterberry-holly", weight: 25 }, { value: "christmas-rose", weight: 25 }, { value: "snowdrop-flowers", weight: 20 }]), count: 1 });
      play("groveLeafRustle");
    } else if (season === "spring") {
      rewards.push({ itemId: choose([{ value: "strawberry", weight: 30 }, { value: "spring-pea-shoots", weight: 30 }, { value: "spring-edible-blossoms", weight: 25 }, { value: "snowdrop-flowers", weight: 15 }]), count: 1 });
      play("groveHerbSnip");
    } else {
      rewards.push({ itemId: choose([{ value: "watermelon", weight: 35 }, { value: "passion-fruit", weight: 35 }, { value: "summer-hibiscus", weight: 30 }]), count: 1 });
      play("groveBerryPick");
    }

    // Birds occasionally leave a feather near the palms and garden paths.
    if (Math.random() < 0.18) rewards.push({ itemId: "bird-feather", count: 1 });
    rewards.forEach(({ itemId, count }) => add(itemId, count));
    if (Math.random() < 0.22 && !woodlandFind) {
      const roll = Math.random();
      const options = [
        ["sand-green-leaf", 0.34], ["pinecone", 0.19], ["beeswax-jar", 0.13],
        ["coastal-honey-jar", 0.10], ["cotton-balls", 0.07], ["bird-feather", 0.05], ["amber-sap", 0.02],
        ...COLORED_PUMPKINS.map(id => [id, 0.02] as const),
      ] as const;
      let cumulative = 0;
      for (const [itemId, chance] of options) {
        cumulative += chance;
        if (roll < cumulative) { setWoodlandFind(itemId); break; }
      }
    }
    const names = rewards.map(({ itemId, count }) => `${count} ${ITEMS[itemId].name}`).join(" and ");
    setMessage(`Collected ${names}. It is now in your bucket and inventory.`);
    const next = { ...harvestedAt, [id]: Date.now() };
    setHarvestedAt(next);
    setNow(Date.now());
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch {}
  };

  const plantFlower = (seed: string, flower: string) => {
    if (flowerPlant || !state.inventory[seed]) return;
    if (!craft(`grove-flower-planting:${seed}`, [{ itemId: seed, count: 1 }])) return;
    const planted = { seed, flower, plantedAt: Date.now() };
    setFlowerPlant(planted);
    try { localStorage.setItem(FLOWER_BED_KEY, JSON.stringify(planted)); } catch {}
    setMessage(`Planted ${ITEMS[seed]?.name || "flower seeds"} in the flowerbed.`);
    play("groveHerbSnip");
  };

  const harvestFlower = () => {
    if (!flowerPlant || Date.now() - flowerPlant.plantedAt < flowerGrowMs(!!state.inventory["shelldon-turtle-watering-can"])) return;
    collectItem(flowerPlant.flower, { silent: true });
    play("groveHerbSnip");
    setMessage(`Harvested ${ITEMS[flowerPlant.flower]?.name || "a flower"}! It is now in your inventory.`);
    setFlowerPlant(null);
    try { localStorage.removeItem(FLOWER_BED_KEY); } catch {}
  };

  const plantMysteryHerb = () => {
    if (mysteryHerb || !state.inventory["imported-island-herb-seeds"]) return;
    if (!craft("grove-mystery-herb-plant", [{ itemId: "imported-island-herb-seeds", count: 1 }])) return;
    const planted: MysteryHerb = { result: MYSTERY_HERBS[Math.floor(Math.random() * MYSTERY_HERBS.length)], plantedAt: Date.now(), rareSeedBonus: Math.random() < 0.10 };
    setMysteryHerb(planted);
    try { localStorage.setItem(MYSTERY_HERB_KEY, JSON.stringify(planted)); } catch {}
    setMessage("Mystery island seeds planted. The plant will be revealed at harvest.");
    play("groveHerbSnip");
  };

  const harvestMysteryHerb = () => {
    if (!mysteryHerb || Date.now() - mysteryHerb.plantedAt < MYSTERY_HERB_GROW_MS) return;
    collectItem(mysteryHerb.result, { silent: true });
    if (mysteryHerb.result === "island-vanilla-orchid") collectItem("vanilla", { silent: true });
    if (mysteryHerb.rareSeedBonus) collectItem("deep-sea-seed", { silent: true });
    setMessage("Mystery revealed! You grew " + ITEMS[mysteryHerb.result].name + "! Added to inventory." + (mysteryHerb.rareSeedBonus ? " Bonus discovery: Deep-Sea Seed!" : ""));
    play("groveHerbSnip");
    setMysteryHerb(null);
    try { localStorage.removeItem(MYSTERY_HERB_KEY); } catch {}
  };

  const investigateWoodlandFind = () => {
    if (!woodlandFind) return;
    const item = ITEMS[woodlandFind];
    collectItem(woodlandFind, { silent: true });
    play("groveLeafRustle");
    setWoodlandFind(null);
    setMessage(woodlandFind === "amber-sap"
      ? "Something golden glimmers beneath the fallen leaves. You discovered Hardened Amber Sap! Added to your inventory."
      : `You discovered ${item.name} beneath the leaves. Added one to your inventory.`);
  };

  const pumpkinFound = COLORED_PUMPKINS.filter(id => state.notebookDiscovered[id] || (state.inventory[id] || 0) > 0);
  const pumpkinCollectionComplete = pumpkinFound.length === COLORED_PUMPKINS.length;
  const leave = () => {
    play("groveSignTap");
    setScreen("beach");
  };

  const closeNursery = () => {
    setNurseryOpen(false);
    window.setTimeout(() => nurseryHotspotRef.current?.focus(), 0);
  };

  const tendHoneybell = () => {
    const result = advanceHoneybell();
    if (!result.ok) return;
    setMessage(result.stage === 1
      ? "You found the Golden Honeybell Seed hidden beyond the sea lavender."
      : result.stage === 2
        ? "The Golden Honeybell is planted beside the sea roses. One careful watering will help it bloom."
        : "The Golden Honeybell opens in the sunlight. The coastal bees circle down and return to their hive!");
  };

  const visitBees = () => {
    const result = visitGroveBees();
    if (!result.ok) {
      setMessage(result.minutesLeft
        ? `The bees are foraging. Visit again in about ${result.minutesLeft} minute${result.minutesLeft === 1 ? "" : "s"}.`
        : "The bees will arrive after the Golden Honeybell blooms.");
      return;
    }
    if (result.wax && result.honey) setMessage("The bees shared a jar of coastal wax and a surprise jar of honey.");
    else if (result.wax) setMessage("The bees shared today's jar of coastal wax. Their honeycomb is still filling.");
    else if (result.honey) setMessage("A golden jar of coastal honey was ready inside the hive!");
    else setMessage("The bees are still filling their honeycomb. Visit again later.");
  };

  const restoreHotspotFocus = (ref: { current: HTMLButtonElement | null }) => {
    window.requestAnimationFrame(() => ref.current?.focus({ preventScroll: true }));
  };

  if (woodlandOpen) return <WoodlandTrail onBack={() => { setWoodlandOpen(false); restoreHotspotFocus(woodlandRef); }} />;
  if (snowyCoveOpen) return <SnowyWinterCove onBack={() => { setSnowyCoveOpen(false); restoreHotspotFocus(winterCoveRef); }} />;

  return (
    <div className="h-full overflow-y-auto bg-[#edf5df] pb-24">
      <section aria-label="Interactive Coconut Grove" className="relative min-h-[540px] w-full overflow-hidden bg-emerald-900 sm:min-h-[540px]">
        <Image src={SCENES.coconutGrove} alt="Tropical Coconut Grove with palms, fruit trees and garden beds" fill priority unoptimized sizes="100vw" className="object-cover object-[43%_35%] sm:object-center" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-emerald-950/30" />
        <h1 className="pointer-events-none absolute left-4 top-4 font-serif text-3xl font-bold text-white drop-shadow-lg">Coconut Grove</h1>
        <button ref={woodlandRef} type="button" onClick={() => setWoodlandOpen(true)} aria-label="Follow the Woodland Trail to Robin’s Bird Sanctuary" title="Woodland Trail" className={grovePathButton + " left-[4%] top-[22%]"}>
          <Image src="/images/Woodland-trail.PNG" alt="" fill unoptimized sizes="80px" className="object-cover object-[50%_60%]" />
        </button>
        <button ref={winterCoveRef} type="button" onClick={() => setSnowyCoveOpen(true)} aria-label="Enter Snowy's Winter Cove" title="Snowy's Winter Cove" className={grovePathButton + " left-[28%] top-[23%]"}>
          <Image src="/images/Winter-cove-day.PNG" alt="" fill unoptimized sizes="80px" className="object-cover object-[50%_60%]" />
        </button>
        {/* Seasonal plants are decorative; the existing garden hotspot handles all interaction. */}
        <div className="pointer-events-none absolute left-[62%] top-[49%] z-[5] h-[40%] w-[38%]" aria-hidden="true">
          <Image src={seasonalGardenImage} alt="" fill unoptimized sizes="(max-width: 640px) 42vw, 25vw" className="object-contain object-bottom" />
        </div>
        {/* Vegetable beds are decorative; the existing accessible hotspot handles harvesting. */}
        <div className="pointer-events-none absolute left-[18%] top-[34%] z-[5] h-[34%] w-[43%]" aria-hidden="true">
          <Image src="/images/Coconut-grove-vegetable-garden.PNG" alt="" fill unoptimized sizes="(max-width: 640px) 30vw, 20vw" className="object-contain object-bottom" />
        </div>
        {NODES.map((node) => {
          // Hotspots align with the artwork: palms upper left, berries left,
          // herb flowers center, coastal edibles lower left, fruit right,
          // roots in the foreground, seasonal patch lower right.
          const spots: Record<Exclude<NodeId, "orange">, { left: string; top: string; width: string; height: string }> = {
            palms: { left: "1%", top: "1%", width: "26%", height: "25%" },
            berries: { left: "1%", top: "32%", width: "26%", height: "24%" },
            herbs: { left: "27%", top: "40%", width: "24%", height: "24%" },
            coastal: { left: "2%", top: "64%", width: "31%", height: "25%" },
            fruit: { left: "54%", top: "34%", width: "25%", height: "27%" },
            roots: { left: "35%", top: "70%", width: "24%", height: "22%" },
            vegetables: { left: "18%", top: "34%", width: "43%", height: "34%" },
            seasonal: { left: "67%", top: "66%", width: "30%", height: "29%" },
          };
          const spot = spots[node.id as Exclude<NodeId, "orange">];
          const waiting = remaining(node.id) > 0;
          return (
            <button key={node.id} type="button" title={node.title}
              style={{ left: spot.left, top: spot.top, width: spot.width, height: spot.height }}
              aria-label={`${node.title}. ${waitLabel(node.id)}. ${waiting ? "Select to check regrowth." : node.instruction}`}
              onClick={() => waiting ? setMessage(`${node.title}: ${waitLabel(node.id)}.`) : harvest(node.id)}
              className="group absolute z-10 cursor-pointer rounded-xl bg-transparent transition-colors hover:bg-white/10 focus-visible:bg-white/15 focus-visible:outline focus-visible:outline-4 focus-visible:outline-yellow-300 active:bg-white/20">
              <span aria-hidden="true" className="pointer-events-none absolute bottom-1 left-1 rounded-full bg-emerald-950/75 px-2 py-1 text-xs font-semibold text-white opacity-0 shadow-md transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">{node.title}</span>
            </button>
          );
        })}
        <button type="button" ref={beeHotspotRef} onClick={() => setBeePanelOpen(true)} aria-label="Explore Golden Honeybell and Coastal Hive" className="absolute right-[1%] top-[8%] z-10 h-[21%] w-[17%] rounded-xl bg-transparent text-transparent hover:bg-white/10 focus-visible:bg-white/15 focus-visible:outline focus-visible:outline-4 focus-visible:outline-yellow-300"><span aria-hidden="true" className="sr-only">Beehive</span></button>
        <button type="button" ref={nurseryHotspotRef} onClick={() => state.groveNurseryAvailable ? setNurseryOpen(true) : setMessage("The Hidden Grove Nursery is resting. A new coastal storm will uncover more materials.")} aria-label={state.groveNurseryAvailable ? "Open Hidden Grove Nursery" : "Explore Hidden Grove Nursery; unavailable until the next storm"} className="absolute left-[53%] top-[7%] z-10 h-[28%] w-[27%] rounded-xl bg-transparent text-transparent hover:bg-white/10 focus-visible:bg-white/15 focus-visible:outline focus-visible:outline-4 focus-visible:outline-yellow-300"><span aria-hidden="true" className="sr-only">Nursery</span></button>
        {(gazingGlobe.placed || hasGazingGlobe) && (
          <button type="button" aria-label={globeLabel} title={gazingGlobe.placed ? "Check the Gazing Globe" : "Place the Gazing Globe"}
            onClick={() => setMessage(tendGardenGazingGlobe())}
            className="absolute left-[42%] top-[12%] z-20 aspect-square min-h-11 min-w-11 w-[13%] max-w-16 rounded-xl drop-shadow-lg focus-visible:outline focus-visible:outline-4 focus-visible:outline-yellow-300">
            <Image src={ITEMS[GARDEN_GAZING_GLOBE].icon} alt="" fill unoptimized sizes="64px"
              className={`object-contain ${gazingGlobe.placed ? "" : "opacity-75"}`} />
            {gazingGlobe.placed && !globeChecked && <span aria-hidden="true" className="pointer-events-none absolute right-0 top-0 text-amber-100 drop-shadow">✦</span>}
          </button>
        )}
        <button ref={mysteryHerbRef} type="button" onClick={() => setMysteryHerbOpen(true)} aria-label="Open imported mystery herb planting" title="Imported Mystery Herbs" className={groveImageButton + " left-[27%] top-[66%] overflow-hidden bg-emerald-950 shadow-md ring-2 ring-emerald-100/80"}>
          <Image src="/images/grove-mystery-herbs.webp" alt="" fill unoptimized sizes="80px" className="object-cover" />
        </button>
        <button ref={flowerBedRef} type="button" onClick={() => setFlowerBedOpen(true)} aria-label="Open Sheldon's flowerbed for planting land flower seeds" title="Sheldon's Flowerbed" className={groveImageButton + " bottom-[4%] left-[48%] overflow-hidden bg-rose-950 shadow-md ring-2 ring-rose-100/80"}>
          <Image src="/images/grove-sheldon-flowerbed.webp" alt="" fill unoptimized sizes="80px" className="object-cover" />
        </button>
        <button type="button" onClick={() => remaining("orange") > 0 ? setMessage(`Orange tree: ${waitLabel("orange")}.`) : harvest("orange")} aria-label={remaining("orange") > 0 ? `Orange tree. ${waitLabel("orange")}.` : "Harvest 2 to 4 oranges from the orange tree"} className="absolute right-[1%] top-[31%] z-20 w-[32%] min-h-12 rounded-xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-yellow-300"><Image src="/images/Orange-tree.PNG" alt="" width={240} height={260} unoptimized className="w-full h-auto drop-shadow-lg" /><span className="sr-only">Orange tree</span></button>
        <NewYearKeepsake id="new-year-tide-hourglass" place="grove" className="!absolute bottom-[12%] right-[14%] z-20" />
        {woodlandFind && <button type="button" onClick={investigateWoodlandFind} aria-label="Investigate woodland discovery" className="absolute left-[31%] top-[84%] z-20 min-h-12 min-w-12 rounded-full bg-lime-100/90 text-2xl shadow-lg ring-2 ring-lime-500 focus-visible:outline focus-visible:outline-4 focus-visible:outline-yellow-300">{woodlandFind === "pinecone" ? <Image src="/images/pinecone.png" alt="" width={52} height={52} unoptimized /> : "✨"}</button>}
        <button type="button" onClick={leave} aria-label="Follow the To Shore sign back to the Beach" title="Return to the Beach" className={grovePathButton + " bottom-[4%] left-[4%]"}>
          <Image src="/images/Beach-background-day.PNG" alt="" fill unoptimized sizes="80px" className="object-cover object-[50%_50%]" />
        </button>
      </section>
      <div className="space-y-3 px-4 py-4">
        <section aria-label="Colored pumpkin discovery collection" className="rounded-xl bg-amber-50 p-3 ring-1 ring-amber-300">
          <h2 className="font-bold text-amber-950">Colored Pumpkin Collection</h2>
          <p>{pumpkinFound.length} of {COLORED_PUMPKINS.length} colors discovered. Rare pumpkins can appear near the fallen leaves year-round. Previously collected pumpkins count.</p>
          <ul className="mt-2 space-y-2">{COLORED_PUMPKINS.map(id => {
            const discovered = pumpkinFound.includes(id);
            const pumpkinImages: Record<string, string> = {
              "white-pumpkin": "white_pumpkin.png", "yellow-pumpkin": "yellow_pumpkin.png",
              "green-pumpkin": "green_pumpkin.png", "blue-pumpkin": "blue_pumpkin.png",
              "carnelian-crystal-pumpkin": "orange_pumpkin.png",
            };
            return <li key={id} className="flex items-center gap-2">
              {discovered ? <span aria-hidden="true" className="relative block h-10 w-10 shrink-0"><Image src={`/images/Pumpkins/${pumpkinImages[id]}`} alt="" fill unoptimized sizes="40px" className="object-contain" /></span> : <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-stone-200 text-stone-600">?</span>}
              <span>{ITEMS[id].name}: {discovered ? "Discovered" : "Undiscovered"}</span>
            </li>;
          })}</ul>
          <p className="mt-2 font-semibold">{pumpkinCollectionComplete ? "Golden Island Pumpkin Pie recipe unlocked! Find it in Baking & Desserts." : "Discover all five colors to unlock Golden Island Pumpkin Pie."}</p>
        </section>
        {postStorm && (
          <p className="rounded-xl bg-sky-100 p-3 text-sm font-semibold text-sky-950 ring-1 ring-sky-300">🌦️ Post-storm growth is active: rare plants may appear and every grove patch regrows twice as fast.</p>
        )}
        <p role="status" aria-live="polite" className="rounded-xl bg-white/90 p-3 text-sm font-medium text-emerald-950 shadow-sm ring-1 ring-emerald-200">{message}</p>

        <p className="text-sm text-emerald-950">Select a plant to harvest or check regrowth. The illustrated paths lead to the Woodland Trail, Winter Cove, and the Beach. The seasonal patch and vegetable garden produce crops all year. Recipes and cooking are in the Workshop Kitchen’s Shoreline Cookbook; completed recipes appear in the Explorer’s Notebook.</p>
      </div>
      {mysteryHerbOpen && (
        <section role="dialog" aria-modal="true" aria-labelledby="mystery-herb-title" className="fixed inset-0 z-[110] flex items-center justify-center bg-black/70 p-3">
          <div className="max-h-[85dvh] w-full max-w-lg overflow-y-auto rounded-2xl bg-emerald-50 p-5 text-emerald-950 shadow-2xl">
            <h2 id="mystery-herb-title" ref={plantingHeadingRef} tabIndex={-1} className="font-serif text-2xl font-bold">Imported Mystery Herbs</h2>
            <p className="my-2">Plant Shelby's imported seeds. The mystery plant grows for 45 minutes. Regular herbs can still be harvested.</p>
            {mysteryHerb ? (
              <div className="space-y-3">
                <p role="status">{now - mysteryHerb.plantedAt >= MYSTERY_HERB_GROW_MS ? "Unknown Island Plant — ready to reveal!" : "Unknown Island Plant — about " + Math.ceil((MYSTERY_HERB_GROW_MS - (now - mysteryHerb.plantedAt)) / 60000) + " minutes remaining"}</p>
                <button type="button" disabled={now - mysteryHerb.plantedAt < MYSTERY_HERB_GROW_MS} onClick={harvestMysteryHerb} className="min-h-11 rounded-lg bg-emerald-800 px-4 py-2 font-bold text-white disabled:opacity-50">Reveal and Harvest</button>
              </div>
            ) : (
              <button type="button" disabled={!state.inventory["imported-island-herb-seeds"]} onClick={plantMysteryHerb} className="min-h-11 rounded-lg bg-white p-3 font-bold ring-1 ring-emerald-300 disabled:opacity-50">Plant Mystery Packet — owned: {state.inventory["imported-island-herb-seeds"] || 0}</button>
            )}
            <button type="button" onClick={() => { setMysteryHerbOpen(false); restoreHotspotFocus(mysteryHerbRef); }} className="mt-4 block min-h-11 rounded-lg bg-emerald-900 px-4 py-2 font-bold text-white">Return to Coconut Grove</button>
          </div>
        </section>
      )}
      {flowerBedOpen && (
        <section role="dialog" aria-modal="true" aria-labelledby="grove-flowerbed-heading" className="fixed inset-0 z-[110] flex items-center justify-center bg-black/70 p-3">
          <div className="max-h-[85dvh] w-full max-w-lg overflow-y-auto rounded-2xl bg-rose-50 p-5 shadow-2xl">
            <h2 id="grove-flowerbed-heading" ref={plantingHeadingRef} tabIndex={-1} className="font-serif text-2xl font-bold text-rose-950">Sheldon's Flowerbed</h2>
            <p className="my-2 text-sm text-rose-900">Plant one packet of land flower seeds. Flowers grow in {state.inventory["shelldon-turtle-watering-can"] ? "20" : "30"} minutes, even while you explore elsewhere.</p>
            {flowerPlant ? (
              <div className="space-y-3">
                <p role="status">{ITEMS[flowerPlant.flower]?.name} — {now - flowerPlant.plantedAt >= flowerGrowMs(!!state.inventory["shelldon-turtle-watering-can"]) ? "Ready to harvest" : `Growing, about ${Math.ceil((flowerGrowMs(!!state.inventory["shelldon-turtle-watering-can"]) - (now - flowerPlant.plantedAt)) / 60_000)} minutes remaining`}</p>
                <button type="button" disabled={now - flowerPlant.plantedAt < flowerGrowMs(!!state.inventory["shelldon-turtle-watering-can"])} onClick={harvestFlower} className="min-h-11 rounded-lg bg-emerald-800 px-4 py-2 font-bold text-white disabled:opacity-50">Harvest Flower</button>
              </div>
            ) : (
              <div className="space-y-2">
                {FLOWERS.map(({ seed, flower }) => (
                  <button key={seed} type="button" disabled={!state.inventory[seed]} onClick={() => plantFlower(seed, flower)} className="block min-h-11 w-full rounded-lg bg-white p-3 text-left font-semibold text-rose-950 ring-1 ring-rose-200 disabled:opacity-50">
                    Plant {ITEMS[seed]?.name} — owned: {state.inventory[seed] || 0}
                  </button>
                ))}
              </div>
            )}
            <button type="button" onClick={() => { setFlowerBedOpen(false); restoreHotspotFocus(flowerBedRef); }} className="mt-4 min-h-11 rounded-lg bg-rose-900 px-4 py-2 font-bold text-white">Return to Coconut Grove</button>
          </div>
        </section>
      )}
      {beePanelOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-3" role="presentation">
          <div role="dialog" aria-modal="true" aria-labelledby="honeybell-heading" className="max-h-[85dvh] w-full max-w-xl overflow-y-auto rounded-2xl bg-amber-50 p-3 shadow-2xl">
            <button type="button" onClick={() => { setBeePanelOpen(false); window.setTimeout(() => beeHotspotRef.current?.focus(), 0); }} className="mb-3 min-h-12 rounded-xl bg-amber-900 px-4 py-2 font-bold text-white">← Back to Coconut Grove</button>
        <section aria-labelledby="honeybell-heading" className="overflow-hidden rounded-2xl bg-gradient-to-br from-amber-50 via-yellow-50 to-rose-50 p-5 shadow-md ring-1 ring-amber-300">
          <p className="text-xs font-bold uppercase tracking-wide text-amber-700">Frosted Bottle Secret</p>
          <h2 id="honeybell-heading" className="mt-1 font-serif text-xl font-bold text-amber-950">Golden Honeybell &amp; Coastal Hive</h2>
          {!beeClueFound ? (
            <div className="mt-4 rounded-2xl bg-slate-100 p-5 text-center ring-1 ring-slate-300">
              <span aria-hidden="true" className="text-4xl">🔒</span>
              <p className="mt-2 font-bold text-slate-800">Flower and hive undiscovered</p>
              <p className="mt-1 text-sm text-slate-600">A message inside a sealed frosted bottle may reveal what the coastal bees are waiting for.</p>
            </div>
          ) : !beesUnlocked ? (
            <div className="mt-4 text-center">
              <div role="img" aria-label={state.honeybellStage === 0 ? "Sea lavender hiding a rare seed" : state.honeybellStage === 1 ? "A Golden Honeybell seed ready to plant" : "A planted Golden Honeybell sprout waiting to bloom"} className="mx-auto flex h-36 max-w-sm items-end justify-center rounded-2xl bg-gradient-to-b from-sky-100 to-emerald-200 pb-4 shadow-inner ring-1 ring-emerald-300">
                <span aria-hidden="true" className={`text-7xl ${state.honeybellStage === 2 ? "honeybell-sprout" : ""}`}>
                  {state.honeybellStage === 0 ? "🪻" : state.honeybellStage === 1 ? "🌰" : "🌱"}
                </span>
              </div>
              <p className="mt-3 text-sm text-amber-900">
                {state.honeybellStage === 0
                  ? "The bottle message points beyond the sea lavender. Search gently for the hidden seed."
                  : state.honeybellStage === 1
                    ? "Plant the seed beside the sea roses, where the bottle sender said the bees once gathered."
                    : "The roots have taken hold. Water the sprout and let the Honeybell open."}
              </p>
              <button type="button" onClick={tendHoneybell} className="mt-3 min-h-12 w-full rounded-xl bg-amber-700 px-4 py-3 font-bold text-white shadow active:bg-amber-800">
                {state.honeybellStage === 0 ? "Search Beyond the Sea Lavender" : state.honeybellStage === 1 ? "Plant the Golden Honeybell" : "Water and Grow the Honeybell"}
              </button>
              <p className="mt-2 text-xs font-semibold text-amber-700">Growth: {state.honeybellStage} of 3 steps</p>
            </div>
          ) : (
            <div className="mt-4 text-center">
              <button
                type="button"
                onClick={visitBees}
                disabled={beeVisitRemaining > 0}
                aria-describedby="bee-rewards-description bee-visit-status"
                aria-label={`Visit the blooming Golden Honeybell and coastal bee hive. ${dailyWaxReady ? "Today's wax is ready." : "Today's wax has been collected."}`}
                className="group relative mx-auto block h-56 w-full max-w-sm overflow-hidden rounded-2xl bg-gradient-to-b from-sky-200 via-amber-100 to-emerald-300 shadow-md ring-2 ring-amber-400 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-600 disabled:cursor-not-allowed disabled:opacity-65"
              >
                <span aria-hidden="true" className="absolute bottom-3 left-1/2 -translate-x-1/2 text-8xl honeybell-bloom">🌼</span>
                <span aria-hidden="true" className="honeybell-hive" />
                <span aria-hidden="true" className="honeybell-bee honeybell-bee-one">🐝</span>
                <span aria-hidden="true" className="honeybell-bee honeybell-bee-two">🐝</span>
                <span aria-hidden="true" className="honeybell-bee honeybell-bee-three">🐝</span>
                <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-2 text-sm font-bold text-amber-950 shadow">
                  {beeVisitRemaining > 0 ? `Bees foraging · ${beeVisitMinutes}m` : "Visit the Flower & Hive"}
                </span>
              </button>
              <p id="bee-rewards-description" className="mt-3 text-sm text-amber-900">The daily wax resets at 6 a.m. Collect it on your first available visit. Honey is not guaranteed, but it will appear by the third visit without a honey reward.</p>
              <p id="bee-visit-status" className="mt-2 text-xs font-semibold text-amber-700">{dailyWaxReady ? "Daily wax ready" : "Today’s wax collected"} · Hive visits: {state.beeVisits}</p>
            </div>
          )}
        </section>


          </div>
        </div>
      )}
      {nurseryOpen && <HiddenGroveNursery onClose={closeNursery} />}
    </div>
  );
}
