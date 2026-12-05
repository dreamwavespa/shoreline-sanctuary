"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ITEMS } from "@/lib/items";
import { KITCHEN_RECIPES } from "@/lib/recipes";
import { SMOOTHIE_RECIPES } from "@/lib/smoothie-recipes";
import { useGame } from "@/lib/store";
import { SPA_RECIPES } from "@/lib/spa-recipes";
import CrystalBowlTable, { CrystalBowlArt } from "./CrystalBowl";
import VillagerCard from "./VillagerCard";
import { RETREAT_POSTCARDS, RETREAT_PATTERN_SHELLS as shells, RETREAT_SHELL_PATTERN_KEY, readRetreatShellPattern } from "@/lib/retreat-postcards";
import { VILLAGERS } from "@/lib/villagers";
import SpaRecipeCounter from "./SpaRecipeCounter";

const button = "min-h-12 rounded-xl bg-teal-800 px-4 py-2 font-semibold text-white disabled:bg-slate-200 disabled:text-slate-600 focus-visible:outline focus-visible:outline-4 focus-visible:outline-amber-500";
const drinks = [
  ...KITCHEN_RECIPES.filter((recipe) => recipe.station === "Chilled Drinks"),
  ...SMOOTHIE_RECIPES,
];
const drinkColors: Record<string, string> = {
  "iced-berry-drink": "#b44979",
  "frozen-pineapple-drink": "#e8ba43",
  "frosted-coconut-drink": "#f5e9c8",
  "iced-mint-tea": "#80a260",
  "orange-float": "#ed963e",
  "fresh-orange-juice": "#ec7f25",
  "strawberry-banana": "#ed8ba0",
  "tropical-pineapple": "#f3c64e",
  "mixed-berry": "#994b80",
  "coastal-berry-mint": "#ab5f94",
};
const positions = [
  "Top left", "Top center", "Top right",
  "Middle left", "Center", "Middle right",
  "Bottom left", "Bottom center", "Bottom right",
];

type Area = "veranda" | "lounge" | "sand" | "spa" | "picnic";
const titles: Record<Area, string> = {
  veranda: "Island Retreat",
  lounge: "Shore Lounge",
  sand: "Seashell Patterns",
  spa: "Sea Glass Spa",
  picnic: "Seaside Picnic",
};

type Hotspot = {
  label: string;
  artwork?: ReactNode;
  left: number;
  top: number;
  width?: number;
  height?: number;
  action: () => void;
};

function RetreatScene({ spa, night, hotspots }: { spa?: boolean; night: boolean; hotspots: Hotspot[] }) {
  return (
    <div className="relative mx-auto max-w-[540px] overflow-hidden rounded-2xl bg-teal-900">
      <Image
        src={spa ? "/images/retreat/sea-glass-spa.webp" : "/images/retreat/veranda.webp"}
        alt={spa ? "Linnea rests on a stone ledge, with Jasmine on a cushion near the soaking basin." : "A lounge chair overlooks the sea. A sandy path leads to the shell spiral and the spa cottage."}
        width={768}
        height={1024}
        unoptimized
        className={`block h-auto w-full ${night ? "brightness-[.72]" : ""}`}
      />
      {hotspots.map(({ label, artwork, left, top, width = 29, height = 14, action }) => (
        <button
          key={label}
          type="button"
          aria-label={label}
          onClick={action}
          style={{ left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%` }}
          className="absolute grid min-h-11 min-w-11 -translate-x-1/2 -translate-y-1/2 touch-manipulation place-items-center rounded-xl bg-transparent hover:bg-white/10 focus-visible:outline focus-visible:outline-4 focus-visible:outline-amber-300"
        >
          {artwork}
        </button>
      ))}
    </div>
  );
}

export default function IslandRetreat({ night, onReturn, onMusicChange }: { night: boolean; onReturn: () => void; onMusicChange?: (track: string | null) => void }) {
  const { state, lastToast, play, markVillagerEncounter, unlockRetreatPostcard, shareRetreatPicnic, useCadenceBubbleBath, useSpaTreatment } = useGame();
  const [area, setArea] = useState<Area>("veranda");
  const [picnicServed, setPicnicServed] = useState(false);
  const packedBaskets = state.inventory["picnic-packed-keepsake"] || 0;
  const [waves, setWaves] = useState(true);
  const [music, setMusic] = useState(false);
  const [drink, setDrink] = useState("");
  const [servedDrinkId, setServedDrinkId] = useState("");
  const [sipsLeft, setSipsLeft] = useState(0);
  const servedDrink = drinks.find((item) => item.id === servedDrinkId);
  const [shell, setShell] = useState(shells[0]);
  const [position, setPosition] = useState(0);
  const [pattern, setPattern] = useState<(string | null)[]>(() => positions.map(() => null));
  const [spaMusic, setSpaMusic] = useState(true);
  const [spaStation, setSpaStation] = useState<"basin" | "counter" | "crystals" | "linnea" | null>(null);
  const [candleLit, setCandleLit] = useState(false);
  const [bubblesReady, setBubblesReady] = useState(false);
  const stationHeading = useRef<HTMLHeadingElement>(null);
  const [spongeWet, setSpongeWet] = useState(false);
  const [message, setMessage] = useState({ text: "", revision: 0 });
  const heading = useRef<HTMLHeadingElement>(null);
  const servedDrinkButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const saved = readRetreatShellPattern(localStorage);
    if (Array.isArray(saved) && saved.length === positions.length) {
      setPattern(saved.map((id) => typeof id === "string" && shells.includes(id) ? id : null));
    }
  }, []);

  const track = area === "spa" ? "seaGlassSpa" : "islandRetreat";
  useEffect(() => {
    onMusicChange?.(track);
  }, [onMusicChange, track]);

  useEffect(() => {
    if (spaStation) stationHeading.current?.focus();
  }, [spaStation]);

  useLayoutEffect(() => {
    const title = heading.current;
    const panel = title?.closest<HTMLElement>("[data-cove-dock-scroll]");
    title?.focus({ preventScroll: true });
    if (panel) panel.scrollTop = 0;
  }, [area]);

  useLayoutEffect(() => {
    if (!servedDrinkId) return;
    const glass = servedDrinkButton.current;
    const panel = glass?.closest<HTMLElement>("[data-cove-dock-scroll]");
    glass?.focus({ preventScroll: true });
    if (panel) panel.scrollTop = 0;
    if (glass && panel && glass.getBoundingClientRect().bottom > panel.getBoundingClientRect().bottom) {
      glass.scrollIntoView({ block: "nearest" });
    }
  }, [servedDrinkId]);

  const announce = (text: string) => setMessage((current) => ({ text, revision: current.revision + 1 }));

  const visit = (next: Area) => {
    announce("");
    setSpaStation(null);
    setPicnicServed(false);
    setArea(next);
  };

  const updatePattern = (id: string | null) => {
    setPattern((current) => current.map((entry, index) => index === position ? id : entry));
    if (id) play("shell", 0.35);
    announce(id ? `${ITEMS[id].name} placed at ${positions[position].toLowerCase()}.` : `${positions[position]} cleared.`);
  };

  const savePattern = () => {
    try {
      localStorage.setItem(RETREAT_SHELL_PATTERN_KEY, JSON.stringify(pattern));
      const found = pattern.some(Boolean) && unlockRetreatPostcard("shells-in-the-sand");
      announce(found
        ? "Your seashell pattern is saved. Shells in the Sand was added to the Lighthouse Library postcard album."
        : "Your seashell pattern is saved on this device.");
    } catch {
      announce("Your seashell pattern could not be saved on this device.");
    }
  };

  return (
    <section
      aria-labelledby="island-retreat-heading"
      data-retreat-waves={waves ? "on" : "off"}
      data-retreat-music={(area === "spa" ? spaMusic : music) ? "on" : "off"}
      className={`space-y-4 rounded-2xl p-4 sm:p-6 ${night ? "bg-slate-900 text-amber-50" : "bg-teal-50 text-slate-900"}`}
    >
      <h3 id="island-retreat-heading" ref={heading} tabIndex={-1} className="font-serif text-3xl font-bold focus:outline-none">{titles[area]}</h3>
      {area === "veranda" && <>
        <p>Tap the lounge chair, spa door, or sandy path.</p>
        <RetreatScene night={night} hotspots={[
          { label: "Have a drink by the shore", left: 26, top: 53, width: 39, height: 22, action: () => visit("lounge") },
          { label: "Make a seashell pattern", left: 51, top: 84, width: 45, height: 18, action: () => visit("sand") },
          { label: "Visit Sea Glass Spa", left: 83, top: 40, width: 31, height: 32, action: () => visit("spa") },
        ]} />
      </>}
      {area === "veranda" && <button type="button" className={button} onClick={() => visit("picnic")}>Visit Seaside Picnic</button>}
      {area === "picnic" && <>
        <RetreatScene night={night} hotspots={[]} />
        <p>Take a seat by the water and listen to the waves. Each picnic uses one Packed Picnic Basket from the Kitchen.</p>
        <p>Packed Picnic Baskets available: {packedBaskets}.</p>
        {!picnicServed ? (
          <button type="button" className={button} disabled={packedBaskets < 1} onClick={() => {
            const result = shareRetreatPicnic();
            if (!result) return;
            setPicnicServed(true);
            heading.current?.focus();
            play("craftSuccess");
            announce("You spread out the blanket and unpacked sandwiches, fruit, and sweets. " + (
              "postcard" in result
                ? "The Seaside Picnic postcard was added to the Lighthouse Library album."
                : ITEMS[result.treatId].name + " was added to your inventory."
            ));
          }}>Unpack one picnic basket</button>
        ) : <p>The blanket is laid out with sandwiches, fresh fruit, sweets, and a little bunch of flowers.</p>}
        {packedBaskets < 1 && !picnicServed && <p>Pack a basket at the Kitchen picnic table before your next visit.</p>}
      </>}
      {area === "lounge" && <>
        <p>Settle into a chair by the water. Your welcome drink is complimentary.</p>
        <div className="relative mx-auto max-w-[540px] overflow-hidden rounded-2xl bg-teal-900">
          <Image src="/images/retreat/shore-lounge.png" alt="A cushioned wicker chair and side table overlook the sea."
            width={1086} height={1448} unoptimized className={`block h-auto w-full ${night ? "brightness-[.72]" : ""}`} />
          {servedDrink && <button ref={servedDrinkButton} type="button"
            aria-label={sipsLeft > 0 ? `Sip your ${servedDrink.name}` : `Empty glass, ${servedDrink.name} finished`}
            aria-disabled={sipsLeft === 0}
            className="absolute flex min-h-11 w-[20%] -translate-x-1/2 items-end justify-center rounded-lg touch-manipulation focus-visible:outline focus-visible:outline-4 focus-visible:outline-amber-400"
            style={{ left: "67.5%", bottom: "45%", height: "19%" }}
            onClick={() => {
              if (!sipsLeft) return;
              setSipsLeft((remaining) => Math.max(0, remaining - 1));
              announce(sipsLeft === 1 ? `You finish your ${servedDrink.name}.` : `You take a sip of your ${servedDrink.name} as the waves roll in.`);
            }}>
            <span aria-hidden="true" className="relative block h-[60%] w-[52%] rounded-b-[25%] rounded-t-[8%] border-2 border-white/90 bg-white/25 shadow-md">
              <span className="absolute bottom-0 left-0 right-0 rounded-b-[25%] transition-[height] motion-reduce:transition-none"
                style={{ height: `${sipsLeft * 27}%`, backgroundColor: drinkColors[servedDrink.id] ?? "#e1b97e" }} />
            </span>
          </button>}
        </div>
        {servedDrink ? <p className="font-semibold">{sipsLeft ? `${servedDrink.name} is on the side table.` : `You finished your ${servedDrink.name}.`}</p> : <div className="space-y-3">
          <label className="block space-y-1">
            <span className="block font-semibold">Choose a welcome drink</span>
            <select value={drink} onChange={(event) => setDrink(event.target.value)} className="min-h-12 max-w-full rounded-lg border border-teal-700 bg-white px-3 text-slate-900">
              <option value="">Choose a drink</option>
              {drinks.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </label>
          <button type="button" className={button} disabled={!drink} onClick={() => {
            const selected = drinks.find((item) => item.id === drink);
            if (!selected || servedDrink) return;
            if (unlockRetreatPostcard("a-seat-by-the-sea")) {
              announce(`${RETREAT_POSTCARDS["a-seat-by-the-sea"].title} was added to the Lighthouse Library postcard album.`);
            }
            setServedDrinkId(selected.id);
            setSipsLeft(3);
            play("teaPouring", 0.35);
          }}>Serve my drink</button>
        </div>}
        <fieldset className="flex flex-wrap gap-x-6 gap-y-2">
          <legend className="mb-2 font-semibold">Shore lounge sounds</legend>
          <label className="flex min-h-12 items-center gap-2"><input type="checkbox" checked={waves} onChange={(event) => setWaves(event.target.checked)} /> Waves</label>
          <label className="flex min-h-12 items-center gap-2"><input type="checkbox" checked={music} onChange={(event) => setMusic(event.target.checked)} /> Soft music</label>
        </fieldset>
      </>}
      {area === "sand" && <>
        <p>Choose a shell and a spot in the sand. You can replace or clear any spot and save your arrangement to revisit.</p>
        <ol aria-label="Current seashell pattern" className="grid grid-cols-3 gap-1 rounded-2xl bg-amber-200 p-2 text-center text-amber-950 sm:gap-2">
          {positions.map((label, index) => {
            const id = pattern[index];
            return <li key={label} className="min-w-0 rounded-lg bg-amber-50/50 p-1 text-xs sm:p-2 sm:text-sm">
              {id && <Image src={ITEMS[id].icon} alt="" width={48} height={48} unoptimized className="mx-auto object-contain" />}
              <span className="block">{label}</span><span className="block font-semibold">{id ? ITEMS[id].name : "Empty"}</span>
            </li>;
          })}
        </ol>
        <div className="flex flex-wrap gap-3 text-slate-900">
          <label className="rounded-lg bg-white p-2"><span className="mr-2">Shell</span><select value={shell} onChange={(event) => setShell(event.target.value)} className="min-h-10">
            {shells.map((id) => <option key={id} value={id}>{ITEMS[id].name}</option>)}
          </select></label>
          <label className="rounded-lg bg-white p-2"><span className="mr-2">Spot</span><select value={position} onChange={(event) => setPosition(Number(event.target.value))} className="min-h-10">
            {positions.map((label, index) => <option key={label} value={index}>{label}</option>)}
          </select></label>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={button} onClick={() => updatePattern(shell)}>Place shell</button>
          <button type="button" className={button} disabled={!pattern[position]} onClick={() => updatePattern(null)}>Clear this spot</button>
          <button type="button" className={button} onClick={savePattern}>Save pattern</button>
        </div>
      </>}
      {area === "spa" && <>
        <p>Tap Linnea, Jasmine, the basin, the crystal bowl, or the bottles on the side table.</p>
        <RetreatScene spa night={night} hotspots={[
          { label: "Talk to Linnea", left: 23, top: 36, width: 40, height: 28, action: () => {
            markVillagerEncounter("linnea");
            if (spaStation === "linnea") stationHeading.current?.focus();
            else setSpaStation("linnea");
          } },
          { label: "Greet Jasmine", left: 73, top: 43, width: 33, height: 24, action: () => announce(night ? "Jasmine is curled up on her cushion. She gives a sleepy sigh." : "Jasmine’s pearl collar jingles as she pads over to greet you.") },
          { label: "Open the soaking basin", left: 52, top: 70, width: 62, height: 22, action: () => {
            if (spaStation === "basin") stationHeading.current?.focus();
            else setSpaStation("basin");
          } },
          { label: "Open the crystal table", left: 24, top: 88, width: 23, height: 13, artwork: (
            <div className="pointer-events-none w-[88%]">
              <CrystalBowlArt bowl={state.crystalBowl ?? { style: "seafoam", slots: ["tumbled-stone-amethyst", "tumbled-stone-clear-quartz", null] }} />
            </div>
          ), action: () => {
            if (spaStation === "crystals") stationHeading.current?.focus();
            else setSpaStation("crystals");
          } },
          { label: "Open the spa recipe counter", left: 91, top: 60, width: 16, height: 13, artwork: (
            <span aria-hidden="true" className="pointer-events-none flex h-[64%] w-[75%] items-end justify-center gap-[5%] drop-shadow-md">
              <span className="relative h-[70%] w-[34%] rounded-b-[24%] rounded-t-[40%] border border-white/65 bg-gradient-to-br from-teal-50 via-teal-300 to-teal-700 before:absolute before:-top-[20%] before:left-[24%] before:h-[24%] before:w-[52%] before:rounded-sm before:bg-amber-200 before:content-['']" />
              <span className="relative h-[53%] w-[37%] rounded-b-[22%] rounded-t-[40%] border border-white/65 bg-gradient-to-br from-rose-50 via-purple-200 to-purple-500 before:absolute before:-top-[24%] before:left-[24%] before:h-[28%] before:w-[52%] before:rounded-sm before:bg-amber-200 before:content-['']" />
            </span>
          ), action: () => {
            if (spaStation === "counter") stationHeading.current?.focus();
            else setSpaStation("counter");
          } },
        ]} />
        <label className="flex min-h-12 items-center gap-2"><input type="checkbox" checked={spaMusic} onChange={(event) => setSpaMusic(event.target.checked)} /> Spa music</label>
        {spaStation === "linnea" && <section aria-labelledby="linnea-heading" className="space-y-3">
          <h4 id="linnea-heading" ref={stationHeading} tabIndex={-1} className="text-lg font-bold">Visit Linnea</h4>
          <p>“Welcome to Sea Glass Spa. I’m Linnea, and that’s Jasmine. She’ll say hello as soon as she decides whether you’re sitting in her favorite chair.”</p>
          <VillagerCard villager={VILLAGERS.linnea} initiallyExpanded section="gifts" />
          <p role="status" aria-atomic="true">{lastToast?.startsWith("Linnea ") ? lastToast : ""}</p>
        </section>}
        {spaStation === "crystals" && <section aria-labelledby="crystal-table-heading" className="space-y-3">
          <h4 id="crystal-table-heading" ref={stationHeading} tabIndex={-1} className="text-lg font-bold">Crystal Table</h4>
          <CrystalBowlTable button={button} />
        </section>}
        {spaStation === "counter" && <section aria-labelledby="spa-counter-heading" className="space-y-3">
          <h4 id="spa-counter-heading" ref={stationHeading} tabIndex={-1} className="text-lg font-bold">Spa recipe counter</h4>
          <SpaRecipeCounter onCraft={announce} button={`${button} aria-disabled:bg-slate-200 aria-disabled:text-slate-700`} />
          {!!state.inventory["spa-vanilla-flower-candle"] && <button type="button" className={button} aria-pressed={candleLit} onClick={() => {
            if (!candleLit) play("candleLight", 0.5);
            setCandleLit(!candleLit);
            announce(candleLit ? "You put out the Vanilla Flower Candle." : "The Vanilla Flower Candle casts a warm glow over the counter.");
          }}>Light Vanilla Flower Candle</button>}
        </section>}
        {spaStation === "basin" && <section aria-labelledby="retreat-basin-heading" className="space-y-3">
        <h4 id="retreat-basin-heading" ref={stationHeading} tabIndex={-1} className="text-lg font-bold">Warm soaking basin</h4>
        <p>Linnea has a sponge you can try. If you’ve found a Sea-Foam Sponge, you can use your own here.</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={button} onClick={() => {
            setSpongeWet(true);
            play("oceanWaterSplash", 0.2);
            announce(state.inventory["sea-foam-sponges"] ? "Your sea sponge soaks up the warm water." : "Linnea’s sea sponge soaks up the warm water.");
          }}>Dip sea sponge</button>
          <button type="button" className={button} disabled={!spongeWet} onClick={() => {
            setSpongeWet(false);
            play("spaSpongeSqueeze", 0.75);
            announce("Warm water drips from the sponge back into the basin.");
          }}>Squeeze sea sponge</button>
          <button type="button" className={button} disabled={!state.inventory["cadence-rose-milk-bubble-bath"]} onClick={() => {
            if (!useCadenceBubbleBath()) return;
            play("oceanWaterSplash", 0.25);
            setBubblesReady(true);
            announce("Rose Milk Bubble Bath foams across the surface of the basin.");
          }}>Use Rose Milk Bubble Bath</button>
          {bubblesReady && <button type="button" className={button} onClick={() => {
            play("spaBubblesPop", 0.65);
            announce("A cluster of soap bubbles pops against the edge of the basin.");
          }}>Pop soap bubbles</button>}
        </div>
        {SPA_RECIPES.map((recipe) => "useLabel" in recipe && !!state.inventory[recipe.id] && (
          <button type="button" key={recipe.id} className={`${button} mr-2`} onClick={() => {
            if (!useSpaTreatment(recipe.id)) return;
            if (recipe.id === "spa-coconut-seashell-soap") setBubblesReady(true);
            play(recipe.sound, 0.32);
            announce(recipe.useMessage);
            if ((state.inventory[recipe.id] || 0) === 1) stationHeading.current?.focus();
          }}>{recipe.useLabel}</button>
        ))}
        {!state.inventory["cadence-rose-milk-bubble-bath"] && <p>Bring a serving of Rose Milk Bubble Bath to add it to the basin.</p>}
        </section>}
      </>}
      <p role="status" aria-atomic="true"><span key={message.revision}>{message.text}</span></p>
      {area === "veranda" ? <button type="button" className={button} onClick={() => {
        if (night) unlockRetreatPostcard("the-moonlight-crossing");
        onReturn();
      }}>Sail back to the Cove Dock</button> : <button type="button" className={button} onClick={() => visit("veranda")}>Return to the veranda</button>}
    </section>
  );
}
