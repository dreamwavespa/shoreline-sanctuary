"use client";
import MiniHourglass from "./MiniHourglass";
import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { useGame } from "@/lib/store";
import { blockUnlocks } from "@/lib/cadence-block-unlocks";
import { ITEMS } from "@/lib/items";
import { SCENES } from "@/lib/media";
import { isStockingRecipe, stockingPatternsUnlocked } from "@/lib/christmas-stocking";
import { COOKIES_AND_MILK_DISH, cookiesAndMilkUnlocked, KITCHEN_RECIPES, JEWELRY_RECIPES, DECOR_RECIPES, RAFT_RECIPE, SAND_ART_RECIPES, SHIP_INSTRUMENT_RECIPES } from "@/lib/recipes";
import Notebook from "./Notebook";
import WindChimeWorkshop from "./WindChimeWorkshop";
import PicnicPacking from "./PicnicPacking";
import CandyCottageStudio from "./CandyCottageStudio";
import CupcakeMatching from "./CupcakeMatching";
import SeashellBakingChallenge from "./SeashellBakingChallenge";
import JewelryCounter from "./JewelryCounter";
import CustomSandArtStudio from "./CustomSandArtStudio";
import OlliInkStudio from "./OlliInkStudio";
import ShellPaintingStudio from "./ShellPaintingStudio";
import PotteryStudio from "./PotteryStudio";
import GlazedPotteryImage from "./GlazedPotteryImage";
import CoastalSewingStudio from "./CoastalSewingStudio";

const SNOW_BASKET_RECIPES = [
  {id:"snow-basket-small",name:"Small Everlasting Snowball Basket",snowballs:3,wood:2,ribbons:0},
  {id:"snow-basket-medium",name:"Medium Everlasting Snowball Basket",snowballs:5,wood:3,ribbons:1},
  {id:"snow-basket-large",name:"Large Everlasting Snowball Basket",snowballs:8,wood:5,ribbons:2},
] as const;
function EverlastingSnowballBasketCrafts(){
  const {state,craft}=useGame();
  const [notice,setNotice]=useState("");
  const total=["small","medium","large"].reduce((sum,size)=>sum+(state.inventory["winter-everlasting-snowball-"+size]||0),0);
  return <section aria-labelledby="snow-basket-crafts" className="mb-6 space-y-3">
    <h2 id="snow-basket-crafts" className="text-lg font-bold text-teal-950">Everlasting Snowball Baskets</h2>
    <p className="text-sm text-teal-900">Craft baskets for your Hut and Patio all year. Collected Everlasting Snowballs are required but never consumed; driftwood and ribbon are used when crafting.</p>
    {SNOW_BASKET_RECIPES.map(recipe=>{
      const costs=[{itemId:"raw-driftwood-planks",count:recipe.wood},...(recipe.ribbons?[{itemId:"wind-glitter-ribbon",count:recipe.ribbons}]:[])];
      const enough=total>=recipe.snowballs&&costs.every(cost=>(state.inventory[cost.itemId]||0)>=cost.count);
      return <div key={recipe.id} className="rounded-xl border border-amber-300 bg-white/90 p-4">
        <h3 className="font-semibold text-amber-950">{recipe.name}</h3>
        <Image src="/images/Winter/Snowman/Snowball_Basket.png" alt="Woven basket filled with snowballs" width={130} height={130} unoptimized className="mx-auto h-28 w-28 object-contain"/>
        <p className="text-sm text-amber-950">Everlasting Snowballs: {total} of {recipe.snowballs} required (reusable). Weathered Planks: {state.inventory["raw-driftwood-planks"]||0} of {recipe.wood}. {recipe.ribbons? `Glittery Sea Ribbon: ${state.inventory["wind-glitter-ribbon"]||0} of ${recipe.ribbons}.`:""}</p>
        <button type="button" disabled={!enough} onClick={()=>{if(craft(recipe.id,costs))setNotice(recipe.name+" crafted and added to inventory. Your Everlasting Snowballs were kept.");else setNotice("Could not craft basket. Check your materials.");}} className="mt-3 min-h-11 w-full rounded-lg bg-teal-700 p-3 font-semibold text-white disabled:opacity-50">{enough?"Craft basket":"Need more materials"}</button>
      </div>;
    })}
    <p role="status" aria-live="polite" className="text-sm text-teal-950">{notice}</p>
  </section>;
}

const WIND_CHIME_COST = [
  { itemId: "glass-green", count: 2 },
  { itemId: "glass-blue", count: 1 },
  { itemId: "raw-driftwood-arch", count: 1 },
];

const ROWBOAT_COST = [
  { itemId: "raw-driftwood-planks", count: 1 },
  { itemId: "raw-driftwood-arch", count: 3 },
  { itemId: "raw-barnacle-wood", count: 1 },
];

const LANTERN_COST = [
  { itemId: "glass-amber", count: 2 },
  { itemId: "glass-white", count: 1 },
];

const FISH_GROTTO_COST = [
  { itemId: "glass-teal", count: 2 },
  { itemId: "glass-purple", count: 1 },
];

const BOO_TOOL_SET_COST = [
  { itemId: "trash-plastic", count: 3 },
  { itemId: "shiny-soda-tab", count: 2 },
];

function CostRow({ cost }: { cost: { itemId: string; count: number }[] }) {
  const { state } = useGame();
  return (
    <div className="flex gap-3 mb-4 flex-wrap">
      {cost.map((c) => {
        const def = ITEMS[c.itemId];
        const have = state.inventory[c.itemId] || 0;
        const ok = have >= c.count;
        return (
          <div key={c.itemId} className={`flex flex-col items-center rounded-xl p-2 ring-1 ${ok ? "ring-emerald-300 bg-emerald-50" : "ring-red-200 bg-red-50"}`}>
            {def.isEmoji ? (
              <span className="text-2xl" aria-hidden="true">{def.icon}</span>
            ) : (
              <Image src={def.icon} alt="" width={32} height={32} unoptimized className="object-contain" />
            )}
            <span className="text-[10px] mt-1 text-amber-800" aria-hidden="true">{have}/{c.count}</span>
            <span className="sr-only">{def.name}: {have} of {c.count} available.</span>
          </div>
        );
      })}
    </div>
  );
}

function RecipeCard({
  title,
  description,
  cost,
  recipeId,
  locked,
  lockedMessage,
  accent = "amber",
  repeatable = false,
  imageSrc,
  imageAlt,
}: {
  title: string;
  description: string;
  cost: { itemId: string; count: number }[];
  recipeId: string;
  locked?: boolean;
  lockedMessage?: string;
  accent?: string;
  repeatable?: boolean;
  imageSrc?: string;
  imageAlt?: string;
}) {
  const { state, craft, hasEnough } = useGame();
  const [announcement, setAnnouncement] = useState("");
  const canCraft = hasEnough(cost);
  const alreadyCrafted = state.crafted.includes(recipeId);

  const handleCraft = () => {
    if (!craft(recipeId, cost)) return;
    const craftedItem = ITEMS[recipeId];
    const yieldCount = recipeId === "moonlit-artisan-polish" ? 3 : 1;
    const nextCount = craftedItem ? (state.inventory[recipeId] || 0) + yieldCount : yieldCount;
    setAnnouncement(recipeId === "moonlit-artisan-polish" ? `Crafted one jar of Moonlit Artisan Polish containing 3 uses. ${nextCount} total uses now in inventory.` : craftedItem ? `${craftedItem.name} crafted. ${nextCount} now in inventory.` : `${title} crafted.`);
  };

  if (locked) {
    return (
      <div className="rounded-2xl bg-white/70 p-4 shadow-sm ring-1 ring-amber-200 mb-4 text-center">
        <p className="text-sm text-amber-700">{lockedMessage}</p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-white/90 p-5 shadow-md ring-1 ring-amber-200 mb-4">
      <h2 className="text-lg font-bold text-amber-900 mb-1">{title}</h2>
      <p className="text-sm text-amber-700 mb-3">{description}</p>
      {recipeId.startsWith("cadence-") && recipeId.endsWith("-blocks") ? <div className="mb-4 rounded-2xl bg-amber-50 p-3 ring-1 ring-amber-200"><p className="sr-only">Preview of all six Seaside blocks: shell, starfish, wave, pearl, fish, moon.</p><div className="grid grid-cols-3 gap-2">{(recipeId === "cadence-garden-blocks" ? ["Hibiscus","Sunflower","Butterfly","Strawberry","Watering-Can","Bee"] : recipeId === "cadence-night-sky-blocks" ? ["Crescent-Moon","Star","Constellation","Shooting-Star","Full-Moon","Owl"] : recipeId === "cadence-winter-blocks" ? ["Snowflake","Snowman","Snowy-Tree","Hot-Chocolate","Ice-Skates","Pinecones"] : ["shell","starfish","wave","pearl","fish","moon"]).map(block => <Image key={block} src={`/images/Driftwood-blocks/${recipeId === "cadence-garden-blocks" ? "Garden" : recipeId === "cadence-night-sky-blocks" ? "Night-Sky" : recipeId === "cadence-winter-blocks" ? "Winter" : "Seaside"}-${block}.png`} alt={`${block} wooden block`} width={112} height={112} unoptimized className="mx-auto h-24 w-24 max-w-full object-contain" />)}</div></div> : imageSrc && (
        <div className="relative mb-4 h-48 overflow-hidden rounded-2xl bg-amber-50 shadow-inner ring-1 ring-amber-200">
          <Image src={imageSrc} alt={imageAlt || `Finished ${title}`} fill unoptimized sizes="(max-width: 640px) 100vw, 640px" className="object-contain p-2" />
        </div>
      )}
      <CostRow cost={cost} />
      <button
        type="button"
        disabled={!canCraft || (alreadyCrafted && !repeatable)}
        onClick={handleCraft}
        className="w-full py-3 rounded-xl font-semibold text-white transition disabled:bg-amber-200 disabled:text-amber-500 bg-teal-600 active:bg-teal-700 shadow"
      >
        {alreadyCrafted && !repeatable ? "Already Crafted ✓" : canCraft ? (alreadyCrafted ? "Craft Again" : "Craft") : "Need More Materials"}
      </button>
      <div className="sr-only" aria-live="polite" aria-atomic="true">{announcement}</div>
    </div>
  );
}

const CAULDRON_GLAZE_FILTERS: Record<string,string> = {
  "glaze-ruby-red": "sepia(1) saturate(5) hue-rotate(305deg)",
  "glaze-sunflower-yellow": "sepia(1) saturate(3) hue-rotate(350deg)",
  "glaze-sky-blue": "saturate(1.35)",
  "glaze-sea-foam-green": "sepia(.35) saturate(1.5) hue-rotate(35deg)",
  "glaze-baby-pink": "sepia(.65) saturate(1.6) hue-rotate(285deg)",
  "glaze-pearl-white": "saturate(.35) brightness(1.2)",
  "glaze-midnight-black": "grayscale(.8) brightness(.42)",
  "glaze-purple-grape": "sepia(.55) saturate(2) hue-rotate(105deg)",
  "glaze-chocolate-brown": "sepia(.9) saturate(1.4) hue-rotate(335deg) brightness(.7)",
  "glaze-metallic-gold": "sepia(.95) saturate(2) hue-rotate(350deg)",
  "glaze-shimmering-silver": "grayscale(1) brightness(1.2)",
  "orange-glaze": "sepia(1) saturate(3) hue-rotate(335deg)",
};
const cauldronGlazeFilter = (glaze: string) => {
  const parts = glaze.split("+");
  return parts.map(p=>CAULDRON_GLAZE_FILTERS[p]).filter(Boolean).join(" ") || undefined;
};

function GlowingCauldronCraft() {
  const { state, craft, hasEnough, play } = useGame();
  const [selected, setSelected] = useState("");
  const [notice, setNotice] = useState("");
  const [glazeHistory, setGlazeHistory] = useState<{itemId:string;glaze:string;collectedAt:number}[]>([]);
  useEffect(() => { try {
    const saved = JSON.parse(localStorage.getItem("shoreline-pottery-v1") || "{}");
    setGlazeHistory(Array.isArray(saved.finished) ? saved.finished.filter((x: {piece:string}) => x.piece === "cauldron-candle-holder") : []);
  } catch {} }, []);
  const options = Object.entries(state.inventory).filter(([id,count]) => count > 0 && (id === "cauldron-candle-holder" || id.startsWith("cauldron-candle-holder--")));
  const selectedId = options.some(([id])=>id===selected) ? selected : options[0]?.[0];
  const cost = selectedId ? [{itemId:selectedId,count:1},{itemId:"glowing-wax",count:1}] : [];
  const selectedGlaze = [...glazeHistory].reverse().find(x=>x.itemId===selectedId)?.glaze || "clear-pottery-glaze";
  const create = () => {
    if (!selectedId || !hasEnough(cost)) return;
    const match = [...glazeHistory].reverse().find(x=>x.itemId===selectedId);
    const glaze = match?.glaze || "custom glaze";
    const special = ["mermaid-shimmer","sunset-pearl","moonlit-silver","royal-coral","sea-glass-mist","blushing-pearl","aurora-tide","golden-driftwood"].find(name=>glaze.includes(name));
    const variant = special ? "glowing-cauldron-candle--special-"+special : "glowing-cauldron-candle--"+glaze;
    const resultId = ITEMS[variant] ? variant : "glowing-cauldron-candle";
    if (!craft(resultId,cost)) return;
    try {
      const key = "shoreline-glowing-cauldron-glazes";
      const previous = JSON.parse(localStorage.getItem(key)||"[]");
      localStorage.setItem(key,JSON.stringify([...previous,{glaze,createdAt:Date.now()}]));
    } catch {}
    setNotice("Glowing Cauldron Candle created with " + glaze.replaceAll("-"," ") + ". The wax shimmers and gently bubbles.");
  };
  const bubble = () => {
    play("cauldronBubble", 0.6);
    setNotice("The glowing wax bubbles softly inside your magical cauldron.");
  };
  return <section className="mb-4 rounded-2xl bg-white/90 p-5 shadow-md ring-1 ring-amber-200" aria-label="Glowing Cauldron Candle">
    <h2 className="text-lg font-bold text-amber-900">Glowing Cauldron Candle</h2>
    <p className="my-2">Fill a finished glazed ceramic cauldron with one glowing wax. Your selected pottery glaze is recorded with the candle.</p>
    <div className="text-center"><GlazedPotteryImage src="/images/Pottery/Glowing-Cauldron-Candle.png" glaze={selectedGlaze} alt={`Glowing cauldron candle with ${selectedGlaze.replaceAll("-"," ")} finish`} size={176} preserveWax /></div>
    <p className="text-sm">Selected glaze: {selectedGlaze.replaceAll("-"," ")}. Preview colors are approximate; the wax and decorations are tinted along with the pottery.</p>
    <label htmlFor="cauldron-choice" className="block font-semibold">Choose a finished cauldron</label>
    <select id="cauldron-choice" value={selectedId||""} onChange={e=>setSelected(e.target.value)} className="my-2 w-full rounded-lg border p-3">
      {options.length===0 ? <option value="">No finished cauldron in inventory</option> : options.map(([id,count])=><option key={id} value={id}>{id.replaceAll("-"," ")} ({count} available)</option>)}
    </select>
    <p>Glowing wax: {state.inventory["glowing-wax"]||0} available</p>
    <button type="button" disabled={!selectedId||!hasEnough(cost)} onClick={create} className="my-2 w-full rounded-xl bg-teal-700 p-3 font-bold text-white disabled:opacity-50">Create Glowing Cauldron Candle</button>
    <button type="button" disabled={!Object.entries(state.inventory).some(([id,count])=>id.startsWith("glowing-cauldron-candle") && count>0)} onClick={bubble} className="w-full rounded-xl bg-purple-700 p-3 font-bold text-white disabled:opacity-50">Listen to Cauldron Bubble</button>
    <p role="status" aria-live="polite" className="mt-2">{notice}</p>
  </section>;
}

type FoodVisualDef =
  | { kind: "scene"; scene: keyof typeof SCENES; alt: string }
  | { kind: "grove"; position: string; alt: string }
  | { kind: "illustration"; main: string; detail: string; gradient: string; alt: string };

const FOOD_VISUALS: Record<string, FoodVisualDef> = {
  "golden-pumpkin-bisque": { kind: "grove", position: "0% 36%", alt: "Golden pumpkin bisque served in a coconut bowl with lemongrass" },
  "sea-rose-pumpkin-tart": { kind: "grove", position: "33.33% 36%", alt: "Golden pumpkin tart topped with pink sea roses and dark coastal berries" },
  "island-spiced-gingerbread": { kind: "grove", position: "66.66% 36%", alt: "Island spiced gingerbread cookies shaped like a shell, coral branch, and starfish" },
  "coastal-spiced-cocoa": { kind: "grove", position: "100% 36%", alt: "Frothy coastal spiced cocoa in a blue ceramic mug topped with fresh mint" },
  "dry-sugar-berries": { kind: "illustration", main: "🍇", detail: "☀️", gradient: "from-violet-200 via-rose-100 to-amber-100", alt: "A bowl of sun-dried purple sugar berries" },
  "coconut-cream": { kind: "illustration", main: "🥥", detail: "🥄", gradient: "from-cyan-100 via-white to-amber-100", alt: "Rich white coconut cream served in a polished coconut shell with a spoon" },
  "beach-plum-jelly": { kind: "scene", scene: "beachPlumJelly", alt: "A finished jar of glossy purple Beach Plum Jelly" },
  "sea-rose-milk": { kind: "scene", scene: "roseBowl", alt: "A finished bowl of soothing Sea-Rose Milk decorated with pink petals" },
  "seaweed-chips": { kind: "illustration", main: "🥬", detail: "🧂", gradient: "from-emerald-200 via-lime-100 to-amber-100", alt: "A ceramic bowl filled with crisp green seaweed chips and a pinch of sea salt" },
  "campfire-marshmallow": { kind: "illustration", main: "🍡", detail: "🔥", gradient: "from-orange-200 via-rose-100 to-indigo-100", alt: "A golden campfire marshmallow toasted on a skewer above glowing coals" },
  "sea-lettuce-wrap": { kind: "illustration", main: "🌯", detail: "🥬", gradient: "from-teal-200 via-emerald-100 to-amber-100", alt: "A finished sea lettuce garden wrap on a coastal ceramic plate" },
  "sweet-sugar-berry-tea": { kind: "illustration", main: "🫖", detail: "🍇", gradient: "from-rose-200 via-violet-100 to-amber-100", alt: "A rosy pot of sweet sugar berry tea with dried purple berries" },
  "lemon-tea": { kind: "illustration", main: "🍵", detail: "🍋", gradient: "from-yellow-100 via-amber-50 to-emerald-100", alt: "A warm cup of lemon tea with a fresh lemon slice" },
  "mint-tea": { kind: "illustration", main: "🍵", detail: "🌿", gradient: "from-emerald-200 via-teal-100 to-amber-50", alt: "A warm cup of mint tea with fresh coastal mint leaves" },
};

function FoodVisual({ recipeId }: { recipeId: string }) {
  const visual = FOOD_VISUALS[recipeId];
  if (!visual) return null;

  if (visual.kind === "scene") {
    return (
      <div className="relative mt-4 h-44 overflow-hidden rounded-2xl bg-amber-100 shadow-inner ring-1 ring-amber-200" role="img" aria-label={visual.alt}>
        <Image src={SCENES[visual.scene]} alt="" fill unoptimized sizes="(max-width: 640px) 100vw, 640px" className="object-cover" />
      </div>
    );
  }

  if (visual.kind === "grove") {
    return (
      <div
        role="img"
        aria-label={visual.alt}
        className="mt-4 h-44 rounded-2xl bg-[#f5ead0] bg-no-repeat shadow-inner ring-1 ring-amber-200"
        style={{
          backgroundImage: `url(${SCENES.coconutGroveRecipes})`,
          backgroundPosition: visual.position,
          backgroundSize: "400% auto",
        }}
      />
    );
  }

  return (
    <div role="img" aria-label={visual.alt} className={`relative mt-4 flex h-44 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br ${visual.gradient} shadow-inner ring-1 ring-amber-200`}>
      <span aria-hidden="true" className="absolute bottom-5 h-8 w-40 rounded-[50%] bg-white/75 shadow-md ring-1 ring-amber-200" />
      <span aria-hidden="true" className="relative z-10 text-7xl drop-shadow-lg">{visual.main}</span>
      <span aria-hidden="true" className="absolute right-[25%] top-6 rotate-12 text-3xl drop-shadow">{visual.detail}</span>
      <span aria-hidden="true" className="absolute left-5 top-4 text-xl opacity-60">✨</span>
    </div>
  );
}

function RoseMilkBottling() {
  const { state, bottleRoseMilk } = useGame();
  const [phase, setPhase] = useState<"idle" | "filling" | "sealed">("idle");
  const [announcement, setAnnouncement] = useState("");
  const timers = useRef<number[]>([]);
  const looseMilk = state.inventory["food-sea-rose-milk"] || 0;
  const bottledMilk = state.inventory["bottled-rose-milk"] || 0;

  useEffect(() => () => timers.current.forEach((timer) => window.clearTimeout(timer)), []);

  const handleBottle = () => {
    if (phase !== "idle" || !bottleRoseMilk()) {
      setAnnouncement("Cook a serving of Soothing Sea-Rose Milk before filling a bottle.");
      return;
    }
    setPhase("filling");
    setAnnouncement("Pouring one serving of Sea-Rose Milk into the old-fashioned bottle.");
    timers.current.push(window.setTimeout(() => setPhase("sealed"), 1250));
    timers.current.push(window.setTimeout(() => {
      setPhase("idle");
      setAnnouncement("Bottled Rose Milk is sealed and ready to sell to Seaweed for 7 Sand Dollars.");
    }, 2350));
  };

  return (
    <section aria-labelledby="rose-milk-bottling-heading" className="mt-4 rounded-2xl bg-rose-50 p-4 text-center ring-1 ring-rose-200">
      <h3 id="rose-milk-bottling-heading" className="font-serif text-lg font-bold text-rose-950">Bottle It for Seaweed</h3>
      <p id="rose-milk-bottling-help" className="mt-1 text-sm text-rose-800">
        Activate the illustrated milk bottle to package one pantry serving. Seaweed pays 7 Sand Dollars for each sealed bottle.
      </p>
      <button
        type="button"
        onClick={handleBottle}
        disabled={looseMilk < 1 || phase !== "idle"}
        aria-describedby="rose-milk-bottling-help rose-milk-bottling-counts"
        aria-label={`Bottle one serving of Soothing Sea-Rose Milk for Seaweed. ${looseMilk} unbottled serving${looseMilk === 1 ? "" : "s"} available.`}
        className={`rose-milk-bottle-button rose-milk-bottle--${phase} mx-auto mt-3 block w-full max-w-sm overflow-hidden rounded-2xl bg-[#fffdf5] shadow-md ring-2 ring-rose-300 transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-600 disabled:cursor-not-allowed disabled:opacity-55`}
      >
        <span className="relative block aspect-[16/9] overflow-hidden" aria-hidden="true">
          <Image src={SCENES.roseMilkBottle} alt="" fill unoptimized sizes="(max-width: 640px) 100vw, 384px" className="rose-milk-bottle-base object-cover" />
          <span className="rose-milk-bottle-fill absolute inset-0">
            <Image src={SCENES.roseMilkBottle} alt="" fill unoptimized sizes="(max-width: 640px) 100vw, 384px" className="object-cover" />
          </span>
          <span className="rose-milk-bottle-sparkles absolute inset-0 flex items-center justify-center text-4xl">✨</span>
        </span>
        <span className="block bg-rose-700 px-4 py-3 font-bold text-white">
          {phase === "filling" ? "Pouring Rose Milk…" : phase === "sealed" ? "Bottle Sealed!" : looseMilk > 0 ? "Bottle One for Seaweed" : "Cook Rose Milk First"}
        </span>
      </button>
      <p id="rose-milk-bottling-counts" className="mt-3 text-xs font-semibold text-rose-800">
        Pantry servings: {looseMilk} · Sealed bottles ready to sell: {bottledMilk}
      </p>
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">{announcement}</div>
    </section>
  );
}

function RecipeThumbnail({ recipeId }: { recipeId: string }) {
  const visual = FOOD_VISUALS[recipeId];
  const recipe = KITCHEN_RECIPES.find((entry) => entry.id === recipeId);
  const fallback = ITEMS[recipe?.outputItemId || ""]?.icon || "🍽️";
  return (
    <span aria-hidden="true" className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-amber-100 text-3xl ring-1 ring-amber-200">
      {visual?.kind === "scene" ? <Image src={SCENES[visual.scene]} alt="" fill unoptimized sizes="64px" className="object-cover" />
        : visual?.kind === "grove" ? <span className="h-full w-full bg-no-repeat" style={{ backgroundImage: `url(${SCENES.coconutGroveRecipes})`, backgroundPosition: visual.position, backgroundSize: "400% auto" }} />
        : <span>{visual?.kind === "illustration" ? visual.main : fallback}</span>}
    </span>
  );
}

const ICE_CREAM_ART: Record<string, string> = {
  coconut: "Scoop-Coconut.png", strawberry: "Scoop-Strawberry.png",
  pineapple: "Scoop-Pineapple.png", "chocolate-seashell": "Scoop-Chocolate-Seashell.png",
  vanilla: "Scoop-Vanilla.png",
};
const ICE_CREAM_FRUIT_ART: Record<string, string> = {
  strawberry: "Fruit-Strawberry.png", blueberry: "Fruit-Blueberry.png",
  raspberry: "Fruit-Raspberry.png", pineapple: "Fruit-Pineapple.png",
  mango: "Fruit-Mango.png", "wild-beach-plum": "Fruit-Beach-Plum.png",
};
const ICE_CREAM_TOPPING_ART: Record<string, string> = {
  "chocolate-seashells": "Topping-Chocolate-Seashells.png",
  "candy-seashells": "Topping-Candy-Seashells.png",
  "dried-sugar-berries": "Topping-Dried-Sugar-Berries.png",
  marshmallows: "Topping-Marshmallows.png", "coconut-flakes": "Topping-Coconut-Flakes.png",
  "melted-chocolate": "Topping-Chocolate-Drizzle.png",
};

function IceCreamPreview({ first, second, fruit, topping, description }: {
  first: string; second: string; fruit: string; topping: string; description: string;
}) {
  const root = "/images/Icecream/";
  return <figure className="my-3 rounded-2xl border border-sky-200 bg-white p-3">
    <div role="img" aria-label={description} className="relative mx-auto aspect-square w-full max-w-sm overflow-hidden rounded-xl bg-gradient-to-b from-sky-100 via-white to-amber-50">
      <Image src={root + "Bowl.png"} alt="" fill unoptimized sizes="384px" className="pointer-events-none object-contain" style={{ transform: "translateY(20%)" }} />
      {[first, second].map((flavor, index) => <div key={index} className="absolute aspect-square w-[60%]" style={{ left: index === 0 ? "1%" : "39%", top: "23%" }}>
        <Image src={root + ICE_CREAM_ART[flavor]} alt="" fill unoptimized sizes="230px" className="pointer-events-none object-contain" />
      </div>)}
      {fruit !== "none" && ICE_CREAM_FRUIT_ART[fruit] && <div className="absolute left-[10%] top-[13%] aspect-square w-[80%]">
        <Image src={root + ICE_CREAM_FRUIT_ART[fruit]} alt="" fill unoptimized sizes="307px" className="pointer-events-none object-contain" />
      </div>}
      {topping === "melted-chocolate" ? [0, 1].map(index => (
        <div key={index} className="absolute" style={{
          left: index === 0 ? "11%" : "50%", top: "40%", width: "39%", height: "21%",
          transform: index === 0 ? "rotate(-8deg)" : "rotate(8deg)",
          clipPath: "ellipse(50% 50% at 50% 50%)",
        }}>
          <Image src={root + ICE_CREAM_TOPPING_ART[topping]} alt="" fill unoptimized sizes="150px" className="pointer-events-none object-fill" />
        </div>
      )) : <div className="absolute left-[10%] top-[5%] aspect-square w-[80%]">
        <Image src={root + ICE_CREAM_TOPPING_ART[topping]} alt="" fill unoptimized sizes="307px" className="pointer-events-none object-contain" />
      </div>}
      {/* Redraw only the bowl front to tuck the scoops behind its rim. */}
      <Image src={root + "Bowl.png"} alt="" fill unoptimized sizes="384px" className="pointer-events-none object-contain" style={{ transform: "translateY(20%)", clipPath: "inset(54% 0 0 0)" }} />
    </div>
    <figcaption className="mt-2 text-center text-sm" aria-live="polite" aria-atomic="true">{description}</figcaption>
  </figure>;
}

function IceCreamStation() {
  const { state, iceCreamAction } = useGame();
  const [first, setFirst] = useState("coconut");
  const [second, setSecond] = useState("strawberry");
  const [fruit, setFruit] = useState("none");
  const [topping, setTopping] = useState("chocolate-seashells");
  const [finishedDessert, setFinishedDessert] = useState("");
  const flavors = [["coconut", "Coconut"], ["strawberry", "Strawberry"], ["pineapple", "Pineapple"], ["chocolate-seashell", "Chocolate Seashell"], ["vanilla", "Vanilla"]];
  const toppings = [["chocolate-seashells", "Chocolate Seashells"], ["candy-seashells", "Candy Seashells"], ["dried-sugar-berries", "Dried Sugar Berries"], ["marshmallows", "Marshmallows"], ["coconut-flakes", "Coconut Flakes"], ["melted-chocolate", "Melted Chocolate"]];
  const fruits = [["none", "No extra fruit"], ["strawberry", "Strawberry"], ["blueberry", "Blueberry"], ["raspberry", "Raspberry"], ["pineapple", "Pineapple"], ["mango", "Mango"], ["wild-beach-plum", "Beach Plum"]];
  const flavorName = (id: string) => flavors.find(([key]) => key === id)?.[1] || id;
  const description = `${flavorName(first)} and ${flavorName(second)} ice cream${fruit === "none" ? "" : " with " + (fruits.find(([key]) => key === fruit)?.[1] || fruit)}${fruit === "none" ? " with " : " and "}${toppings.find(([key]) => key === topping)?.[1] || topping}.`;
  const makeDessert = () => {
    if (iceCreamAction("assemble", first, second, fruit, topping)) {
      setFinishedDessert("Made " + description + " Your dessert has been added to inventory.");
    }
  };
  const date = new Date().toLocaleDateString("en-CA");
  const flavorCount = (id: string) => [1,2].filter(n => state.notebookDiscovered[`ice-cream-daily:${date}:flavor:${id}:${n}`]).length;
  const toppingCount = [1,2].filter(n => state.notebookDiscovered[`ice-cream-daily:${date}:topping:${n}`]).length;
  if (!state.notebookDiscovered["kitchen-reward:ice-cream-scoop"]) return null;
  return <section aria-labelledby="ice-cream-station-heading" className="my-4 rounded-2xl bg-sky-50 p-4 text-teal-950 ring-1 ring-sky-300">
    <h3 id="ice-cream-station-heading" className="font-serif text-xl font-bold">Seashell Ice Cream Station</h3>
    <Image src="/images/Kitchen-ice-cream-scoop.PNG" alt="Decorative seashell ice cream scoop" width={160} height={150} unoptimized className="my-2 h-28 w-auto object-contain" />
    <p>Collect two portions of each flavor and choose two toppings each day. Unused portions remain in your inventory.</p>
    <h4 className="mt-4 font-bold">Daily flavors: two portions per flavor</h4>
    <div className="mt-2 grid gap-2 sm:grid-cols-2">{flavors.map(([id,name]) => <button key={id} type="button" disabled={flavorCount(id) >= 2 || (id === "vanilla" && !state.notebookDiscovered["recipe:classic-vanilla-ice-cream"])} onClick={() => iceCreamAction("flavor",id)} className="min-h-11 rounded-lg bg-teal-800 p-2 text-white disabled:opacity-50">Collect {name} portion ({flavorCount(id)}/2){id === "vanilla" && !state.notebookDiscovered["recipe:classic-vanilla-ice-cream"] ? " — prepare vanilla recipe to unlock" : ""}</button>)}</div>
    <h4 className="mt-4 font-bold">Daily toppings: {toppingCount} of 2 collected</h4>
    <div className="mt-2 grid gap-2 sm:grid-cols-2">{toppings.map(([id,name]) => <button key={id} type="button" disabled={toppingCount >= 2} onClick={() => iceCreamAction("topping",id)} className="min-h-11 rounded-lg bg-teal-800 p-2 text-white disabled:opacity-50">Collect {name}</button>)}</div>
    <h4 className="mt-4 font-bold">Saved portions</h4>
    <ul>{flavors.map(([id,name]) => <li key={id}>{name}: {state.inventory[`ice-cream-portion-${id}`] || 0}</li>)}{toppings.map(([id,name]) => <li key={id}>{name} topping: {state.inventory[`ice-cream-topping-${id}`] || 0}</li>)}</ul>
    <h4 className="mt-4 font-bold">Assemble a custom dessert</h4>
    <IceCreamPreview first={first} second={second} fruit={fruit} topping={topping} description={description} />
    <p className="text-sm">Your preview changes as you choose flavors, fruit, and a topping. Ingredients are used when you make the dessert.</p>
    <label className="mt-2 block">First flavor<select className="mt-1 block min-h-11 w-full rounded-lg border p-2" value={first} onChange={e => setFirst(e.target.value)}>{flavors.filter(([id]) => id !== "vanilla" || state.notebookDiscovered["recipe:classic-vanilla-ice-cream"]).map(([id,name]) => <option key={id} value={id}>{name}</option>)}</select></label>
    <label className="mt-2 block">Second flavor<select className="mt-1 block min-h-11 w-full rounded-lg border p-2" value={second} onChange={e => setSecond(e.target.value)}>{flavors.map(([id,name]) => <option key={id} value={id}>{name}</option>)}</select></label>
    <label className="mt-2 block">Optional fresh fruit<select className="mt-1 block min-h-11 w-full rounded-lg border p-2" value={fruit} onChange={e => setFruit(e.target.value)}>{fruits.map(([id,name]) => <option key={id} value={id}>{name}</option>)}</select></label>
    <label className="mt-2 block">Topping<select className="mt-1 block min-h-11 w-full rounded-lg border p-2" value={topping} onChange={e => setTopping(e.target.value)}>{toppings.map(([id,name]) => <option key={id} value={id}>{name}</option>)}</select></label>
    <p className="mt-2 text-sm">You can use saved toppings or compatible ingredients already collected elsewhere, such as chocolate seashells, dried sugar berries, or marshmallows.</p>
    <button type="button" onClick={makeDessert} className="mt-3 min-h-12 rounded-xl bg-amber-700 px-4 py-2 font-bold text-white">Make Custom Ice Cream</button>
    <p role="status" className="mt-2 text-sm">{finishedDessert}</p>
  </section>;
}

function dailyBowlIngredient(kind: "fruit" | "vegetable") {
  const day = Math.floor(Date.now() / 86400000);
  const fruits = ["Mango", "Strawberry", "Blueberry", "Pineapple", "Banana", "Coconut", "Watermelon"];
  const vegetables = ["Cucumber", "Tomato", "Carrot", "Broccoli"];
  const pool = kind === "fruit" ? fruits : vegetables;
  return pool[day % pool.length];
}

function KitchenRecipeRewards() {
  const { state, claimKitchenReward } = useGame();
  const [showFinalVideo, setShowFinalVideo] = useState(false);
  const baby = ["cadence-warm-rose-milk", "cadence-sea-pea-puree", "cadence-sun-berry-mash", "cadence-teething-kelp-cookies"];
  const teas = ["sweet-sugar-berry-tea", "lemon-tea", "mint-tea"];
  const smoothies = ["strawberry-banana", "tropical-pineapple", "mixed-berry", "coastal-berry-mint"];
  const groups = [
    { name: "Ice Cream", reward: "Seashell Ice Cream Scoop", keys: ["coconut-ice-cream", "strawberry-ice-cream", "pineapple-ice-cream", "chocolate-seashell-ice-cream"].map(id => `recipe:${id}`) },
    { name: "Vegetable Salads", reward: "Vegetable Salad Bowl", keys: ["garden-vegetable-salad", "spring-herb-salad", "rainbow-vegetable-salad"].map(id => `recipe:${id}`) },
    { name: "Fruit Salads", reward: "Fruit Salad Bowl", keys: ["tropical-fruit-salad", "coastal-berry-salad", "spring-fruit-medley"].map(id => `recipe:${id}`) },
    { name: "Chilled Drinks", reward: "Fresh Water Bottle", keys: ["iced-berry-drink", "frozen-pineapple-drink", "frosted-coconut-drink", "iced-mint-tea"].map(id => `recipe:${id}`) },
    { name: "Coffees", reward: "Four Chilled Drink Recipes", keys: ["chocolate-seashell-mocha", "vanilla-cream-coffee", "toasted-marshmallow-coffee", "black-iced-coffee"].map((id) => `recipe:${id}`) },
    { name: "Hot Chocolates", reward: "Hot Chocolate Mug", keys: ["coastal-spiced-cocoa", "seashell-chocolate-cocoa", "toasted-marshmallow-hot-chocolate"].map(id => `recipe:${id}`) },
    { name: "Soups", reward: "Kitchen Soup Pot", keys: ["garden-vegetable-soup", "seaside-fish-chowder", "harvest-pumpkin-soup"].map((id) => `recipe:${id}`) },
    { name: "Baking", reward: "Kitchen Cooling Rack", keys: ["sea-rose-pumpkin-tart", "island-spiced-gingerbread", "coastal-berry-muffins", "chocolate-cake"].map((id) => `recipe:${id}`) },
    { name: "Pumpkin Recipes", reward: "Pumpkin Spice Jar", keys: ["golden-pumpkin-bisque", "sea-rose-pumpkin-tart", "harvest-pumpkin-soup"].map((id) => `recipe:${id}`) },
    { name: "Teas", reward: "Coffee Pot and Creamer", keys: teas.map((id) => `recipe:${id}`) },
    { name: "Baby Food", reward: "Seashell Baby Bottle", keys: baby.map((id) => `recipe:${id}`) },
    { name: "Smoothies", reward: "Coastal Ice Maker", keys: smoothies.map((id) => `smoothie:${id}`) },
  ];
  return (
    <section aria-labelledby="kitchen-rewards-heading" className="mt-4 rounded-2xl bg-amber-50 p-4 ring-1 ring-amber-300">
      <h3 id="kitchen-rewards-heading" className="font-serif text-xl font-bold text-amber-950">Kitchen Collection Rewards</h3>
      <p className="mt-1 text-sm text-amber-900">Prepare each recipe once to permanently unlock its collection reward. Ingredients are still required each time you cook.</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {groups.map((group) => {
          const completed = group.keys.filter((key) => state.notebookDiscovered[key]).length;
          const unlocked = completed === group.keys.length;
          return <div key={group.name} className="rounded-xl bg-white p-3 ring-1 ring-amber-200">
            <h4 className="font-bold text-teal-950">{group.name}</h4>
            <p className="text-sm text-teal-900">{completed} of {group.keys.length} recipes prepared</p>
            <p className="mt-1 text-sm font-semibold text-amber-950">{unlocked ? "Unlocked: " : "Reward: "}{group.reward}</p>
            {group.name === "Ice Cream" && <Image src="/images/Kitchen-ice-cream-scoop.PNG" alt="Seashell ice cream scoop reward" width={180} height={130} unoptimized className="my-2 h-auto max-w-full object-contain" />}
            {group.name === "Coffees" && <Image src="/Recipe-iced-berry-drink.PNG" alt="Iced berry drink, one of four unlocked recipes" width={180} height={130} unoptimized className="my-2 h-auto max-w-full" />}
            {group.name === "Hot Chocolates" && <Image src="/images/Kitchen-hot-chocolate-mug.PNG" alt="Hot Chocolate Mug reward" width={180} height={130} unoptimized className="my-2 h-auto max-w-full" />}
            {group.name === "Soups" && <Image src="/images/Kitchen-soup-pot.PNG" alt="Kitchen soup pot reward" width={180} height={130} unoptimized className="my-2 h-auto max-w-full" />}
            {group.name === "Baking" && <Image src="/images/Kitchen-cooling-rack.PNG" alt="Kitchen cooling rack reward" width={180} height={130} unoptimized className="my-2 h-auto max-w-full" />}
            {group.name === "Pumpkin Recipes" && <Image src="/images/Kitchen-pumpkin-spice.PNG" alt="Pumpkin spice reward" width={180} height={130} unoptimized className="my-2 h-auto max-w-full" />}
            {group.name === "Teas" && <Image src="/images/Kitchen-coffee-pot-creamer.PNG" alt="Coffee pot and creamer reward" width={180} height={130} unoptimized className="my-2 h-auto max-w-full" />}
            <p className="text-xs text-slate-700">{unlocked ? "Collection complete!" : "Complete the collection to unlock."}</p>
            {group.name === "Coffees" && <p className="text-sm font-semibold text-teal-800">{unlocked ? "All four chilled drink recipes are now available in the cookbook!" : "Chilled drink recipes unlock automatically when all four coffees are prepared."}</p>}
            {unlocked && group.name !== "Coffees" && (() => {
              const kind = group.name === "Ice Cream" ? "ice-cream-scoop" : group.name === "Baby Food" ? "baby" : group.name === "Teas" ? "coffee" : group.name === "Baking" ? "cooling" : group.name === "Soups" ? "soup" : group.name === "Hot Chocolates" ? "mug" : group.name === "Pumpkin Recipes" ? "pumpkin" : group.name === "Vegetable Salads" ? "vegetable-salad" : group.name === "Fruit Salads" ? "fruit-salad" : group.name === "Chilled Drinks" ? "water-bottle" : "ice";
              const claimed = Boolean(state.notebookDiscovered[`kitchen-reward:${kind}`]);
              const today = new Date().toLocaleDateString("en-CA");
              const collectedToday = Boolean(state.notebookDiscovered[`kitchen-daily-ice:${today}`]);
              return <div className="mt-2 space-y-2">
                {!claimed ? <button type="button" onClick={() => claimKitchenReward(kind)} className="min-h-11 rounded-lg bg-teal-900 px-3 py-2 text-sm font-bold text-white">Claim {group.reward}</button> : <p className="text-sm font-semibold text-teal-800">Equipment permanently unlocked</p>}
                {(["vegetable-salad", "fruit-salad", "water-bottle"] as string[]).includes(kind) && claimed && <button type="button" disabled={Boolean(state.notebookDiscovered[`kitchen-daily-${kind === "vegetable-salad" ? "vegetable" : kind === "fruit-salad" ? "fruit" : "water"}:${today}`])} onClick={() => claimKitchenReward(kind === "vegetable-salad" ? "daily-vegetable" : kind === "fruit-salad" ? "daily-fruit" : "daily-water")} className="min-h-11 rounded-lg bg-teal-800 px-3 py-2 text-sm font-bold text-white disabled:opacity-60">Collect Daily {kind === "vegetable-salad" ? dailyBowlIngredient("vegetable") : kind === "fruit-salad" ? dailyBowlIngredient("fruit") : "Fresh Water"}</button>}
                {kind === "pumpkin" && claimed && <button type="button" disabled={Boolean(state.notebookDiscovered[`kitchen-daily-pumpkin:${today}`])} onClick={() => claimKitchenReward("daily-pumpkin")} className="min-h-11 rounded-lg bg-amber-800 px-3 py-2 text-sm font-bold text-white disabled:opacity-60">{state.notebookDiscovered[`kitchen-daily-pumpkin:${today}`] ? "Pumpkin Spice collected today" : "Collect Pumpkin Spice"}</button>}
                {kind === "ice" && claimed && <button type="button" disabled={collectedToday} onClick={() => claimKitchenReward("daily-ice")} className="min-h-11 rounded-lg bg-sky-800 px-3 py-2 text-sm font-bold text-white disabled:opacity-60">{collectedToday ? "Ice collected today" : "Collect 3 Crushed Ice"}</button>}
              </div>;
            })()}
          </div>;
        })}
      </div>
      {(() => {
        const finalKeys = groups.flatMap(group => group.keys);
        const ready = finalKeys.every(key => state.notebookDiscovered[key]);
        const claimed = !!state.notebookDiscovered["kitchen-reward:cookbook-stand"];
        return <div className="mt-4 rounded-xl bg-white p-3 ring-1 ring-teal-300">
          <h4 className="font-bold text-teal-950">Final Kitchen Reward: Seashell Cookbook Stand</h4>
          <Image src="/images/Kitchen-seashell-cookbook-stand.PNG" alt="Open seashell cookbook on a decorative seaside stand" width={230} height={180} unoptimized className="mx-auto my-2 h-auto max-w-full" />
          <p className="text-sm">Complete all kitchen recipe collections to earn the cookbook stand and its celebration video.</p>
          <p className="text-sm font-semibold">{ready ? "All collections complete!" : `${finalKeys.filter(key => state.notebookDiscovered[key]).length} of ${finalKeys.length} collection requirements completed`}</p>
          {ready && !claimed && <button type="button" className="mt-2 min-h-11 rounded-lg bg-teal-900 px-3 py-2 font-bold text-white" onClick={() => { if (claimKitchenReward("cookbook-stand")) setShowFinalVideo(true); }}>Claim Seashell Cookbook Stand</button>}
          {claimed && <button type="button" className="mt-2 min-h-11 rounded-lg bg-teal-900 px-3 py-2 font-bold text-white" onClick={() => setShowFinalVideo(true)}>Replay Cookbook Stand Celebration</button>}
          {showFinalVideo && <div className="mt-3"><video src="/images/Seashell-stand-reward-video.MP4" controls autoPlay playsInline className="w-full rounded-lg" aria-label="Seashell Cookbook Stand reward celebration video" /><button type="button" className="mt-2 min-h-11 rounded-lg border border-teal-800 px-3 py-2" onClick={() => setShowFinalVideo(false)}>Close Video</button></div>}
        </div>;
      })()}
    </section>
  );
}

function KitchenRefrigerator({ onClose }: { onClose: () => void }) {
  const { state } = useGame();
  const [section, setSection] = useState<"prepared" | "fresh" | "supplies">("prepared");
  const preparedIds = new Set(KITCHEN_RECIPES.map((recipe) => recipe.outputItemId));
  const cookingIds = new Set(KITCHEN_RECIPES.flatMap((recipe) => recipe.cost.map((ingredient) => ingredient.itemId)));
  const entries = Object.entries(state.inventory)
    .filter(([id, count]) => count > 0 && id !== "orange-glaze" && ITEMS[id] && (ITEMS[id].category === "food" || cookingIds.has(id)))
    .filter(([id]) => section === "prepared" ? preparedIds.has(id) : section === "fresh" ? !preparedIds.has(id) && /fruit|berry|coconut|pumpkin|lettuce|mint|lemon|herb|fish|flower|milk/i.test(id + " " + ITEMS[id].name) : !preparedIds.has(id) && !/fruit|berry|coconut|pumpkin|lettuce|mint|lemon|herb|fish|flower|milk/i.test(id + " " + ITEMS[id].name))
    .sort(([a], [b]) => ITEMS[a].name.localeCompare(ITEMS[b].name));
  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/75 p-3" role="presentation">
      <div role="dialog" aria-modal="true" aria-labelledby="kitchen-fridge-heading" className="flex max-h-[90dvh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-sky-50 shadow-2xl">
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-sky-200 p-4">
          <h2 id="kitchen-fridge-heading" className="font-serif text-xl font-bold text-teal-950">🧊 Cottage Refrigerator</h2>
          <button type="button" onClick={onClose} className="min-h-11 rounded-xl bg-teal-900 px-4 font-bold text-white focus-visible:outline focus-visible:outline-4 focus-visible:outline-amber-400">Close Refrigerator</button>
        </div>
        <div className="flex flex-wrap gap-2 border-b border-sky-200 p-3" aria-label="Refrigerator categories">
          {([{ id: "prepared", label: "Prepared Foods" }, { id: "fresh", label: "Fresh Ingredients" }, { id: "supplies", label: "Cooking Supplies" }] as const).map((tab) => (
            <button key={tab.id} type="button" aria-pressed={section === tab.id} onClick={() => setSection(tab.id)} className={`min-h-11 rounded-xl px-3 py-2 text-sm font-bold focus-visible:outline focus-visible:outline-4 focus-visible:outline-amber-400 ${section === tab.id ? "bg-teal-900 text-white" : "bg-white text-teal-950 ring-1 ring-teal-200"}`}>{tab.label}</button>
          ))}
        </div>
        <div className="overflow-y-auto p-4">
          <p className="mb-3 text-sm text-teal-900">Showing your current inventory. Items remain available for cooking and other activities.</p>
          {entries.length === 0 ? <p className="rounded-xl bg-white p-4 text-teal-900">Nothing in this section yet. Gather ingredients or prepare recipes to fill your refrigerator.</p> : (
            <ul className="space-y-2">
              {entries.map(([id, count]) => <li key={id} className="flex items-center gap-3 rounded-xl bg-white p-3 text-teal-950 ring-1 ring-sky-200">
                <span aria-hidden="true" className="text-2xl">{ITEMS[id].isEmoji ? ITEMS[id].icon : "🍽️"}</span>
                <span className="flex-1 font-medium">{ITEMS[id].name}</span>
                <span className="font-bold" aria-label={`Quantity ${count}`}>×{count}</span>
              </li>)}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

// Recipe-card artwork uses the filenames already committed to public/.
// Cooking costs and progress remain defined by KITCHEN_RECIPES.
const KITCHEN_RECIPE_CARD_IMAGES: Record<string, string> = {
  "christmas-cookies-and-milk": "/images/Christmas/Recipe-Christmas-cookies-and-milk.PNG",
  "winter-spice-drink": "/images/Christmas/Recipes/Winter-Spice-Drink.webp",
  "fluffy-snowball-cookies": "/images/Christmas/Recipes/Fluffy-Snowball-Cookies.webp",
  "classic-vanilla-ice-cream": "/images/Recipe-classic-vanilla-ice-cream.PNG",
  "orange-float": "/images/Recipe-orange-float.PNG",
  "fresh-orange-juice": "/images/Recipe-fresh-orange-juice.PNG",
  "dried-orange-slices": "/images/Recipe-dried-orange-slices.PNG",
  "luminous-orange-jello": "/images/Recipe-Luminous-orange-jello.PNG",
  "orange-muffins": "/images/Recipe-orange-muffins.PNG",
  "creamy-berry-oatmeal": "/images/Recipe-creamy-berry-oatmeal.PNG",
  "breakfast-bowl": "/images/Recipe-breakfast-bowl.PNG",
  "pinecone-bird-feeder": "/images/pinecone-bird-feeder-recipe.png",
  "sweet-nectar": "/images/sweet-nectar-recipe.png",
  "pumpkin-seeds": "/images/Recipe-pumpkin-seeds.PNG",
  "rainbow-vegetable-soup": "/images/Recipe-rainbow-vegetable-soup.PNG",
  "jelly-donut": "/images/Recipe-jelly-donut.PNG",
  "cinnamon-rolls": "/images/Recipe-cinnamon-rolls.PNG",
  "coconut-cream-fruit-cup": "/images/Recipe-coconut-cream-fruit-cup.PNG",
  "pumpkin-spice-coffee": "/images/Recipe-pumpkin-spice-coffee.PNG",
  "dried-fruit-medley": "/images/Recipe-dried-fruit-medley.PNG",
  "coconut-drops": "/images/Recipe-coconut-drops.PNG",
  "coconut-ice-cream": "/images/Recipe-Coconut-Ice-Cream.png",
  "strawberry-ice-cream": "/images/Recipe-Strawberry-Ice-Cream.png",
  "pineapple-ice-cream": "/images/Recipe-Pineapple-Ice-Cream.png",
  "chocolate-seashell-ice-cream": "/images/Recipe-Chocolate-Seashell-Ice-Cream.png",
  "garden-vegetable-salad": "/images/Recipe-Garden-Vegetable-Salad.png",
  "spring-herb-salad": "/images/Recipe-Spring-Herb-Salad.png",
  "rainbow-vegetable-salad": "/images/Recipe-Rainbow-Vegetable-Salad.png",
  "tropical-fruit-salad": "/images/Recipe-Tropical-Fruit-Salad.png",
  "coastal-berry-salad": "/images/Recipe-Coastal-Berry-Salad.png",
  "spring-fruit-medley": "/images/Recipe-Spring-Fruit-Medley.png",
  "seashell-chocolate-cocoa": "/images/Recipe-hot-chocolate-seashell.PNG",
  "toasted-marshmallow-hot-chocolate": "/images/Recipe-hot-chocolate-toasted-marshmallow.PNG",
  "iced-berry-drink": "/Recipe-iced-berry-drink.PNG",
  "frozen-pineapple-drink": "/Recipe-frozen-pineapple-drink.PNG",
  "frosted-coconut-drink": "/Recipe-frosted-coconut-drink.PNG",
  "iced-mint-tea": "/Recipe-iced-mint-tea.PNG",
  "coastal-berry-muffins": "/Recipe-coastal-berry-muffins.PNG",
  "chocolate-cake": "/Recipes-chocolate-cake.PNG",
  "golden-pumpkin-bisque": "/Recipe-golden-pumpkin-bisque.PNG",
  "sea-rose-pumpkin-tart": "/Recipe-sea-rose-pumpkin-tart.PNG",
  "island-spiced-gingerbread": "/Recipe-island-spice-gingerbread.PNG",
  "coastal-spiced-cocoa": "/Recipe-coastal-cocoa.PNG",
  "dry-sugar-berries": "/Recipe-dried-sugar-berries.PNG",
  "coconut-cream": "/coconut-cream-recipe-card.png",
  "beach-plum-jelly": "/Recipe-beach-plum-jelly.PNG",
  "sea-rose-milk": "/Recipe-sea-rose-milk.PNG",
  "seaweed-chips": "/Recipe-seaweed-chips.PNG",
  "campfire-marshmallow": "/Recipe-campfire-marshmallow.PNG",
  "sea-lettuce-wrap": "/Recipe-sea-lettuce-wrap.PNG",
  "sweet-sugar-berry-tea": "/Recipe-tea-berry.JPG",
  "lemon-tea": "/Recipe-tea-lemon.JPG",
  "mint-tea": "/Recipe-tea-mint.JPG",
  "cadence-warm-rose-milk": "/Recipe-warm-rose-milk.PNG",
  "cadence-sea-pea-puree": "/Recipe-steamed-sea-pea-puree.PNG",
  "cadence-sun-berry-mash": "/Recipe-sun-berry-fruit-mash.PNG",
  "cadence-teething-kelp-cookies": "/Recipe-teething-kelp-cookies.PNG",
};

const COOKBOOK_CATEGORIES = [
  { id: "drinks", label: "Drinks & Coffee", icon: "☕", stations: ["Coffee Pot", "Hot Chocolate Mug", "Chilled Drinks", "Prep Counter & Teapot"] },
  { id: "baking", label: "Baking & Desserts", icon: "🧁", stations: ["Baking Oven", "Ice Cream"] },
  { id: "meals", label: "Meals & Soups", icon: "🍲", stations: ["Soup Pot", "Hearth Stockpot", "Hearth Stove", "Campfire Pit"] },
  { id: "snacks", label: "Snacks & Treats", icon: "🍎", stations: ["Salad Bowls", "Warm Drying Rack", "Cool Pantry", "Heated Stone Slab", "Prep Counter"] },
  { id: "wildlife", label: "Nature & Wildlife", icon: "🐦", stations: ["Nature & Wildlife"] },
] as const;

function ShorelineCookbook() {
  const { play, state } = useGame();
  const chilledUnlocked = ["chocolate-seashell-mocha", "vanilla-cream-coffee", "toasted-marshmallow-coffee", "black-iced-coffee"].every(id => state.notebookDiscovered[`recipe:${id}`]);
  const [selectedRecipeId, setSelectedRecipeId] = useState<string | null>(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const stockingUnlocked = stockingPatternsUnlocked(state.crafted);
  const availableRecipes = KITCHEN_RECIPES.filter(recipe =>
    (recipe.outputItemId !== COOKIES_AND_MILK_DISH || cookiesAndMilkUnlocked(state)) &&
    (!isStockingRecipe(recipe.outputItemId) || stockingUnlocked) &&
    (recipe.station !== "Chilled Drinks" || chilledUnlocked || ["orange-float", "fresh-orange-juice"].includes(recipe.id))
  );
  const selectedRecipe = availableRecipes.find(recipe => recipe.id === selectedRecipeId);
  const categories = COOKBOOK_CATEGORIES.map(category => ({
    ...category,
    recipes: availableRecipes.filter(recipe => (category.stations as readonly string[]).includes(recipe.station)),
  }));
  const uncategorized = availableRecipes.filter(recipe => !COOKBOOK_CATEGORIES.some(category => (category.stations as readonly string[]).includes(recipe.station)));
  const allCategories = [...categories, ...(uncategorized.length ? [{ id: "other", label: "Other Recipes", icon: "📖", recipes: uncategorized }] : [])];
  const selectedCategory = allCategories.find(category => category.id === selectedCategoryId);
  return (
    <section aria-labelledby="shoreline-cookbook-heading" className="mb-5 rounded-2xl bg-amber-50 p-4 shadow-md ring-1 ring-amber-300">
      <h2 id="shoreline-cookbook-heading" className="font-serif text-2xl font-bold text-amber-950">📖 The Shoreline Cookbook</h2>
      <p className="mt-1 text-sm text-amber-900">Choose a section, then open a recipe card to check ingredients and prepare a dish. Recipes can be made again whenever ingredients are available.</p>
      {selectedRecipe ? (
        <div className="mt-4">
          <button type="button" onClick={() => { play("kitchenPageTurn", 0.4); setSelectedRecipeId(null); }} className="mb-3 min-h-12 rounded-xl bg-teal-800 px-4 py-2 font-bold text-white focus-visible:outline focus-visible:outline-4 focus-visible:outline-yellow-400">← Back to {selectedCategory?.label || "Recipes"}</button>
          <CookCard recipe={selectedRecipe} />
        </div>
      ) : selectedCategory ? (
        <div className="mt-4">
          <button type="button" onClick={() => { play("kitchenPageTurn", 0.4); setSelectedCategoryId(null); }} className="mb-3 min-h-12 rounded-xl bg-teal-800 px-4 py-2 font-bold text-white focus-visible:outline focus-visible:outline-4 focus-visible:outline-yellow-400">← Back to Cookbook Sections</button>
          <h3 className="font-serif text-xl font-bold text-amber-950">{selectedCategory.icon} {selectedCategory.label}</h3>
          <p className="text-sm text-amber-900">{selectedCategory.recipes.filter(recipe => state.notebookDiscovered[`recipe:${recipe.id}`]).length} of {selectedCategory.recipes.length} prepared</p>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {selectedCategory.recipes.map(recipe => (
              <button key={recipe.id} type="button" onClick={() => { play("kitchenPageTurn", 0.4); setSelectedRecipeId(recipe.id); }}
                aria-label={`Open recipe card for ${recipe.name}, ${recipe.season}`}
                className="min-h-20 rounded-xl border-2 border-amber-200 bg-white p-3 text-left shadow-sm hover:bg-amber-100 focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal-700">
                <span className="flex items-center gap-3">
                  <RecipeThumbnail recipeId={recipe.id} />
                  <span className="min-w-0">
                    <span className="block font-serif text-base font-bold text-amber-950">{recipe.name}</span>
                    <span className="mt-1 block text-xs text-amber-800">{recipe.season} · {recipe.station}</span>
                  </span>
                </span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {allCategories.filter(category => category.recipes.length > 0).map(category => (
            <button key={category.id} type="button" onClick={() => { play("kitchenPageTurn", 0.4); setSelectedCategoryId(category.id); }}
              className="min-h-20 rounded-xl border-2 border-amber-300 bg-white p-4 text-left shadow-sm hover:bg-amber-100 focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal-700">
              <span className="block font-serif text-lg font-bold text-amber-950">{category.icon} {category.label}</span>
              <span className="mt-1 block text-sm text-amber-800">{category.recipes.filter(recipe => state.notebookDiscovered[`recipe:${recipe.id}`]).length} of {category.recipes.length} prepared</span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

function CookCard({ recipe }: { recipe: (typeof KITCHEN_RECIPES)[number] }) {
  const { state, cook, hasEnough, play, jelloAction } = useGame();
  // Once the Fresh Water Bottle is unlocked, prefer its renewable servings.
  // Before that, and when servings run out, rare Pure Water Vials still work.
  const usesWater = recipe.cost.some(ingredient => ingredient.itemId === "pure-water");
  const useFreshWater = usesWater && !!state.notebookDiscovered["kitchen-reward:water-bottle"] && (state.inventory["fresh-water-serving"] || 0) >= (recipe.cost.find(ingredient => ingredient.itemId === "pure-water")?.count || 0);
  const effectiveCost = recipe.cost.map(ingredient => useFreshWater && ingredient.itemId === "pure-water" ? { ...ingredient, itemId: "fresh-water-serving" } : ingredient);
  const [addParsley, setAddParsley] = useState(false);
  const [clock, setClock] = useState(() => Date.now());
  useEffect(() => { if (recipe.id !== "luminous-orange-jello" || !state.jelloReadyAt) return; const timer = window.setInterval(() => setClock(Date.now()), 1000); return () => window.clearInterval(timer); }, [recipe.id, state.jelloReadyAt]);
  const jelloPending = recipe.id === "luminous-orange-jello" && state.jelloReadyAt > 0;
  const jelloRemaining = Math.max(0, Math.ceil((state.jelloReadyAt - clock) / 1000));
  const parsleyGarnish = recipe.id === "breakfast-bowl" && addParsley && (state.inventory["sea-parsley"] || 0) > 0;
  const finalCost = parsleyGarnish ? [...effectiveCost, { itemId: "sea-parsley", count: 1 }] : effectiveCost;
  const canCook = hasEnough(finalCost);
  const madeCount = state.inventory[recipe.outputItemId] || 0;
  const output = ITEMS[recipe.outputItemId];
  const headingId = `recipe-${recipe.id}`;
  const [coffeeStage, setCoffeeStage] = useState<"pour" | "cream" | "stir" | "ready" | null>(null);
  const coffeeUsesCream = recipe.cost.some(ingredient => /cream|milk/i.test(ingredient.itemId));
  const coffeeTimers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => coffeeTimers.current.forEach(clearTimeout), []);
  const startCoffee = () => {
    if (!hasEnough(effectiveCost) || coffeeStage) return;
    cook(effectiveCost, recipe.outputItemId, recipe.outputCount || 1);
    play("kitchenCoffeeBrewing", 0.75);
    setCoffeeStage("pour");
    coffeeTimers.current.forEach(clearTimeout);
    coffeeTimers.current = [
      ...(coffeeUsesCream ? [setTimeout(() => setCoffeeStage("cream"), 1800)] : []),
      setTimeout(() => setCoffeeStage("stir"), coffeeUsesCream ? 3000 : 1800),
      setTimeout(() => setCoffeeStage("ready"), coffeeUsesCream ? 5000 : 3800),
    ];
  };
  const skipCoffee = () => {
    coffeeTimers.current.forEach(clearTimeout);
    coffeeTimers.current = [];
    setCoffeeStage("ready");
  };


  return (
    <article
      aria-labelledby={headingId}
      className="relative mb-5 overflow-hidden rounded-2xl border-2 border-amber-300 bg-[#fff9e8] p-5 shadow-md"
    >
      <div aria-hidden="true" className="absolute left-0 right-0 top-0 h-2 bg-gradient-to-r from-teal-500 via-rose-300 to-amber-400" />
      <div className="flex items-start gap-3 pt-1">
        <div aria-hidden="true" className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white text-3xl shadow-sm ring-1 ring-amber-200">
          {output?.isEmoji ? output.icon : "🍽️"}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-bold uppercase tracking-widest text-teal-700">Recipe Card</p>
          <h2 id={headingId} className="font-serif text-xl font-bold leading-tight text-amber-950">{recipe.name}</h2>
          <p className="mt-1 text-xs font-semibold text-amber-700">{recipe.station} · {recipe.season}</p>
        </div>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-amber-900">{recipe.description}</p>

      {KITCHEN_RECIPE_CARD_IMAGES[recipe.id] && (
        <div className="relative mt-4 mx-auto w-full max-w-sm overflow-hidden rounded-xl ring-1 ring-amber-200">
          <Image src={KITCHEN_RECIPE_CARD_IMAGES[recipe.id]} alt={recipe.id === "fluffy-snowball-cookies"
            ? "Fluffy white snowball cookies on a blue plate, with one split open to show its marshmallow center. Ingredients are listed below."
            : recipe.id === "winter-spice-drink"
              ? "A creamy winter spice drink in a teal mug with a cinnamon stick. Ingredients are listed below."
              : `Illustrated recipe card for ${recipe.name}; ingredients and quantities are listed accessibly below`} width={1024} height={1536} unoptimized className="h-auto w-full" />
        </div>
      )}
      <FoodVisual recipeId={recipe.id} />

      <h3 className="mt-4 text-xs font-bold uppercase tracking-wide text-amber-800">Ingredients</h3>
      <ul className="mt-2 space-y-2">
        {effectiveCost.map((ingredient) => {
          const def = ITEMS[ingredient.itemId];
          const have = state.inventory[ingredient.itemId] || 0;
          const enough = have >= ingredient.count;
          return (
            <li key={ingredient.itemId} className={`flex items-center gap-3 rounded-xl px-3 py-2 ring-1 ${enough ? "bg-emerald-50 text-emerald-950 ring-emerald-200" : "bg-rose-50 text-rose-950 ring-rose-200"}`}>
              <span aria-hidden="true" className="text-xl">{def.isEmoji ? def.icon : "•"}</span>
              <span className="flex-1 text-sm font-medium">{def.name}</span>
              <span className="text-xs font-bold" aria-label={`${have} available, ${ingredient.count} needed`}>{have}/{ingredient.count}</span>
            </li>
          );
        })}
      </ul>
      {usesWater && <p className="mt-2 text-sm text-teal-900">{useFreshWater ? "Using renewable Fresh Water Serving; your Pure Water Vials are saved." : state.notebookDiscovered["kitchen-reward:water-bottle"] ? "No Fresh Water Servings available. This recipe can still use a Pure Water Vial, or collect fresh water from the kitchen bottle." : "Before unlocking the Fresh Water Bottle, this recipe uses a Pure Water Vial."}</p>}

      {recipe.id === "luminous-orange-jello" && jelloPending && jelloRemaining > 0 && <MiniHourglass readyAt={state.jelloReadyAt} label="Jello chilling" />}
       {recipe.id === "luminous-orange-jello" && <p role="status" className="mt-3 font-semibold text-teal-950">{jelloPending ? jelloRemaining > 0 ? `Jello chilling in refrigerator: ${Math.floor(jelloRemaining / 60)} minutes ${jelloRemaining % 60} seconds remaining.` : "Jello has set! Collect it from the refrigerator." : "Prepare the jello, then chill it in the refrigerator for 15 minutes. The timer continues when you leave the kitchen."}</p>}
      {recipe.id === "breakfast-bowl" && <label className="mt-3 flex items-center gap-2 text-sm text-teal-950"><input type="checkbox" checked={addParsley} onChange={e => setAddParsley(e.target.checked)} disabled={(state.inventory["sea-parsley"] || 0) < 1} /> Add optional Sea Parsley garnish ({state.inventory["sea-parsley"] || 0} available)</label>}
      <button
        type="button"
        disabled={(!canCook && !jelloPending) || (jelloPending && jelloRemaining > 0) || coffeeStage !== null}
        onClick={() => { if (recipe.id === "luminous-orange-jello") { jelloAction(jelloPending ? "collect" : "start"); return; } if (recipe.station === "Coffee Pot") { startCoffee(); return; } if (!hasEnough(finalCost)) return; cook(finalCost, recipe.outputItemId, recipe.outputCount || 1); }}
        className="mt-4 min-h-12 w-full rounded-xl bg-orange-600 py-3 font-bold text-white shadow transition disabled:bg-orange-200 disabled:text-orange-600 active:bg-orange-700"
      >
        {jelloPending ? jelloRemaining > 0 ? "Jello Cooling…" : "Collect Luminous Orange Jello" : canCook ? `🍳 ${recipe.id === "luminous-orange-jello" ? "Prepare & Chill" : "Cook"} ${recipe.name}` : "Need More Ingredients"}
      </button>
      {recipe.station === "Coffee Pot" && coffeeStage && (
        <div className="mt-4 rounded-2xl border border-amber-300 bg-amber-100 p-4 text-center">
          <style>{`
            @keyframes shorelinePour { 0%,100% {transform:rotate(0)} 30%,80% {transform:rotate(-30deg)} }
            @keyframes shorelineFill { from {height:0} to {height:65%} }
            @keyframes shorelineStir { to {transform:rotate(360deg)} }
            @keyframes shorelineSteam { 0% {opacity:0;transform:translateY(9px)} 50% {opacity:1} 100% {opacity:0;transform:translateY(-12px)} }
            @media (prefers-reduced-motion:reduce) { .shoreline-coffee-motion {animation:none!important} }
          `}</style>
          <p role="status" aria-live="polite" className="mb-3 font-semibold text-amber-950">
            {coffeeStage === "pour" ? "Pouring coffee…" : coffeeStage === "cream" ? "Adding cream…" : coffeeStage === "stir" ? "Stirring your coffee…" : `${recipe.name} is ready!`}
          </p>
          <div aria-hidden="true" className="relative mx-auto h-36 w-52">
            {coffeeStage === "pour" && (
              <div className="shoreline-coffee-motion absolute left-0 top-0 h-24 w-28" style={{transformOrigin:"65% 65%",animation:"shorelinePour 1.8s ease-in-out forwards"}}><Image src="/images/Kitchen-coffee-pot.PNG" alt="" fill unoptimized sizes="112px" className="object-contain" /></div>
            )}
            {coffeeStage === "cream" && (
              <div className="shoreline-coffee-motion absolute left-5 top-5 h-20 w-20" style={{transformOrigin:"65% 65%",animation:"shorelinePour 1.2s ease-in-out forwards"}}>
                <Image src="/images/Kitchen-creamer.PNG" alt="" fill unoptimized sizes="80px" className="object-contain" />
              </div>
            )}
            <div className="absolute bottom-3 right-7 h-20 w-24 overflow-hidden rounded-b-3xl rounded-t-md border-[5px] border-white bg-amber-50 shadow-md">
              <div className="shoreline-coffee-motion absolute bottom-0 left-0 right-0 rounded-t-full bg-amber-800" style={{height:coffeeStage === "pour" ? "65%" : "65%",animation:coffeeStage === "pour" ? "shorelineFill 1.8s ease-out both" : undefined}} />
            </div>
            <div className="absolute bottom-8 right-1 h-10 w-8 rounded-full border-[6px] border-white" />
            {coffeeStage === "stir" && <div className="shoreline-coffee-motion absolute bottom-9 right-[70px] text-4xl" style={{animation:"shorelineStir 0.8s linear infinite"}}>🥄</div>}
            {coffeeStage === "ready" && <div className="shoreline-coffee-motion absolute bottom-24 right-14 text-3xl" style={{animation:"shorelineSteam 1.8s ease-in-out infinite"}}>♨️</div>}
          </div>
          {coffeeStage === "ready" ? (
            <button type="button" onClick={() => setCoffeeStage(null)} className="mt-2 min-h-11 rounded-xl bg-teal-900 px-5 py-2 font-semibold text-white">Done</button>
          ) : (
            <button type="button" onClick={skipCoffee} className="mt-2 min-h-11 rounded-xl border border-teal-800 px-5 py-2 font-semibold text-teal-950">Skip Animation</button>
          )}
        </div>
      )}
      <p className="mt-2 text-center text-xs font-medium text-amber-700">In pantry: {madeCount}</p>
      {recipe.id === "sea-rose-milk" && <RoseMilkBottling />}
    </article>
  );
}

type SandArtRecipe = (typeof SAND_ART_RECIPES)[number];
type SandColor = "apricot" | "pink" | "teal" | "white";

const SAND_COLORS: Record<SandColor, { fill: string; name: string }> = {
  apricot: { fill: "#f2a45f", name: "apricot" },
  pink: { fill: "#e86f9f", name: "pink" },
  teal: { fill: "#159b9a", name: "teal" },
  white: { fill: "#f8fafc", name: "snow-white" },
};

const SAND_ART_LAYERS: Record<string, SandColor[]> = {
  "sunset-shoreline": ["apricot", "pink", "apricot", "pink"],
  "subaquatic-sandbar": ["teal", "apricot", "teal", "teal"],
  "legendary-tidepool": ["pink", "teal", "pink", "teal"],
  "star-wish": ["teal", "white", "pink", "white"],
  "beach-bottle": ["white", "white", "pink", "white"],
};

function BottleVisual({ recipe, filledLayers, size = "large" }: { recipe: SandArtRecipe; filledLayers: number; size?: "large" | "small" }) {
  const layers = SAND_ART_LAYERS[recipe.id] || [];
  const shownLayers = layers.slice(0, filledLayers);
  const hasSparkles = recipe.cost.some((item) => item.itemId === "pearl-silver" || item.itemId === "firefly-jar");
  const layerDescription = shownLayers.length
    ? `${shownLayers.map((color) => SAND_COLORS[color].name).join(", ")} sand from bottom to top`
    : "empty";
  const label = `${recipe.name} bottle, ${filledLayers} of ${layers.length} layers filled: ${layerDescription}.`;
  const dimensions = size === "large" ? "w-44 h-64" : "w-24 h-36";

  return (
    <div role="img" aria-label={label} className={`${dimensions} mx-auto`}>
      <svg viewBox="0 0 160 260" aria-hidden="true" focusable="false" className="w-full h-full drop-shadow-lg">
        <defs>
          <clipPath id={`bottle-${recipe.id}-${size}`}>
            <path d="M61 18h38v42c0 8 6 13 15 20 10 8 16 19 16 32v112c0 12-9 21-21 21H51c-12 0-21-9-21-21V112c0-13 6-24 16-32 9-7 15-12 15-20V18Z" />
          </clipPath>
          <linearGradient id={`glass-${recipe.id}-${size}`} x1="0" x2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.58" />
            <stop offset="0.45" stopColor="#dff8f7" stopOpacity="0.12" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0.4" />
          </linearGradient>
        </defs>

        <g clipPath={`url(#bottle-${recipe.id}-${size})`}>
          <rect x="30" y="80" width="100" height="165" fill="#f7ffff" fillOpacity="0.45" />
          {shownLayers.map((color, index) => {
            const layerHeight = 41;
            const y = 245 - (index + 1) * layerHeight;
            return (
              <rect
                key={`${color}-${index}`}
                x="28"
                y={y}
                width="104"
                height={layerHeight + 1}
                fill={SAND_COLORS[color].fill}
                className="transition-all duration-500"
              />
            );
          })}
          {hasSparkles && filledLayers > 0 && (
            <g fill="#fffbea" opacity="0.95">
              <circle cx="54" cy="221" r="2.2" />
              <circle cx="94" cy="198" r="1.8" />
              <circle cx="72" cy="177" r="2" />
              <circle cx="108" cy="154" r="2.1" />
              <circle cx="48" cy="132" r="1.7" />
              <circle cx="88" cy="105" r="2.2" />
            </g>
          )}
          <path d="M43 25h18v37c0 13-9 18-17 26-8 7-11 16-11 29v105c0 9 5 15 12 19" fill="none" stroke="#fff" strokeOpacity="0.65" strokeWidth="6" />
          <path d="M61 18h38v42c0 8 6 13 15 20 10 8 16 19 16 32v112c0 12-9 21-21 21H51c-12 0-21-9-21-21V112c0-13 6-24 16-32 9-7 15-12 15-20V18Z" fill={`url(#glass-${recipe.id}-${size})`} />
        </g>

        <path d="M61 18h38v42c0 8 6 13 15 20 10 8 16 19 16 32v112c0 12-9 21-21 21H51c-12 0-21-9-21-21V112c0-13 6-24 16-32 9-7 15-12 15-20V18Z" fill="none" stroke="#4a7779" strokeWidth="4" />
        <rect x="57" y="13" width="46" height="13" rx="5" fill="#b88b55" stroke="#77552f" strokeWidth="3" />
      </svg>
    </div>
  );
}

function SandArtStudio() {
  const { state, cook, hasEnough } = useGame();
  const [selectedId, setSelectedId] = useState(SAND_ART_RECIPES[0].id);
  const [filledLayers, setFilledLayers] = useState(0);
  const [isFilling, setIsFilling] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const selectedRecipe = SAND_ART_RECIPES.find((recipe) => recipe.id === selectedId) || SAND_ART_RECIPES[0];
  const selectedLayers = useMemo(() => SAND_ART_LAYERS[selectedRecipe.id] || [], [selectedRecipe.id]);
  const goldenWishLocked = selectedRecipe.id === "golden-star-wish" && (state.inventory["golden-feather"] || 0) < 1;
  const canMake = hasEnough(selectedRecipe.cost) && !goldenWishLocked;
  const completedBottles = SAND_ART_RECIPES.filter((recipe) => (state.inventory[recipe.outputItemId] || 0) > 0);

  useEffect(() => {
    if (!isFilling) return;

    if (filledLayers < selectedLayers.length) {
      const timer = window.setTimeout(() => {
        const nextLayer = filledLayers + 1;
        const color = selectedLayers[filledLayers];
        setFilledLayers(nextLayer);
        setAnnouncement(`${SAND_COLORS[color].name} sand added. ${selectedRecipe.name} bottle is ${nextLayer} of ${selectedLayers.length} layers full.`);
      }, 550);
      return () => window.clearTimeout(timer);
    }

    const timer = window.setTimeout(() => {
      cook(selectedRecipe.cost, selectedRecipe.outputItemId, 1);
      setIsFilling(false);
      setAnnouncement(`${selectedRecipe.name} complete. It has been added to your sand art gallery.`);
    }, 450);
    return () => window.clearTimeout(timer);
  }, [cook, filledLayers, isFilling, selectedLayers, selectedRecipe]);

  const chooseRecipe = (recipe: SandArtRecipe) => {
    if (isFilling) return;
    setSelectedId(recipe.id);
    setFilledLayers(0);
    setAnnouncement(`${recipe.name} selected. Empty bottle ready.`);
  };

  const beginFilling = () => {
    if (!canMake || isFilling) return;
    setFilledLayers(0);
    setIsFilling(true);
    setAnnouncement(`Starting ${selectedRecipe.name}. The bottle is empty.`);
  };

  return (
    <section aria-labelledby="sand-art-heading">
      <h2 id="sand-art-heading" className="sr-only">Sand Art Station</h2>
      <p className="text-sm text-pink-800 mb-3 text-center">Choose a design, then watch its colors fill the bottle one layer at a time.</p>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 mb-4" role="group" aria-label="Choose a sand art design">
        {SAND_ART_RECIPES.map((recipe) => {
          const selected = recipe.id === selectedRecipe.id;
          return (
            <button
              key={recipe.id}
              type="button"
              disabled={isFilling}
              aria-pressed={selected}
              onClick={() => chooseRecipe(recipe)}
              className={`rounded-xl px-3 py-3 text-sm font-semibold ring-2 transition ${selected ? "bg-pink-700 text-white ring-pink-800" : "bg-white/90 text-pink-900 ring-pink-200"} disabled:opacity-60`}
            >
              {recipe.name}
            </button>
          );
        })}
      </div>

      <div className="rounded-3xl bg-gradient-to-b from-cyan-50 to-pink-50 p-5 shadow-md ring-1 ring-pink-200 mb-4">
        <h3 className="text-xl font-bold text-pink-950 text-center mb-1">{selectedRecipe.name}</h3>
        <p className="text-sm text-pink-800 text-center mb-3">{selectedRecipe.description}</p>
        <BottleVisual recipe={selectedRecipe} filledLayers={filledLayers} />
        <p className="text-sm font-semibold text-pink-900 text-center mt-1 mb-4">
          {isFilling ? `${filledLayers} of ${selectedLayers.length} layers filled` : filledLayers === selectedLayers.length ? "Bottle complete" : "Bottle ready to fill"}
        </p>
        <CostRow cost={selectedRecipe.cost} />
        {selectedRecipe.id === "golden-star-wish" && <p className={`mt-2 text-xs font-semibold text-center ${goldenWishLocked ? "text-amber-800" : "text-emerald-700"}`}>{goldenWishLocked ? "Complete Wildlife & Sightings to earn Penelope’s Golden Feather and unlock this recipe." : "Golden Feather catalyst unlocked · the feather will not be consumed."}</p>}
        <button
          type="button"
          disabled={!canMake || isFilling}
          onClick={beginFilling}
          className="w-full py-3 rounded-xl font-semibold text-white transition disabled:bg-pink-200 disabled:text-pink-600 bg-pink-700 active:bg-pink-800 shadow"
        >
          {isFilling ? "Layering the Sand…" : canMake ? "🎨 Layer the Sand" : "Need More Sand"}
        </button>
      </div>

      <div className="sr-only" aria-live="polite" aria-atomic="true">{announcement}</div>

      <section aria-labelledby="bottle-gallery-heading" className="rounded-3xl bg-white/80 p-4 shadow-sm ring-1 ring-pink-200">
        <h3 id="bottle-gallery-heading" className="text-lg font-bold text-pink-950 mb-1">My Sand Art Bottles</h3>
        <p className="text-sm text-pink-800 mb-4">Your finished bottles are displayed here.</p>
        {completedBottles.length ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {completedBottles.map((recipe) => {
              const count = state.inventory[recipe.outputItemId] || 0;
              return (
                <article key={recipe.id} className="rounded-2xl bg-gradient-to-b from-cyan-50 to-white p-3 text-center ring-1 ring-cyan-200">
                  <BottleVisual recipe={recipe} filledLayers={(SAND_ART_LAYERS[recipe.id] || []).length} size="small" />
                  <h4 className="text-sm font-bold text-pink-950 mt-1">{recipe.name}</h4>
                  <p className="text-sm text-pink-800">Created: {count}</p>
                </article>
              );
            })}
          </div>
        ) : (
          <p className="rounded-2xl bg-pink-50 p-4 text-sm text-pink-800 text-center">Your first finished bottle will appear here.</p>
        )}
      </section>
    </section>
  );
}

type Tab = "crafting" | "kitchen" | "jewelry" | "decor" | "sandart";

export default function Workshop({ openKitchen = false, onGoToNursery, onGoToCottage }: { openKitchen?: boolean; onGoToNursery?: () => void; onGoToCottage?: () => void }) {
  const { state, setMusicOverride, claimKitchenReward, useBabyBottle } = useGame();
  const [seasonalBlocks,setSeasonalBlocks] = useState({nightSky:false,winter:false});
  useEffect(()=>{const refresh=()=>setSeasonalBlocks(blockUnlocks(state.inventory,state.crafted));refresh();window.addEventListener("focus",refresh);return()=>window.removeEventListener("focus",refresh);},[state.inventory,state.crafted]);
  const [tab, setTab] = useState<Tab>(openKitchen ? "kitchen" : "crafting");
  const [studioStation, setStudioStation] = useState<"general" | "jewelry" | "pottery" | "candles" | "sandart" | "decor" | "painting" | "sewing">("general");
  const chooseStudioStation = (station: typeof studioStation) => {
    setStudioStation(station);
    setTab(station === "jewelry" ? "jewelry" : station === "sandart" || station === "painting" ? "sandart" : station === "general" || station === "pottery" ? "crafting" : "decor");
  };
  const { play } = useGame();
  const [cookbookOpen, setCookbookOpen] = useState(false);
  const [cookbookSection, setCookbookSection] = useState<"menu" | "recipes" | "icecream" | "rewards">("menu");
  const [fridgeOpen, setFridgeOpen] = useState(false);
  const [soupStirring, setSoupStirring] = useState(false);
  const [selectedSpice, setSelectedSpice] = useState<"pumpkin-spice" | "cinnamon" | "nutmeg" | "ginger-spice" | "cloves">("pumpkin-spice");
  const [kitchenRewardOpen, setKitchenRewardOpen] = useState<"water-bottle" | "vegetable-salad" | "fruit-salad" | "cookbook-stand" | "baby" | "ice" | "coffee" | "cooling" | "pumpkin" | "soup" | "mug" | null>(null);
  const fridgeButtonRef = useRef<HTMLButtonElement>(null);
  const closeFridge = () => { play("kitchenFridge", 1); setFridgeOpen(false); window.setTimeout(() => fridgeButtonRef.current?.focus(), 0); };
  const cookbookButtonRef = useRef<HTMLButtonElement>(null);
  const closeCookbook = () => { setCookbookOpen(false); window.setTimeout(() => cookbookButtonRef.current?.focus(), 0); };
  const [notebookOpen, setNotebookOpen] = useState(false);
  const [windChimeOpen, setWindChimeOpen] = useState(false);
  const [picnicPackingOpen, setPicnicPackingOpen] = useState(false);
  const [candyCottageOpen, setCandyCottageOpen] = useState(false);
  const [cupcakeMatchingOpen, setCupcakeMatchingOpen] = useState(false);
  const [seashellBakingOpen, setSeashellBakingOpen] = useState(false);
  const [jewelryCounterOpen, setJewelryCounterOpen] = useState(false);
  const [customSandArtOpen, setCustomSandArtOpen] = useState(false);
  const [olliInkOpen, setOlliInkOpen] = useState(false);
  const [shellPaintingOpen, setShellPaintingOpen] = useState(false);
  const windChimeButtonRef = useRef<HTMLButtonElement>(null);
  const picnicPackingButtonRef = useRef<HTMLButtonElement>(null);
  const cupcakeMatchingButtonRef = useRef<HTMLButtonElement>(null);
  const seashellBakingButtonRef = useRef<HTMLButtonElement>(null);
  const jewelryCounterButtonRef = useRef<HTMLButtonElement>(null);
  const customSandArtButtonRef = useRef<HTMLButtonElement>(null);
  const olliInkButtonRef = useRef<HTMLButtonElement>(null);
  const shellPaintingButtonRef = useRef<HTMLButtonElement>(null);

  const closeWindChime = () => {
    setWindChimeOpen(false);
    window.setTimeout(() => windChimeButtonRef.current?.focus(), 0);
  };

  const closeSeashellBaking = () => {
    setSeashellBakingOpen(false);
    window.setTimeout(() => seashellBakingButtonRef.current?.focus(), 0);
  };

  const closeCupcakeMatching = () => {
    setCupcakeMatchingOpen(false);
    window.setTimeout(() => cupcakeMatchingButtonRef.current?.focus(), 0);
  };

  const closePicnicPacking = () => {
    setPicnicPackingOpen(false);
    window.setTimeout(() => picnicPackingButtonRef.current?.focus(), 0);
  };

  const closeJewelryCounter = () => {
    setJewelryCounterOpen(false);
    window.setTimeout(() => jewelryCounterButtonRef.current?.focus(), 0);
  };

  const closeCustomSandArt = () => {
    setCustomSandArtOpen(false);
    window.setTimeout(() => customSandArtButtonRef.current?.focus(), 0);
  };

  const closeOlliInk = () => {
    setOlliInkOpen(false);
    window.setTimeout(() => olliInkButtonRef.current?.focus(), 0);
  };

  const closeShellPainting = () => {
    setShellPaintingOpen(false);
    window.setTimeout(() => shellPaintingButtonRef.current?.focus(), 0);
  };

  // AudioEngine owns the single music element. The Kitchen sub-tab uses its
  // kitchen track; every other Workshop tab — including Jewelry and Sand Art —
  // uses Coastal Crafting Haven. Do not clear the override between tab changes,
  // because rapidly swapping to the zone track and back can leave playback
  // paused in some browsers. Clear it only when Workshop itself unmounts.
  useEffect(() => {
    setMusicOverride(tab === "kitchen" ? "kitchen" : "crafting");
  }, [tab, setMusicOverride]);

  useEffect(() => {
    return () => setMusicOverride(null);
  }, [setMusicOverride]);

  const TABS: { id: Tab; label: string; active: string; inactive: string }[] = [
    { id: "crafting", label: "🔨 Crafting", active: "bg-teal-600 text-white", inactive: "bg-white/80 text-teal-800" },
    { id: "jewelry", label: "💍 Jewelry", active: "bg-purple-600 text-white", inactive: "bg-white/80 text-purple-800" },
    { id: "decor", label: "⛱️ Décor", active: "bg-sky-600 text-white", inactive: "bg-white/80 text-sky-800" },
    { id: "sandart", label: "🎨 Sand Art", active: "bg-pink-600 text-white", inactive: "bg-white/80 text-pink-800" },
  ];

  return (
    <div className="h-full overflow-y-auto pb-24 bg-[#fbf3e3]">
      {openKitchen ? (
        <></>
      ) : (
        <section aria-label="Coastal Art Studio crafting stations" className="relative">
          <div className="relative w-full aspect-[3/4] sm:aspect-[16/9] overflow-hidden bg-sky-100">
            <Image src="/images/Workshop-background.PNG" alt="Sunlit coastal art studio with ocean views" fill unoptimized sizes="100vw" className="object-cover" />
            <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 gap-1 p-2 pb-4 sm:grid-cols-4 sm:grid-rows-2 sm:gap-3 sm:p-5">
              {([
                ["jewelry", "Jewelry Counter", "/images/jewelry-counter.png"],
                ["pottery", "Pottery Studio", "/images/pottery-studio.png"],
                ["sewing", "Coastal Sewing Studio", "/images/Sewing/Sewing-corner-entrance.PNG"],
                ["candles", "Candle Making", "/images/candle-making.png"],
                ["sandart", "Sand Art", "/images/sand-art.png"],
                ["decor", "Decorative Crafts", "/images/decorative-crafts.png"],
                ["painting", "Painting Studio", "/images/painting-studio.png"],
                ["general", "General Crafting", "/images/general-crafting.png"],
              ] as const).map(([id, label, src]) => (
                <button key={id} type="button" onClick={() => chooseStudioStation(id)} aria-pressed={studioStation === id}
                  className={`flex min-h-0 flex-col items-center justify-end rounded-xl bg-transparent p-1 ${id === "general" ? "col-start-2 row-start-3 sm:col-start-auto sm:row-start-auto" : ""} focus-visible:outline focus-visible:outline-4 focus-visible:outline-yellow-400 ${studioStation === id ? "bg-white/10" : ""}`}>
                  <span className="relative min-h-0 w-full flex-1"><Image src={src} alt="" fill unoptimized sizes="(max-width: 640px) 33vw, 25vw" className="object-contain" /></span>
                  <span className="rounded-md bg-white/90 px-1 py-1 text-center text-[10px] font-bold text-teal-950 sm:text-sm">{label}</span>
                </button>
              ))}
            </div>
          </div>
          <p className="sr-only">Choose a crafting station to access its activities. All stations are keyboard and screen-reader accessible.</p>
        </section>
      )}

      <div className="px-4 pt-6 relative">
        {openKitchen && <button type="button" onClick={onGoToCottage} className="mb-4 min-h-11 rounded-xl bg-amber-800 px-4 py-2 font-bold text-white">← Return to Cottage</button>}
        {false && !openKitchen && <div className="flex gap-1.5 mb-4 flex-wrap">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`flex-1 min-w-[30%] py-2 rounded-full text-[11px] font-semibold ${tab === t.id ? t.active : t.inactive}`}
            >
              {t.label}
            </button>
          ))}
        </div>}

        {!openKitchen && <button
          type="button"
          onClick={() => setNotebookOpen(true)}
          className="w-full text-left rounded-2xl bg-white/90 p-4 mb-3 shadow-md ring-1 ring-amber-200 flex items-center gap-3 active:scale-[0.98] transition"
        >
          <div className="w-14 h-14 shrink-0 rounded-xl bg-amber-50 flex items-center justify-center text-3xl">📖</div>
          <div className="flex-1">
            <p className="font-bold text-amber-900">Explorer's Notebook</p>
            <p className="text-xs text-amber-700">
              A leather journal rests on the corner of the desk, next to the crafting bucket.
            </p>
          </div>
        </button>}

        {!openKitchen && <h2 className="mb-3 text-center font-serif text-xl font-bold text-teal-950" aria-live="polite">{({general:"General Crafting",jewelry:"Jewelry Counter",pottery:"Pottery Studio",sewing:"Coastal Sewing Studio",candles:"Candle Making",sandart:"Sand Art",decor:"Decorative Crafts",painting:"Painting Studio"} as const)[studioStation]}</h2>}
        {!openKitchen && studioStation === "pottery" && state.workshopUnlocked && <PotteryStudio />}
        {!openKitchen && studioStation === "sewing" && state.workshopUnlocked && <CoastalSewingStudio />}

        {!state.workshopUnlocked ? (
          <div className="rounded-2xl bg-white/90 p-5 shadow-md ring-1 ring-amber-200 text-center">
            <p className="text-amber-900 font-semibold mb-1">The workbench is locked</p>
            <p className="text-sm text-amber-700">
              Complete "The Glass Artisan" bottle quest to unlock the Sea Glass Workshop and learn to craft Melodic Wind Chimes.
            </p>
          </div>
        ) : !openKitchen && (studioStation === "pottery" || studioStation === "sewing") ? null : tab === "crafting" ? (
          <>


            {DECOR_RECIPES.filter((r) => ["beach-bag", "beach-umbrella", "picnic-basket", "woven-sun-hat"].includes(r.id)).map((r) => <RecipeCard key={r.id} title={r.name} description={r.description} cost={r.cost} recipeId={r.id} repeatable imageSrc={({ "beach-bag": "/images/Beach-bag-clean.png", "beach-umbrella": "/images/Beach-umbrella-clean.png", "picnic-basket": "/images/Picnic-basket-clean.png", "woven-sun-hat": "/images/Woven-sun-hat-clean.png" } as Record<string, string>)[r.id]} />)}
            {studioStation === "general" && SHIP_INSTRUMENT_RECIPES.map(recipe => (
              <RecipeCard key={recipe.id} title={recipe.name} description={recipe.description}
                cost={recipe.cost} recipeId={recipe.id} imageSrc={ITEMS[recipe.id].icon}
                imageAlt={ITEMS[recipe.id].artDescription} />
            ))}
            {studioStation === "general" && DECOR_RECIPES.filter(r => r.id === "lobster-trap").map(r => <RecipeCard key={r.id} title={r.name} description={r.description} cost={r.cost} recipeId={r.id} repeatable imageSrc="/images/Lobster_Trap.png" />)}
            {studioStation === "general" && <RecipeCard
              title={RAFT_RECIPE.name}
              description={RAFT_RECIPE.description}
              cost={RAFT_RECIPE.cost}
              recipeId={RAFT_RECIPE.id}
              imageSrc="/images/Rubber-raft-clean.png"
            />}
            <section aria-label="Rubber crafts" className="mb-6">
              <h2 className="text-xl font-bold text-teal-900 mb-3">Rubber Crafts</h2>
              <p className="mb-3 text-sm text-teal-900">Make seaside toys and useful gear from recycled rubber. Interactive activities will be added later.</p>
              {[
                { id: "tide-pool-wading-boots", name: "Tide Pool Wading Boots", description: "Protective boots for future tide pool exploration.", image: "/images/Tide_Pool_Wading_Boots.png", cost: [{"itemId":"recycled-rubber","count":3},{"itemId":"kelp-resin","count":1}] },
                { id: "seashell-rubber-duck", name: "Seashell Rubber Duck", description: "A cheerful floating duck for seaside play.", image: "/images/Seashell_Rubber_Duck.png", cost: [{"itemId":"recycled-rubber","count":2},{"itemId":"kelp-resin","count":1}] },
                { id: "sea-glass-bouncy-ball", name: "Sea Glass Bouncy Ball", description: "A colorful bouncing ball with sea glass inside.", image: "/images/Sea_Glass_Bouncy_Ball.png", cost: [{"itemId":"recycled-rubber","count":2},{"itemId":"glass-blue","count":1}] },
                { id: "firefly-bouncy-ball", name: "Firefly Bouncy Ball", description: "A glowing-looking bouncing ball decorated with fireflies.", image: "/images/Firefly_Bouncy_Ball.png", cost: [{"itemId":"recycled-rubber","count":2},{"itemId":"kelp-resin","count":1}] },
                { id: "seashell-beach-ball", name: "Seashell Beach Ball", description: "A bright inflatable ball for future beach games.", image: "/images/Seashell_Beach_Ball.png", cost: [{"itemId":"recycled-rubber","count":2},{"itemId":"kelp-resin","count":1}] },
                { id: "buoy-stacking-rings", name: "Buoy Stacking Rings", description: "A colorful stacking toy for a future activity with Cadence.", image: "/images/Buoy_Stacking_Rings.png", cost: [{"itemId":"recycled-rubber","count":4},{"itemId":"kelp-resin","count":2}] },
              ].map((r) => <RecipeCard key={r.id} title={r.name} description={r.description} cost={r.cost} recipeId={r.id} imageSrc={r.image} repeatable />)}
            </section>
            <RecipeCard
              title="Kelp Resin"
              description="Press fresh reef kelp with soothing sea salt into a useful natural resin. This recipe can be crafted whenever you have enough ingredients."
              cost={[{ itemId: "kelp", count: 2 }, { itemId: "soothing-sea-salt", count: 1 }]}
              recipeId="kelp-resin"
              repeatable
            />

            {state.sandbarsUnlocked && (
              <RecipeCard
                title="Boo's Sand Art Tool Set"
                description="Turn cleaned plastic debris and aluminum soda tabs into a scoop, small shovel, fine sieve, and bottle funnel for Boo's Sandbar studio. Bring the finished set to Boo."
                cost={BOO_TOOL_SET_COST}
                recipeId="boo-sand-art-tool-set"
                imageSrc={SCENES.booSandArtTools}
                imageAlt={ITEMS["boo-sand-art-tool-set"].artDescription}
              />
            )}

            

            

            {!state.rowboatRepaired && !state.bucketsFilled ? (
              <RecipeCard
                title="Repair the Rowboat"
                description=""
                cost={[]}
                recipeId="rowboat-repair-locked"
                locked
                lockedMessage="Fill your beach bucket all the way to the brim to uncover the materials needed to repair the old rowboat."
              />
            ) : (
              <RecipeCard
                title="Repair the Rowboat"
                description="Patch the weathered hull with driftwood and barnacled planks. Repairing it opens a path to the Hidden Beach."
                cost={ROWBOAT_COST}
                recipeId="rowboat-repair"
              />
            )}

            {state.rowboatRepaired && (
              <>
                <RecipeCard
                  title="Sea Glass Lantern"
                  description="A warm, glowing housing to help light the coastal path up to the lighthouse."
                  cost={LANTERN_COST}
                  recipeId="sea-glass-lantern"
                  imageSrc="/images/Coastal-lantern-clean.png"
                />
                <RecipeCard
                  title="Interactive Fish Grotto"
                  description="A colorful sea-glass arch placed in the shallows — rumor has it Rainbow Seahorses love to hide here."
                  cost={FISH_GROTTO_COST}
                  recipeId="fish-grotto"
                  imageSrc="/images/Fish-grotto-clean.png"
                />
              </>
            )}
          </>
        ) : tab === "kitchen" ? (
          <>
            <section aria-label="Cozy cottage kitchen" className="mb-4">
              <div className="relative w-full overflow-hidden rounded-2xl shadow-md ring-1 ring-amber-300" style={{ aspectRatio: "3 / 2" }}>
                <Image src="/images/Kitchen-background.PNG" alt="Sunlit coastal cottage kitchen with sea-glass refrigerator, stove, wooden cabinets, ocean-view window, and an open cookbook on the center island" fill unoptimized sizes="100vw" className="object-cover" />
                {state.notebookDiscovered["kitchen-reward:baby"] && (
                  <button type="button" aria-label="Examine the Seashell Baby Bottle reward" onClick={() => setKitchenRewardOpen("baby")}
                    className="absolute left-[39%] top-[43%] z-10 h-[20%] w-[11%] rounded-lg focus-visible:outline focus-visible:outline-4 focus-visible:outline-amber-400">
                    <Image src="/images/Kitchen-baby-bottle.PNG" alt="" fill unoptimized sizes="140px" className="object-contain" />
                  </button>
                )}
                {state.notebookDiscovered["kitchen-reward:coffee"] && (
                  <button type="button" aria-label="Use the unlocked Coffee Pot and Creamer" onClick={() => setKitchenRewardOpen("coffee")}
                    className="absolute left-[23%] top-[40%] z-10 h-[25%] w-[17%] rounded-lg focus-visible:outline focus-visible:outline-4 focus-visible:outline-amber-400">
                    <Image src="/images/Kitchen-coffee-pot-creamer.PNG" alt="" fill unoptimized sizes="170px" className="object-contain" />
                  </button>
                )}
                {state.notebookDiscovered["kitchen-reward:ice"] && (
                  <button type="button" aria-label="Use the Coastal Ice Maker" onClick={() => setKitchenRewardOpen("ice")}
                    className="absolute left-[82%] top-[32%] z-10 h-[30%] w-[17%] rounded-lg focus-visible:outline focus-visible:outline-4 focus-visible:outline-amber-400">
                    <Image src="/images/Kitchen-ice-maker.PNG" alt="" fill unoptimized sizes="170px" className="object-contain" />
                  </button>
                )}
                {state.notebookDiscovered["kitchen-reward:soup"] && (
                  <button type="button" aria-label="Use the Kitchen Soup Pot" onClick={() => setKitchenRewardOpen("soup")}
                    className="absolute left-[48%] top-[42%] z-10 h-[24%] w-[19%] rounded-lg focus-visible:outline focus-visible:outline-4 focus-visible:outline-amber-400">
                    <Image src="/images/Kitchen-soup-pot.PNG" alt="" fill unoptimized sizes="170px" className="object-contain" />
                  </button>
                )}
                {state.notebookDiscovered["kitchen-reward:cooling"] && (
                  <button type="button" aria-label="Use the Kitchen Cooling Rack" onClick={() => setKitchenRewardOpen("cooling")}
                    className="absolute left-[58%] top-[67%] z-10 h-[21%] w-[21%] rounded-lg focus-visible:outline focus-visible:outline-4 focus-visible:outline-amber-400">
                    <Image src="/images/Kitchen-cooling-rack.PNG" alt="" fill unoptimized sizes="170px" className="object-contain" />
                  </button>
                )}
                {state.notebookDiscovered["kitchen-reward:mug"] && (
                  <button type="button" aria-label="Use the Hot Chocolate Mug to collect a seasonal marshmallow" onClick={() => setKitchenRewardOpen("mug")}
                    className="absolute left-[66%] top-[39%] z-10 h-[24%] w-[16%] rounded-lg focus-visible:outline focus-visible:outline-4 focus-visible:outline-amber-400">
                    <Image src="/images/Kitchen-hot-chocolate-mug.PNG" alt="" fill unoptimized sizes="150px" className="object-contain" />
                  </button>
                )}
                {state.notebookDiscovered["kitchen-reward:vegetable-salad"] && (
                  <button type="button" aria-label="Open Vegetable Salad Bowl" onClick={() => setKitchenRewardOpen("vegetable-salad")} className="absolute left-[10%] top-[62%] z-10 h-[19%] w-[16%] rounded-lg focus-visible:outline focus-visible:outline-4 focus-visible:outline-amber-400">
                    <Image src="/images/Shoreline-Vegetable-Salad-Bowl-Transparent.png" alt="" fill unoptimized sizes="140px" className="object-contain" />
                  </button>
                )}
                {state.notebookDiscovered["kitchen-reward:fruit-salad"] && (
                  <button type="button" aria-label="Open Fruit Salad Bowl" onClick={() => setKitchenRewardOpen("fruit-salad")} className="absolute left-[27%] top-[62%] z-10 h-[19%] w-[16%] rounded-lg focus-visible:outline focus-visible:outline-4 focus-visible:outline-amber-400">
                    <Image src="/images/Shoreline-Fruit-Salad-Bowl-Transparent.png" alt="" fill unoptimized sizes="140px" className="object-contain" />
                  </button>
                )}
                {state.notebookDiscovered["kitchen-reward:water-bottle"] && (
                  <button type="button" aria-label="Open Fresh Water Bottle" onClick={() => setKitchenRewardOpen("water-bottle")} className="absolute left-[82%] top-[39%] z-10 h-[19%] w-[16%] rounded-lg focus-visible:outline focus-visible:outline-4 focus-visible:outline-amber-400">
                    <Image src="/images/Kitchen-fresh-water-bottle.PNG" alt="" fill unoptimized sizes="140px" className="object-contain" />
                  </button>
                )}
                {state.notebookDiscovered["kitchen-reward:cookbook-stand"] && (
                  <button type="button" aria-label="Open Seashell Cookbook Stand" onClick={() => setKitchenRewardOpen("cookbook-stand")} className="absolute left-[42%] top-[65%] z-10 h-[19%] w-[16%] rounded-lg focus-visible:outline focus-visible:outline-4 focus-visible:outline-amber-400">
                    <Image src="/images/Kitchen-seashell-cookbook-stand.PNG" alt="" fill unoptimized sizes="140px" className="object-contain" />
                  </button>
                )}
                {state.notebookDiscovered["kitchen-reward:pumpkin"] && (
                  <button type="button" aria-label="Use the Pumpkin Spice Jar" onClick={() => setKitchenRewardOpen("pumpkin")}
                    className="absolute left-[77%] top-[67%] z-10 h-[18%] w-[13%] rounded-lg focus-visible:outline focus-visible:outline-4 focus-visible:outline-amber-400">
                    <Image src="/images/Kitchen-pumpkin-spice.PNG" alt="" fill unoptimized sizes="140px" className="object-contain" />
                  </button>
                )}
                <button
                  ref={fridgeButtonRef}
                  type="button"
                  aria-label="Open the blue kitchen refrigerator"
                  onClick={() => { play("kitchenFridge", 1); setFridgeOpen(true); }}
                  className="absolute left-[1%] top-[16%] h-[75%] w-[18%] rounded-xl border-2 border-transparent bg-transparent focus-visible:border-amber-300 focus-visible:bg-amber-100/30 focus-visible:outline focus-visible:outline-4 focus-visible:outline-amber-950"
                >
                  <span className="sr-only">Open refrigerator</span>
                </button>
                <button
                  ref={cookbookButtonRef}
                  type="button"
                  aria-label="Open the cookbook on the kitchen island"
                  onClick={() => { play("kitchenPageTurn", 0.4); setCookbookOpen(true); }}
                  className="absolute left-[59%] top-[42%] h-[24%] w-[25%] rounded-xl border-2 border-transparent bg-transparent focus-visible:border-amber-300 focus-visible:bg-amber-100/30 focus-visible:outline focus-visible:outline-4 focus-visible:outline-amber-950"
                >
                  <span className="sr-only">Open cookbook</span>
                </button>
              </div>
              <p className="mt-2 text-center text-sm text-amber-950">Select the cookbook on the island to browse and prepare recipes.</p>
            </section>
            <section aria-labelledby="kitchen-activities-heading" className="mb-4">
              <h2 id="kitchen-activities-heading" className="mb-3 text-center font-serif text-xl font-bold text-amber-950">Kitchen Activities</h2>
              <div className="grid grid-cols-2 gap-3">
                <button ref={picnicPackingButtonRef} type="button" onClick={() => setPicnicPackingOpen(true)} className="flex min-h-32 flex-col items-center justify-center rounded-xl border border-amber-300 bg-white p-2 text-amber-950 focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal-700">
                  <Image src="/images/Picnic-basket-transparent.PNG" alt="" width={150} height={100} unoptimized className="h-20 w-full object-contain" /><span className="mt-1 text-sm font-bold">Picnic Packing</span>
                </button>
                <button ref={cupcakeMatchingButtonRef} type="button" onClick={() => setCupcakeMatchingOpen(true)} className="flex min-h-32 flex-col items-center justify-center rounded-xl border border-rose-300 bg-rose-50 p-2 text-amber-950 focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal-700">
                  <Image src="/images/Cupcakes/Cupcake-game-button.PNG?v=2" alt="" width={150} height={100} unoptimized className="h-20 w-full object-contain" /><span className="mt-1 text-sm font-bold">Cupcake Matching</span>
                </button>
                <button ref={seashellBakingButtonRef} type="button" onClick={() => setSeashellBakingOpen(true)} className="flex min-h-32 flex-col items-center justify-center rounded-xl border border-amber-300 bg-amber-50 p-2 text-amber-950 focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal-700">
                  <Image src="/images/Baking/Seashell-Baking-Challenge-button.png" alt="" width={180} height={100} unoptimized className="h-20 w-full object-contain" /><span className="mt-1 text-sm font-bold">Seashell Baking Challenge</span>
                </button>
                <button type="button" onClick={() => setCandyCottageOpen(true)} className="flex min-h-32 flex-col items-center justify-center rounded-xl border border-pink-300 bg-pink-50 p-2 text-amber-950 focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal-700">
                  <Image src="/images/Candy%20cottage/Candy-cottage-entrance.PNG" alt="" width={180} height={110} unoptimized className="h-20 w-full object-contain" /><span className="mt-1 text-sm font-bold">Candy Cottage Decorating</span>
                </button>
              </div>
            </section>
          </>
        ) : tab === "jewelry" ? (
          <>
            <p className="text-xs text-purple-800/70 mb-3 text-center">The Jewelry Bench sparkles with wire, thread, and polished treasures.</p>
            <section aria-labelledby="custom-jewelry-heading" className="mb-4 overflow-hidden rounded-2xl bg-purple-950 text-white shadow-md ring-1 ring-purple-300">
              <div className="relative h-36">
                <Image src={SCENES.jewelryCounter} alt="Pearls, sea glass, shells, stones, wire, and tools arranged at the coastal Jewelry Counter" fill unoptimized sizes="(max-width: 768px) 100vw, 768px" className="object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-purple-950 via-purple-950/25 to-transparent" />
                <div className="absolute bottom-3 left-4 right-4">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-pink-200">Melody&apos;s Creative Activity</p>
                  <h2 id="custom-jewelry-heading" className="font-serif text-xl font-bold">💎 Custom Jewelry Counter</h2>
                </div>
              </div>
              <div className="p-4">
                <p className="text-sm text-purple-50">Create one-of-a-kind rings, necklaces, bracelets, and earrings from your collected pearls, shells, stones, and sea glass.</p>
                <button ref={jewelryCounterButtonRef} type="button" onClick={() => setJewelryCounterOpen(true)} className="mt-3 min-h-12 w-full rounded-xl bg-pink-200 px-4 py-3 font-bold text-purple-950 shadow active:bg-pink-100">Open Jewelry Counter</button>
              </div>
            </section>
            <h2 className="mb-3 font-serif text-lg font-bold text-purple-950">Melody&apos;s Signature Designs</h2>
            {JEWELRY_RECIPES.map((r) => (
              <RecipeCard key={r.id} title={r.name} description={r.description} cost={r.cost} recipeId={r.id} imageSrc={r.sceneImage ? SCENES[r.sceneImage as keyof typeof SCENES] : undefined} imageAlt={ITEMS[r.id]?.artDescription} />
            ))}
          </>
        ) : tab === "decor" ? (
          <>
            <p className="text-xs text-sky-800/70 mb-3 text-center">Resort furnishings and gear for the whole sanctuary.</p>
            {studioStation === "decor" && <EverlastingSnowballBasketCrafts />}
            {studioStation === "decor" && DECOR_RECIPES.filter(r => ["christmas-wreath","winter-chimes"].includes(r.id)).map(r => <RecipeCard key={r.id} title={r.name} description={r.description} cost={r.cost} recipeId={r.id} repeatable imageSrc={r.id === "christmas-wreath" ? "/images/Christmas_Wreath.png" : "/images/Winter-chimes.PNG"} />)}
            {studioStation === "decor" && <RecipeCard
              title="Melodic Wind Chime"
              description="Sway gently in the wind and play soothing tones. Hang it near your camp to invite wildlife."
              cost={WIND_CHIME_COST}
              recipeId="wind-chime"
              imageSrc="/images/Melodic-wind-chime.png"
              repeatable
            />}
            {studioStation === "decor" && (<section aria-labelledby="wind-chime-game-heading" className="rounded-2xl bg-gradient-to-br from-cyan-50 to-amber-50 p-4 mb-4 shadow-md ring-1 ring-cyan-200">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-teal-800">Workshop Mini-Game</p>
              <h2 id="wind-chime-game-heading" className="mt-1 font-serif text-lg font-bold text-amber-950">🎐 Wind Chime Workshop</h2>
              <p className="mt-1 text-sm text-amber-800">Arrange shells and sea glass, hear every tone, and play your finished chime.</p>
              <button
                ref={windChimeButtonRef}
                type="button"
                onClick={() => setWindChimeOpen(true)}
                className="mt-3 w-full rounded-xl bg-teal-700 py-3 font-bold text-white shadow active:bg-teal-800"
              >
                Open Wind Chime Workshop
              </button>
            </section>)}
            {studioStation === "candles" && <GlowingCauldronCraft />}
            {DECOR_RECIPES.filter((r) => studioStation === "candles" ? ["coastal-beeswax-candle", "glowing-moonlight-candle", "angels-tidal-geode-candle"].includes(r.id) : studioStation === "decor" ? ["coastal-salt-lamp", "shoreline-snow-globe", "moonlit-artisan-polish", "cadence-seaside-blocks", "cadence-garden-blocks", "cadence-night-sky-blocks", "cadence-winter-blocks", "robins-birdhouse", "seashell-treasure-chest", "sea-glass-mirror"].includes(r.id) : studioStation === "general" ? ["beach-bag", "beach-umbrella", "picnic-basket", "woven-sun-hat"].includes(r.id) : false).map((r) => (
              <RecipeCard key={r.id} title={r.name} description={r.description} cost={r.cost} recipeId={r.id} repeatable imageSrc={({ "coastal-salt-lamp": "/images/Coastal-salt-lamp.png", "shoreline-snow-globe": "/images/Coastal-snow-globe.png", "beach-bag": "/images/Beach-bag-clean.png", "beach-umbrella": "/images/Beach-umbrella-clean.png", "picnic-basket": "/images/Picnic-basket-clean.png", "woven-sun-hat": "/images/Woven-sun-hat-clean.png" } as Record<string, string>)[r.id] || (r.sceneImage ? SCENES[r.sceneImage as keyof typeof SCENES] : ITEMS[r.id]?.icon?.startsWith("/") ? ITEMS[r.id].icon : undefined)} imageAlt={ITEMS[r.id]?.artDescription} locked={(r.id === "cadence-night-sky-blocks" && !seasonalBlocks.nightSky) || (r.id === "cadence-winter-blocks" && !seasonalBlocks.winter) || (r.id === "coastal-beeswax-candle" && state.honeybellStage < 3) || (r.id === "moonlit-artisan-polish" && !state.inventory["moonlit-artisan-polish-recipe"])} lockedMessage={r.id === "cadence-night-sky-blocks" ? "Visit Cadence in her nursery after 7 PM Eastern to discover this recipe permanently." : r.id === "cadence-winter-blocks" ? "Unlocks December 1 Eastern time, then stays available permanently." : r.id === "moonlit-artisan-polish" ? "Polish three shells with Luna to receive her first jar and unlock this recipe." : "Grow the Golden Honeybell in the Coconut Grove to welcome the bees and unlock their candle recipe."} />
            ))}

          </>
        ) : (
          <>
            {studioStation === "painting" && (<section aria-labelledby="shell-painting-heading" className="rounded-2xl bg-gradient-to-br from-pink-50 to-cyan-50 p-4 mb-4 shadow-md ring-1 ring-pink-200">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-pink-800">Sunny&apos;s Crafting Activity</p>
              <h2 id="shell-painting-heading" className="mt-1 font-serif text-lg font-bold text-sky-950">⭐ Shell Painting Studio</h2>
              <p className="mt-1 text-sm text-sky-800">Turn collected shells and Paint Pigment into named artwork for Sunny&apos;s gallery. All choices use buttons—nothing needs to be drawn or dragged.</p>
              <button ref={shellPaintingButtonRef} type="button" onClick={() => setShellPaintingOpen(true)} className="mt-3 min-h-12 w-full rounded-xl bg-pink-600 px-4 py-3 font-bold text-white shadow active:bg-pink-700">Open Shell Painting Studio</button>
            </section>)}
            {studioStation === "painting" && (<section aria-labelledby="olli-ink-studio-heading" className="mb-4 rounded-2xl bg-gradient-to-br from-indigo-950 to-teal-800 p-4 text-white shadow-md ring-1 ring-cyan-300">
              <p className="text-[11px] font-bold uppercase tracking-wide text-cyan-200">Olli&apos;s Creative Activity</p>
              <h2 id="olli-ink-studio-heading" className="mt-1 font-serif text-xl font-bold">🐙 Ink Picture Studio</h2>
              <p className="mt-1 text-sm text-cyan-50">Use ink earned by finding camouflaged Olli. Choose a background, stamp, and pattern without drawing or dragging.</p>
              {state.olliHuntsCompleted < 1 && <p className="mt-2 rounded-xl bg-white/10 p-3 text-sm font-semibold text-cyan-100">Find Olli during his first Camouflage Hunt to unlock the studio.</p>}
              <button ref={olliInkButtonRef} type="button" disabled={state.olliHuntsCompleted < 1} onClick={() => setOlliInkOpen(true)} className="mt-3 min-h-12 w-full rounded-xl bg-cyan-200 px-4 py-3 font-bold text-indigo-950 disabled:bg-slate-600 disabled:text-slate-300">Open Olli&apos;s Ink Studio</button>
            </section>)}
            {studioStation === "sandart" && (<section aria-labelledby="custom-sand-art-heading" className="mb-4 overflow-hidden rounded-2xl bg-slate-950 text-white shadow-md ring-1 ring-orange-300">
              <div className="relative h-40">
                <Image src={SCENES.booSandArt} alt="Boo the ghost crab at his moonlit Sandbar stall with colorful sand art bottles" fill unoptimized sizes="(max-width: 768px) 100vw, 768px" className="object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
                <div className="absolute bottom-3 left-4 right-4">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-orange-200">Kaiana &amp; Boo&apos;s Creative Activity</p>
                  <h2 id="custom-sand-art-heading" className="font-serif text-xl font-bold">🏺 Custom Sand Art Bottles</h2>
                </div>
              </div>
              <div className="p-4">
                <p className="text-sm text-orange-50">Build five layers in any order, add an optional shoreline treasure, name the bottle, and save it for display or sell it to Seaweed.</p>
                {!state.sandbarsUnlocked && <p className="mt-2 rounded-xl bg-white/10 p-3 text-sm font-semibold text-orange-100">Unlock the Shifting Sandbars and meet Boo before opening the custom studio.</p>}
                {state.sandbarsUnlocked && !state.booToolSetDelivered && <p className="mt-2 rounded-xl bg-white/10 p-3 text-sm font-semibold text-orange-100">Craft Boo&apos;s Sand Art Tool Set in the Crafting tab, then deliver it at his Sandbar home.</p>}
                <button ref={customSandArtButtonRef} type="button" disabled={!state.sandbarsUnlocked || !state.booToolSetDelivered} onClick={() => setCustomSandArtOpen(true)} className="mt-3 min-h-12 w-full rounded-xl bg-orange-400 px-4 py-3 font-bold text-slate-950 shadow active:bg-orange-300 disabled:bg-slate-600 disabled:text-slate-300">{state.booToolSetDelivered ? "Open Custom Bottle Studio" : "Boo's Tools Needed"}</button>
              </div>
            </section>)}
            {studioStation === "sandart" && <h2 className="mb-3 font-serif text-lg font-bold text-pink-950">Kaiana&apos;s Signature Designs</h2>}
            {studioStation === "sandart" && <SandArtStudio />}
          </>
        )}
      </div>

      {kitchenRewardOpen && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/75 p-3">
          <div role="dialog" aria-modal="true" aria-labelledby="kitchen-equipment-title" className="w-full max-w-sm rounded-2xl bg-amber-50 p-5 text-teal-950 shadow-xl">
            <h2 id="kitchen-equipment-title" className="font-serif text-xl font-bold">{kitchenRewardOpen === "baby" ? "Seashell Baby Bottle" : kitchenRewardOpen === "coffee" ? "Coffee Pot and Creamer" : kitchenRewardOpen === "soup" ? "Kitchen Soup Pot" : kitchenRewardOpen === "mug" ? "Hot Chocolate Mug" : kitchenRewardOpen === "vegetable-salad" ? "Vegetable Salad Bowl" : kitchenRewardOpen === "fruit-salad" ? "Fruit Salad Bowl" : kitchenRewardOpen === "water-bottle" ? "Fresh Water Bottle" : kitchenRewardOpen === "cookbook-stand" ? "Seashell Cookbook Stand" : kitchenRewardOpen === "cooling" ? "Kitchen Cooling Rack" : kitchenRewardOpen === "pumpkin" ? "Pumpkin Spice Jar" : "Coastal Ice Maker"}</h2>
            <Image src={kitchenRewardOpen === "baby" ? "/images/Kitchen-baby-bottle.PNG" : kitchenRewardOpen === "coffee" ? "/images/Kitchen-coffee-pot-creamer.PNG" : kitchenRewardOpen === "soup" ? "/images/Kitchen-soup-pot.PNG" : kitchenRewardOpen === "mug" ? "/images/Kitchen-hot-chocolate-mug.PNG" : kitchenRewardOpen === "vegetable-salad" ? "/images/Shoreline-Vegetable-Salad-Bowl-Transparent.png" : kitchenRewardOpen === "fruit-salad" ? "/images/Shoreline-Fruit-Salad-Bowl-Transparent.png" : kitchenRewardOpen === "water-bottle" ? "/images/Kitchen-fresh-water-bottle.PNG" : kitchenRewardOpen === "cookbook-stand" ? "/images/Kitchen-seashell-cookbook-stand.PNG" : kitchenRewardOpen === "cooling" ? "/images/Kitchen-cooling-rack.PNG" : kitchenRewardOpen === "pumpkin" ? "/images/Kitchen-pumpkin-spice.PNG" : "/images/Kitchen-ice-maker.PNG"} alt={kitchenRewardOpen === "baby" ? "Seashell-decorated baby bottle" : kitchenRewardOpen === "coffee" ? "Coffee pot with matching creamer" : kitchenRewardOpen === "soup" ? "Decorative soup pot" : kitchenRewardOpen === "mug" ? "Blue seaside hot chocolate mug" : kitchenRewardOpen === "vegetable-salad" ? "Seaside vegetable salad bowl" : kitchenRewardOpen === "fruit-salad" ? "Seaside fruit salad bowl" : kitchenRewardOpen === "water-bottle" ? "Blue glass fresh water bottle" : kitchenRewardOpen === "cookbook-stand" ? "Seashell cookbook stand" : kitchenRewardOpen === "cooling" ? "Cooling rack for baked treats" : kitchenRewardOpen === "pumpkin" ? "Pumpkin spice jar" : "Sea-glass ice maker with crushed ice"} width={210} height={190} unoptimized className="mx-auto my-3 h-40 w-auto object-contain" />
            {(["vegetable-salad", "fruit-salad", "water-bottle"] as string[]).includes(kitchenRewardOpen) ? <div className="space-y-3">
              <p>Collect one daily ingredient or fresh water serving from your unlocked kitchen reward.</p>
              {kitchenRewardOpen !== "water-bottle" && <p role="status" className="font-semibold">Today’s {kitchenRewardOpen === "fruit-salad" ? "fruit" : "vegetable"}: {dailyBowlIngredient(kitchenRewardOpen === "fruit-salad" ? "fruit" : "vegetable")}</p>}
              <button type="button" disabled={!!state.notebookDiscovered[`kitchen-daily-${kitchenRewardOpen === "vegetable-salad" ? "vegetable" : kitchenRewardOpen === "fruit-salad" ? "fruit" : "water"}:${new Date().toLocaleDateString("en-CA")}`]} onClick={() => claimKitchenReward(kitchenRewardOpen === "vegetable-salad" ? "daily-vegetable" : kitchenRewardOpen === "fruit-salad" ? "daily-fruit" : "daily-water")} className="min-h-11 w-full rounded-xl bg-teal-900 px-3 py-2 font-bold text-white disabled:opacity-60">Collect Daily {kitchenRewardOpen === "vegetable-salad" ? dailyBowlIngredient("vegetable") : kitchenRewardOpen === "fruit-salad" ? dailyBowlIngredient("fruit") : "Fresh Water"}</button>
            </div> : kitchenRewardOpen === "cookbook-stand" ? <div className="space-y-3"><p>You've completed the kitchen collections! Open the cookbook rewards section to replay your celebration video.</p><button type="button" onClick={() => { setKitchenRewardOpen(null); setCookbookOpen(true); }} className="min-h-11 w-full rounded-lg bg-teal-900 px-3 py-2 font-bold text-white">Open Cookbook Rewards</button></div> : kitchenRewardOpen === "baby" ? <div className="space-y-3">
              <p>Your reusable Seashell Baby Bottle holds one serving. Fill it here, then visit Cadence's nursery.</p>
              <p role="status" className="font-semibold">{state.notebookDiscovered["kitchen-bottle:rose"] ? "Filled with Warm Rose Milk" : state.notebookDiscovered["kitchen-bottle:berry"] ? "Filled with Berry Juice" : state.notebookDiscovered["kitchen-bottle:water"] ? "Filled with Fresh Water" : "Bottle is empty"}</p>
              {!state.notebookDiscovered["kitchen-bottle:rose"] && !state.notebookDiscovered["kitchen-bottle:berry"] && !state.notebookDiscovered["kitchen-bottle:water"] && <div className="grid gap-2">
                <button type="button" disabled={(state.inventory["food-cadence-warm-rose-milk"] || 0) < 1} onClick={() => useBabyBottle("rose")} className="min-h-11 rounded-lg bg-teal-900 px-3 py-2 font-semibold text-white disabled:opacity-50">Fill with Warm Rose Milk (1 prepared serving)</button>
                <button type="button" disabled={(state.inventory["coastal-brambleberry"] || 0) < 2} onClick={() => useBabyBottle("berry")} className="min-h-11 rounded-lg bg-teal-900 px-3 py-2 font-semibold text-white disabled:opacity-50">Make Berry Juice (2 coastal brambleberries)</button>
                <button type="button" disabled={(state.inventory["food-fresh-orange-juice"] || 0) < 1} onClick={() => useBabyBottle("orange")} className="min-h-11 rounded-lg bg-orange-700 px-3 py-2 font-semibold text-white disabled:opacity-50">Fill with Fresh Orange Juice (1 prepared serving)</button>
                <button type="button" disabled={(state.inventory["fresh-water-serving"] || 0) < 1} onClick={() => useBabyBottle("water")} className="min-h-11 rounded-lg bg-sky-800 px-3 py-2 font-semibold text-white disabled:opacity-50">Fill with Fresh Water (1 Fresh Water Serving)</button>
              </div>}
            </div> : kitchenRewardOpen === "coffee" ? <div className="space-y-3">
              <p>Your coffee station is unlocked! Choose a coffee recipe in the cookbook. Brewing plays the new coffee sound after you prepare it.</p>
              <button type="button" onClick={() => { setKitchenRewardOpen(null); setCookbookOpen(true); }} className="min-h-11 w-full rounded-xl bg-teal-900 px-3 py-2 font-bold text-white">Open Coffee Recipes in Cookbook</button>
            </div> : kitchenRewardOpen === "mug" ? <div className="space-y-3">
              <p>Collect one seasonal marshmallow each day. The two shapes alternate during each season. Discover all eight to receive the Rainbow Marshmallow!</p>
              <p role="status">{state.notebookDiscovered[`kitchen-daily-marshmallow:${new Date().toLocaleDateString("en-CA")}`] ? "Today's marshmallow has been collected." : "Your seasonal marshmallow is ready."}</p>
              {(() => {
                const today = new Date().toLocaleDateString("en-CA");
                const shapes = ["pumpkin", "acorn", "snowflake", "snowball", "flower", "heart", "starfish", "seashell"];
                const saved = shapes.find(shape => state.notebookDiscovered[`kitchen-daily-marshmallow-shape:${today}:${shape}`]);
                const month = new Date().getMonth();
                const season = month >= 2 && month <= 4 ? ["flower", "heart"] : month >= 5 && month <= 7 ? ["starfish", "seashell"] : month >= 8 && month <= 10 ? ["pumpkin", "acorn"] : ["snowflake", "snowball"];
                const previous = Object.keys(state.notebookDiscovered).filter(key => key.startsWith("kitchen-daily-marshmallow:")).length;
                const shape = saved || season[(previous - (state.notebookDiscovered[`kitchen-daily-marshmallow:${today}`] ? 1 : 0)) % 2];
                const imageNames: Record<string, string> = { pumpkin: "Pumpkin", acorn: "Acorn", snowflake: "Snowflake", snowball: "Snowball", flower: "Flower", heart: "Heart", starfish: "Starfish", seashell: "Seashell" };
                const label = imageNames[shape] || "Pumpkin";
                return <div className="rounded-xl bg-amber-50 p-3 text-center text-amber-950">
                  <Image src={`/images/Marshmallow-${label}.png`} alt={`${label} shaped seasonal marshmallow`} width={200} height={200} unoptimized className="mx-auto h-36 w-36 object-contain" />
                  <p role="status" className="mt-2 font-semibold">Today's marshmallow shape: {label} {saved ? "— collected!" : "— ready to collect."}</p>
                </div>;
              })()}
              <button type="button" disabled={!!state.notebookDiscovered[`kitchen-daily-marshmallow:${new Date().toLocaleDateString("en-CA")}`]} onClick={() => claimKitchenReward("daily-marshmallow")} className="min-h-11 w-full rounded-xl bg-teal-900 px-3 py-2 font-bold text-white disabled:opacity-60">Collect Seasonal Marshmallow</button>
            </div> : kitchenRewardOpen === "soup" ? <div className="space-y-3">
              <p>Your soup pot is unlocked! Stir the bubbling pot for a small daily bonus, or prepare more soups in the cookbook.</p>
              <div className="relative mx-auto h-20 w-36 overflow-hidden rounded-xl bg-orange-100" aria-hidden="true">
                <style>{`@keyframes soupBubble { 0%,100% {transform:translateY(5px);opacity:.3} 50% {transform:translateY(-10px);opacity:1} } @keyframes soupStir {from {transform:rotate(-22deg)} to {transform:rotate(22deg)}}`}</style>
                <span className="absolute bottom-2 left-8 text-5xl">🍲</span>
                {soupStirring && <><span className="absolute left-12 top-2 text-xl" style={{animation:"soupBubble .6s ease-in-out infinite"}}>◦ ◦ ◦</span><span className="absolute left-20 top-1 text-3xl" style={{animation:"soupStir .35s ease-in-out infinite alternate",transformOrigin:"bottom center"}}>🥄</span></>}
              </div>
              <p role="status">{soupStirring ? "Stirring and bubbling soup…" : state.notebookDiscovered[`kitchen-daily-soup:${new Date().toLocaleDateString("en-CA")}`] ? "Today's stirring bonus collected." : "Ready to stir."}</p>
              <button type="button" disabled={soupStirring || !!state.notebookDiscovered[`kitchen-daily-soup:${new Date().toLocaleDateString("en-CA")}`]} onClick={() => { setSoupStirring(true); window.setTimeout(() => { claimKitchenReward("daily-soup"); setSoupStirring(false); }, 1800); }} className="min-h-11 w-full rounded-xl bg-orange-700 px-3 py-2 font-bold text-white disabled:opacity-60">{soupStirring ? "Stirring…" : "Stir Soup (+2 Sand Dollars)"}</button>
              <button type="button" onClick={() => { setKitchenRewardOpen(null); setCookbookOpen(true); }} className="min-h-11 w-full rounded-xl bg-teal-900 px-3 py-2 font-bold text-white">Open Soup Recipes</button>
            </div> : kitchenRewardOpen === "cooling" ? <div className="space-y-3">
              <p>Cooling baked treats is optional. Use your rack once each day to earn 2 Sand Dollars. Every third daily cooling session also earns a Baker's Bonus of two random baking ingredients: flour, eggs, cocoa powder, or vanilla. Baking works normally without the rack.</p>
              <button type="button" disabled={!!state.notebookDiscovered[`kitchen-daily-cooling:${new Date().toLocaleDateString("en-CA")}`]} onClick={() => claimKitchenReward("daily-cooling")} className="min-h-11 w-full rounded-xl bg-teal-900 px-3 py-2 font-bold text-white disabled:opacity-60">{state.notebookDiscovered[`kitchen-daily-cooling:${new Date().toLocaleDateString("en-CA")}`] ? "Cooling bonus collected today" : "Cool Baked Treats (+2 Sand Dollars)"}</button>
            </div> : kitchenRewardOpen === "pumpkin" ? <div className="space-y-3">
              <p>Choose one spice each day. Pumpkin Spice gives two servings during fall (September through November); all spices are available year-round.</p>
              <label htmlFor="kitchen-spice-choice" className="block font-semibold">Today's spice</label>
              <select id="kitchen-spice-choice" value={selectedSpice} onChange={e => setSelectedSpice(e.target.value as typeof selectedSpice)} disabled={!!state.notebookDiscovered[`kitchen-daily-pumpkin:${new Date().toLocaleDateString("en-CA")}`]} className="min-h-11 w-full rounded-xl border border-amber-700 bg-white p-2 text-slate-900">
                <option value="pumpkin-spice">Pumpkin Spice</option><option value="cinnamon">Cinnamon</option><option value="nutmeg">Nutmeg</option><option value="ginger-spice">Ginger</option><option value="cloves">Cloves</option>
              </select>
              <button type="button" disabled={!!state.notebookDiscovered[`kitchen-daily-pumpkin:${new Date().toLocaleDateString("en-CA")}`]} onClick={() => claimKitchenReward("daily-pumpkin", selectedSpice)} className="min-h-11 w-full rounded-xl bg-amber-800 px-3 py-2 font-bold text-white disabled:opacity-60">{state.notebookDiscovered[`kitchen-daily-pumpkin:${new Date().toLocaleDateString("en-CA")}`] ? "Spice collected today" : "Collect Selected Spice"}</button>
            </div> : <>
              <p>Collect three servings of crushed ice each day for future frozen recipes.</p>
              <button type="button" disabled={!!state.notebookDiscovered[`kitchen-daily-ice:${new Date().toLocaleDateString("en-CA")}`]} onClick={() => claimKitchenReward("daily-ice")} className="mt-3 min-h-11 w-full rounded-xl bg-teal-900 px-3 py-2 font-bold text-white disabled:opacity-60">{state.notebookDiscovered[`kitchen-daily-ice:${new Date().toLocaleDateString("en-CA")}`] ? "Ice collected today" : "Collect 3 Crushed Ice"}</button>
            </>}
            {kitchenRewardOpen === "baby" && onGoToNursery && <button type="button" onClick={() => { setKitchenRewardOpen(null); onGoToNursery(); }} className="mt-3 min-h-11 w-full rounded-xl bg-rose-800 px-3 py-2 font-bold text-white">Go to Cadence's Nursery</button>}
            <button type="button" onClick={() => setKitchenRewardOpen(null)} className="mt-3 min-h-11 w-full rounded-xl border border-teal-700 px-3 py-2 font-semibold">Close</button>
          </div>
        </div>
      )}
      {fridgeOpen && <KitchenRefrigerator onClose={closeFridge} />}
      {cookbookOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/75 p-3" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) closeCookbook(); }}>
          <div role="dialog" aria-modal="true" aria-labelledby="shoreline-cookbook-heading" className="flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-amber-50 shadow-2xl">
            <div className="flex shrink-0 justify-end border-b border-amber-200 p-3">
              <button type="button" onClick={closeCookbook} className="min-h-11 rounded-xl bg-teal-900 px-5 font-bold text-white focus-visible:outline focus-visible:outline-4 focus-visible:outline-yellow-400">Close Cookbook</button>
            </div>
            <div className="min-h-0 overflow-y-auto p-3">
              {cookbookSection === "menu" ? (
                <div className="space-y-3">
                  <h2 id="shoreline-cookbook-heading" className="font-serif text-2xl font-bold text-teal-950">📖 The Shoreline Cookbook</h2>
                  <p className="text-teal-900">Choose what you would like to explore.</p>
                  {([
                    ["recipes", "📖 Recipes", "Browse categories and prepare dishes"],
                    ["icecream", "🍨 Seashell Ice Cream Station", "Collect flavors, toppings, and make desserts"],
                    ["rewards", "🎁 Kitchen Collection Rewards", "View progress and claim unlocked rewards"],
                  ] as const).map(([section, title, description]) => (
                    <button key={section} type="button" onClick={() => setCookbookSection(section)} className="block w-full min-h-16 rounded-xl border border-amber-300 bg-white p-4 text-left text-teal-950 focus-visible:outline focus-visible:outline-4 focus-visible:outline-yellow-400">
                      <span className="block text-lg font-bold">{title}</span>
                      <span className="block text-sm">{description}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  <button type="button" onClick={() => setCookbookSection("menu")} className="min-h-11 rounded-xl border border-teal-700 bg-white px-4 py-2 font-semibold text-teal-950 focus-visible:outline focus-visible:outline-4 focus-visible:outline-yellow-400">← Back to Cookbook</button>
                  {cookbookSection === "recipes" && <ShorelineCookbook />}
                  {cookbookSection === "icecream" && <IceCreamStation />}
                  {cookbookSection === "rewards" && <KitchenRecipeRewards />}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      {notebookOpen && <Notebook onClose={() => setNotebookOpen(false)} />}
      {windChimeOpen && <WindChimeWorkshop onClose={closeWindChime} />}
      {picnicPackingOpen && <PicnicPacking onClose={closePicnicPacking} />}
      {candyCottageOpen && <CandyCottageStudio onClose={() => setCandyCottageOpen(false)} />}
      {cupcakeMatchingOpen && <CupcakeMatching onClose={closeCupcakeMatching} />}
      {seashellBakingOpen && <SeashellBakingChallenge onClose={closeSeashellBaking} />}
      {jewelryCounterOpen && <JewelryCounter onClose={closeJewelryCounter} />}
      {customSandArtOpen && <CustomSandArtStudio onClose={closeCustomSandArt} />}
      {olliInkOpen && <OlliInkStudio onClose={closeOlliInk} />}
      {shellPaintingOpen && <ShellPaintingStudio onClose={closeShellPainting} />}
    </div>
  );
}
