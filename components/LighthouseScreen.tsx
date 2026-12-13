"use client";

import NewYearKeepsake from "./NewYearKeepsake";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { MARSHMALLOW_TREAT_COOLDOWN_MS, useGame } from "@/lib/store";
import { availableSnowflakeStockings, HANDMADE_SNOWFLAKE_STOCKING, lighthouseStockingStatus } from "@/lib/christmas-stocking";
import { shorelineDayKey } from "@/lib/shoreline-day";
import { SCENES } from "@/lib/media";
import LighthouseLibrary from "./LighthouseLibrary";
import LighthouseLookout from "./LighthouseLookout";
import WeatherStation from "./WeatherStation";
import { OldKeepersLetter } from "./CoveTimeCapsule";
import MarshmallowCarePanel from "./MarshmallowCarePanel";
import MaeveFriendship from "./MaeveFriendship";

function LighthouseStockingGift() {
  const { state, lighthouseStockingAction } = useGame();
  const [today, setToday] = useState(() => shorelineDayKey());
  const headingRef = useRef<HTMLHeadingElement>(null);
  const handleGift = (action: "leave" | "collect") => {
    if (lighthouseStockingAction(action)) headingRef.current?.focus();
  };
  useEffect(() => {
    const timer = window.setInterval(() => setToday(shorelineDayKey()), 60000);
    return () => window.clearInterval(timer);
  }, []);
  const gift = lighthouseStockingStatus(state.crafted, today);
  const available = availableSnowflakeStockings(state.inventory[HANDMADE_SNOWFLAKE_STOCKING] || 0);
  if (!gift.left && !(state.inventory[HANDMADE_SNOWFLAKE_STOCKING] > 0)) return null;

  return <section aria-labelledby="lighthouse-stocking-title" className="my-3 rounded-xl bg-white p-4">
    <h3 id="lighthouse-stocking-title" ref={headingRef} tabIndex={-1} className="font-bold text-teal-950">A Stocking for Maeve</h3>
    {gift.received ? <>
      <p className="mt-2">“Thank you for the beautiful stocking. I tucked a little shell charm beside the teapot for you. Happy Christmas! With love, Maeve.”</p>
      <p className="mt-2" role="status">Snowflake Shell Charm added to your inventory.</p>
    </> : gift.ready ? <>
      <p className="mt-2">Maeve left a thank-you note and a small parcel beside the teapot.</p>
      <button type="button" className="mt-2 min-h-11 rounded-lg bg-teal-800 px-3 text-white" onClick={() => handleGift("collect")}>Read Maeve’s note and collect the charm</button>
    </> : gift.left ? (
      <p className="mt-2" role="status">Your stocking is waiting beside Maeve’s teapot. Come back after 6 a.m. the next Shoreline day.</p>
    ) : <>
      <p className="mt-2">Leave a handmade Fluffy Snowflake Stocking beside Maeve’s teapot as a surprise.</p>
      {available > 0 ? <button type="button" className="mt-2 min-h-11 rounded-lg bg-teal-800 px-3 text-white" onClick={() => handleGift("leave")}>Gift one handmade stocking to Maeve</button>
        : <p className="mt-2">Your handmade stockings are on display. Take one down or sew another to give to Maeve.</p>}
    </>}
  </section>;
}

const SIGHTINGS = [
  { emoji: "⛵", text: "A distant sailboat, cutting a lazy line across the horizon." },
  { emoji: "🐋", text: "A pod of whales, blowing plumes of white spray into the air." },
  { emoji: "🌫️", text: "A gentle evening fog is rolling in — the tides will shift soon." },
  { emoji: "🌊", text: "Calm seas as far as you can see. Just the wind and the waves." },
  { emoji: "⚓", text: "Something glints on a distant reef... worth investigating one day." },
];

interface Constellation {
  id: string;
  name: string;
  emoji: string;
  description: string;
  panMin: number;
  panMax: number;
  freq: number;
  type: OscillatorType;
}

const CONSTELLATIONS: Constellation[] = [
  { id: "the-anchor", name: "The Anchor", emoji: "⚓", description: "Four bright stars in the shape of a ship's anchor, low on the horizon.", panMin: -1, panMax: -0.5, freq: 392, type: "sine" },
  { id: "the-nautilus", name: "The Nautilus", emoji: "🐚", description: "A gentle spiral of stars, coiling like a shell.", panMin: -0.5, panMax: 0, freq: 523, type: "triangle" },
  { id: "the-lighthouse", name: "The Lighthouse Keeper", emoji: "🗼️", description: "A tall column of stars topped with one brilliant point of light.", panMin: 0, panMax: 0.5, freq: 659, type: "square" },
  { id: "the-whale", name: "The Great Whale", emoji: "🐋", description: "A long, gentle curve of stars arcing across the sky like a breaching whale.", panMin: 0.5, panMax: 1, freq: 784, type: "sawtooth" },
];

// Coordinates are percentages within the square constellation overlay.
const constellationPoints: Record<string, readonly (readonly [number, number])[]> = {
  "the-anchor": [[16, 57], [48, 77], [81, 57], [48, 24]],
  "the-nautilus": [[71, 74], [40, 81], [19, 59], [24, 33], [49, 19], [72, 32], [77, 53], [61, 65], [43, 58], [43, 43], [56, 40]],
  "the-lighthouse": [[26, 78], [34, 47], [47, 37], [50, 16], [57, 37], [67, 47], [75, 78], [26, 78]],
  "the-whale": [[12, 60], [28, 44], [46, 39], [63, 48], [77, 62], [88, 49], [91, 68], [77, 62], [56, 73], [34, 72], [12, 60]],
};

function ConstellationSky({ pan, constellation }: { pan: number; constellation: Constellation | null }) {
  const points = constellation ? constellationPoints[constellation.id] : [];
  const edges = constellation?.id === "the-anchor" ? [[0, 1], [1, 2], [1, 3]] : points.slice(1).map((_, i) => [i, i + 1]);
  return (
    <div aria-hidden="true" className="relative mb-4 aspect-[3/2] overflow-hidden rounded-2xl bg-slate-950 ring-2 ring-amber-200">
      <div className="absolute inset-0 bg-no-repeat motion-safe:transition-[background-position] motion-safe:duration-300"
        style={{ backgroundImage: "url('/images/Lighthouse/lookout.webp')", backgroundSize: "145% 265%", backgroundPosition: `${(pan + 1) * 50}% 82%` }} />
      <div className="absolute inset-0 bg-slate-950/15" />
      {constellation && <div key={constellation.id} className="absolute left-1/2 top-[44%] aspect-square h-[86%] -translate-x-1/2 -translate-y-1/2">
        {edges.map(([from, to]) => {
          const [x, y] = points[from];
          const [targetX, targetY] = points[to];
          return <span key={`${from}-${to}`} className="absolute h-px origin-left bg-sky-200/90 shadow-[0_0_6px_#7dd3fc]"
            style={{ left: `${x}%`, top: `${y}%`, width: `${Math.hypot(targetX - x, targetY - y)}%`, transform: `rotate(${Math.atan2(targetY - y, targetX - x)}rad)` }} />;
        })}
        {points.map(([x, y], i) => <span key={i} className="absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-50 shadow-[0_0_10px_3px_#7dd3fc]"
          style={{ left: `${x}%`, top: `${y}%` }} />)}
      </div>}
      {!constellation && <div className="absolute left-1/2 top-[44%] h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-sky-100/70" />}
    </div>
  );
}

const MARSHMALLOW_REACTIONS = [
  "Marshmallow leans into your hand and gives a tiny purr.",
  "Marshmallow closes his eyes and makes happy biscuits with his paws.",
  "Marshmallow bumps your hand with his forehead for another scratch.",
  "Marshmallow's tail curls around your wrist while he purrs.",
  "Marshmallow rolls onto his side and looks completely content.",
];

const MARSHMALLOW_ORDINARY_GIFTS = [
  { id: "shell-scallop", name: "Scallop Shell" },
  { id: "glass-white", name: "White Sea Glass" },
  { id: "glass-teal", name: "Teal Sea Glass" },
  { id: "ribbon", name: "Ribbon" },
];

const MARSHMALLOW_RARE_GIFTS = [
  { id: "moonstone-moon", name: "Moonstone Moon" },
  { id: "pearl-rainbow", name: "Rainbow Pearl" },
  { id: "glass-aquamarine-glow", name: "Glowing Aquamarine Sea Glass" },
  { id: "marshmallow-pearl", name: "Marshmallow Pearl" },
  { id: "mini-marshmallows", name: "Bag of Mini Marshmallows" },
  { id: "cats-eye-marble", name: "Cat's-Eye Marble" },
];

const MARSHMALLOW_MEOWS = [
  "/audio/Marshmallow/marshmallow-meow-1.mp3",
  "/audio/Marshmallow/meow1.mp3",
  "/audio/Marshmallow/meow2.mp3",
  "/audio/Marshmallow/meow3.mp3",
  "/audio/Marshmallow/meow4.mp3",
  "/audio/Marshmallow/meow5.mp3",
];
const MARSHMALLOW_SHORT_PURR = "/audio/Marshmallow/marshmallow-purr-short.mp3";
const MARSHMALLOW_COZY_PURR = "/audio/Marshmallow/marshmallow-purr-cozy.mp3";

function getMarshmallowRelationship(scratches: number) {
  if (scratches >= 25) return { name: "Lighthouse Best Friend", next: null };
  if (scratches >= 12) return { name: "Trusted Friend", next: 25 };
  if (scratches >= 5) return { name: "Friendly", next: 12 };
  return { name: "Getting Acquainted", next: 5 };
}

function MarshmallowCard() {
  const { state, scratchMarshmallow, giftMarshmallow, collectItem, giveMarshmallowFluffyBed, restMarshmallowInBed } = useGame();
  const treats = state.inventory["food-campfire-marshmallow"] || 0;
  const fluffyBeds = state.inventory["furniture-fluffy-cat-bed"] || 0;
  const clamshellBeds = state.inventory["furniture-clamshell-cat-bed"] || 0;
  const effectiveBed = state.marshmallowBed === "fluffy" && clamshellBeds > 0 ? "clamshell" : state.marshmallowBed;
  const [reactionIndex, setReactionIndex] = useState(-1);
  const [giftMessage, setGiftMessage] = useState("");
  const [bedMessage, setBedMessage] = useState("");
  const [now, setNow] = useState<number | null>(null);
  const remainingMs = now === null ? 0 : Math.max(0, state.marshmallowLastGiftAt + MARSHMALLOW_TREAT_COOLDOWN_MS - now);
  const remainingMinutes = Math.ceil(remainingMs / 60_000);
  const treatReady = now !== null && remainingMs === 0;
  const relationship = getMarshmallowRelationship(state.marshmallowScratchCount);
  const reaction = bedMessage || giftMessage || (reactionIndex < 0 ? "Curled up by the lantern room window." : MARSHMALLOW_REACTIONS[reactionIndex]);

  useEffect(() => {
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 15_000);
    return () => window.clearInterval(timer);
  }, []);

  const playCatSound = (src: string, volume = 0.75) => {
    try {
      window.dispatchEvent(new Event("shoreline:audio-interaction"));
      const audio = new Audio(src);
      audio.volume = Math.max(0, Math.min(1, volume * state.audio.master));
      void audio.play().catch(() => {});
    } catch {}
  };

  const randomMeow = () => MARSHMALLOW_MEOWS[Math.floor(Math.random() * MARSHMALLOW_MEOWS.length)];

  const maybeFindGift = (nextCount: number) => {
    if (nextCount < 5 || nextCount % 5 !== 0) return;
    const today = new Date().toLocaleDateString("en-CA");
    const key = "shoreline-marshmallow-found-gift-date";
    try {
      if (window.localStorage.getItem(key) === today) return;
      const rareEligible = nextCount >= 12;
      const useRare = rareEligible && Math.random() < 0.2;
      const pool = useRare ? MARSHMALLOW_RARE_GIFTS : MARSHMALLOW_ORDINARY_GIFTS;
      const gift = pool[Math.floor(Math.random() * pool.length)];
      collectItem(gift.id, { silent: true });
      window.localStorage.setItem(key, today);
      setGiftMessage(useRare
        ? `Marshmallow trots back proudly with a ${gift.name} and places the rare treasure at your feet!`
        : `Marshmallow trots back with a ${gift.name} in his mouth and drops it at your feet. A present for you!`);
    } catch {}
  };

  const handleScratch = () => {
    const nextCount = state.marshmallowScratchCount + 1;
    scratchMarshmallow();
    setBedMessage("");
    setGiftMessage("");
    setReactionIndex((current) => (current + 1) % MARSHMALLOW_REACTIONS.length);
    maybeFindGift(nextCount);
    Math.random() < 0.5 ? playCatSound(randomMeow(), 0.72) : playCatSound(MARSHMALLOW_SHORT_PURR, 0.64);
  };

  const handleTreat = () => {
    if (!giftMarshmallow()) return;
    playCatSound(randomMeow(), 0.72);
    window.setTimeout(() => playCatSound(MARSHMALLOW_COZY_PURR, 0.62), 650);
  };

  const handleGiveBed = () => {
    if (giveMarshmallowFluffyBed()) {
      setGiftMessage("");
      setBedMessage("Marshmallow circles the fluffy bed, kneads it twice, and curls up with a happy purr. 💕");
      playCatSound(MARSHMALLOW_COZY_PURR, 0.62);
    }
  };

  const handleClaimBed = () => {
    collectItem("furniture-fluffy-cat-bed", { silent: true });
    setGiftMessage("");
    setBedMessage("Sheldon has dropped off a fluffy cat bed for Marshmallow. It's now in your inventory. 🛏️");
  };

  const handleRest = () => {
    setGiftMessage("");
    if (effectiveBed === "clamshell") {
      setBedMessage("Marshmallow settles into his clamshell bed and tucks his paws beneath him. 🐚🐈");
      playCatSound(MARSHMALLOW_COZY_PURR, 0.6);
      return;
    }
    if (restMarshmallowInBed()) {
      setBedMessage("Marshmallow curls into his fluffy bed and starts purring softly. 🐈💤");
      playCatSound(MARSHMALLOW_COZY_PURR, 0.6);
    }
  };

  return (
    <div className="rounded-2xl bg-white/90 p-5 shadow-md ring-1 ring-rose-200">
      <div className="flex items-center gap-3 mb-3">
        <div className="relative w-16 h-16 shrink-0 rounded-xl overflow-hidden">
          <Image src={SCENES.petBed} alt="Marshmallow the Lighthouse Cat" fill unoptimized className="object-cover" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-rose-900">Marshmallow the Lighthouse Cat</h2>
          <p className="text-sm font-semibold text-rose-800">Relationship: {relationship.name}</p>
          <p className="text-sm text-rose-700" role="status" aria-live="polite">{reaction}</p>
        </div>
      </div>
      <div className="mb-3 rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-800">
        <p>Spend time with Marshmallow and your friendship will grow naturally.</p>
        {relationship.next === null && <p className="mt-1">Marshmallow trusts you completely. 💕</p>}
        <p className="mt-1">As Marshmallow grows more comfortable with you, he may occasionally bring you something he found.</p>
      </div>
      <div className="flex gap-2">
        <button type="button" onClick={handleScratch} className="flex-1 py-2.5 rounded-xl font-semibold text-white bg-rose-500 active:bg-rose-600 shadow text-sm">🖐️ Pet Marshmallow</button>
        <button type="button" disabled={treats < 1 || !treatReady} onClick={handleTreat} className="flex-1 py-2.5 rounded-xl font-semibold text-white disabled:bg-rose-200 disabled:text-rose-500 bg-rose-700 active:bg-rose-800 shadow text-sm">
          {now === null ? "Checking Treat Time…" : !treatReady ? `Full · Ready in about ${remainingMinutes} min` : treats < 1 ? "No Marshmallow Treats" : `🍡 Give Treat (${treats})`}
        </button>
      </div>
      <div className="mt-3 rounded-xl bg-amber-50 px-3 py-3 text-sm text-amber-900 ring-1 ring-amber-200">
        <p className="font-semibold">Marshmallow's bed: {effectiveBed === "none" ? "No bed yet" : effectiveBed === "clamshell" ? "Clamshell bed" : "Fluffy bed"}</p>
        {effectiveBed === "clamshell" && state.marshmallowBed === "fluffy" && <p className="mt-1 text-xs text-amber-800">Sheldon's Sunday clamshell bed is now Marshmallow's upgraded bed.</p>}
        {state.marshmallowBed === "none" ? (
          fluffyBeds > 0 ? (
            <button type="button" onClick={handleGiveBed} className="mt-2 w-full rounded-lg bg-amber-700 py-2 font-semibold text-white active:bg-amber-800">🛏️ Give Fluffy Bed ({fluffyBeds})</button>
          ) : (
            <button type="button" onClick={handleClaimBed} className="mt-2 w-full rounded-lg bg-amber-700 py-2 font-semibold text-white active:bg-amber-800">📦 Accept Sheldon's Fluffy Bed Delivery</button>
          )
        ) : (
          <button type="button" onClick={handleRest} className="mt-2 w-full rounded-lg bg-amber-700 py-2 font-semibold text-white active:bg-amber-800">💤 Let Marshmallow Rest</button>
        )}
      </div>
      <div className="mt-3 text-center text-xs text-rose-700">
        {state.marshmallowGifted && <p>First marshmallow gift remembered ✓</p>}
        <p>{now === null ? "Checking when Marshmallow will be ready." : treatReady ? "Marshmallow is ready for another treat." : `Marshmallow is full. Another treat in about ${remainingMinutes} minute${remainingMinutes === 1 ? "" : "s"}.`}</p>
      </div>
    </div>
  );
}

export default function LighthouseScreen() {
  const { state, addFoundConstellation } = useGame();
  const [pan, setPan] = useState(0);
  const [sighting, setSighting] = useState<{ emoji: string; text: string } | null>(null);
  const [foundThisScan, setFoundThisScan] = useState<Constellation | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const lookoutButtonRef = useRef<HTMLButtonElement>(null);
  const [lookoutOpen, setLookoutOpen] = useState(false);

  const playBlip = (panValue: number, freq = 660, type: OscillatorType = "sine") => {
    try {
      if (!ctxRef.current) {
        const Ctx = window.AudioContext || (window as any).webkitAudioContext;
        ctxRef.current = new Ctx();
      }
      const ctx = ctxRef.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const panner = ctx.createStereoPanner();
      osc.frequency.value = freq;
      osc.type = type;
      panner.pan.value = Math.max(-1, Math.min(1, panValue));
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.3, ctx.currentTime + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.6);
      osc.connect(gain).connect(panner).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.65);
    } catch {}
  };

  const panView = (step: number) => {
    setPan((current) => Math.max(-1, Math.min(1, +(current + step).toFixed(2))));
    setFoundThisScan(null);
    setSighting(null);
  };

  const scan = () => {
    const match = CONSTELLATIONS.find((c) => pan >= c.panMin && pan <= c.panMax);
    if (match) {
      playBlip(pan, match.freq, match.type);
      setFoundThisScan(match);
      addFoundConstellation(match.id);
      setSighting(null);
    } else {
      playBlip(pan);
      setFoundThisScan(null);
      setSighting(SIGHTINGS[Math.floor(Math.random() * SIGHTINGS.length)]);
    }
  };

  const foundCount = state.foundConstellations.length;
  const closeLookout = () => {
    setLookoutOpen(false);
    window.setTimeout(() => lookoutButtonRef.current?.focus(), 0);
  };

  const [floor, setFloor] = useState<"downstairs" | "upstairs" | "library">("downstairs");
  const [activity, setActivity] = useState<"maeve" | "marshmallow" | "weather" | "binoculars" | null>(null);
  const [isNight, setIsNight] = useState(false);
  const activityTriggerRef = useRef<HTMLButtonElement | null>(null);
  const activityHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const floorHeadingRef = useRef<HTMLHeadingElement | null>(null);
  useEffect(() => {
    const update = () => {
      const hour = Number(new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", hour: "numeric", hourCycle: "h23" }).format(new Date()));
      setIsNight(hour >= 19 || hour < 6);
    };
    update();
    const timer = window.setInterval(update, 60000);
    return () => window.clearInterval(timer);
  }, []);
  useEffect(() => { floorHeadingRef.current?.focus(); }, [floor]);
  useEffect(() => { if (activity) activityHeadingRef.current?.focus(); }, [activity]);
  const openActivity = (name: "maeve" | "marshmallow" | "weather" | "binoculars", trigger: HTMLButtonElement) => {
    activityTriggerRef.current = trigger;
    setActivity(name);
  };
  const closeActivity = () => {
    setActivity(null);
    window.setTimeout(() => activityTriggerRef.current?.focus(), 0);
  };
  useEffect(() => {
    if (!activity && !lookoutOpen) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape" && activity) closeActivity(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activity, lookoutOpen]);
  if (!state.chestOpened && !state.weatherStationUnlocked) {
    return (
      <div className="h-full overflow-y-auto pb-24 px-4 pt-4 bg-[#fbf3e3] flex items-center justify-center">
        <div className="rounded-2xl bg-white/90 p-6 shadow-md ring-1 ring-amber-200 text-center max-w-sm">
          <p className="text-3xl mb-2">🗺️</p>
          <p className="font-semibold text-amber-900 mb-1">The cliff path is still overgrown</p>
          <p className="text-sm text-amber-700">Return Maeve&apos;s missing kettle or open the locked chest on the Hidden Beach to reveal the way up to the lighthouse.</p>
        </div>
      </div>
    );
  }

  if (floor === "library") {
    return <LighthouseLibrary isNight={isNight} onBack={() => setFloor("downstairs")} />;
  }

  const hotspot = (label: string, left: string, top: string, width: string, height: string, onClick: (button: HTMLButtonElement) => void) => (
    <button type="button" aria-label={label} title={label}
      className="absolute rounded-xl border-2 border-transparent focus-visible:border-amber-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      style={{ left, top, width, height }} onClick={(event) => onClick(event.currentTarget)}>
      <span className="sr-only">{label}</span>
    </button>
  );
  const goFloor = (next: "downstairs" | "upstairs" | "library") => { setFloor(next); setActivity(null); };
  const image = floor === "downstairs"
    ? (isNight ? "/images/Lighthouse/Lighthouse-downstairs-night.PNG" : "/images/Lighthouse/Lighthouse-downstairs-day.PNG")
    : (isNight ? "/images/Lighthouse/Lighthouse-upstairs-night.PNG" : "/images/Lighthouse/Lighthouse-upstairs-day.PNG");
  const activityTitle = activity === "maeve" ? "Visit Maeve and Have Tea" : activity === "marshmallow" ? "Visit Marshmallow" : activity === "weather" ? "Weather Station" : "Star-Gazing Binoculars";

  return (
    <div className="h-full overflow-y-auto pb-24 bg-[#fbf3e3]">
      <h1 ref={floorHeadingRef} tabIndex={-1} className="sr-only">
        Lighthouse — {floor === "downstairs" ? "Keeper's Living Room" : "Upper Observatory"}
      </h1>
      <div className="relative mx-auto w-full max-w-xl">
        <Image src={image} alt={floor === "downstairs" ? "Cozy lighthouse room with Maeve's tea table, Marshmallow sleeping in his bed, bookshelves and spiral staircase" : "Circular observatory with telescope, weather instruments, binoculars, observation journal and staircase"} width={1024} height={1536} unoptimized priority className="block h-auto w-full" />
        {floor === "downstairs" ? (
          <>
            {hotspot("Enter the Lighthouse Library at the bookcase", "4%", "13%", "22%", "33%", () => goFloor("library"))}
            {hotspot("Tea with Maeve", "26%", "39%", "49%", "24%", (button) => openActivity("maeve", button))}
            {hotspot("Care and play with Marshmallow at his cat bed", "66%", "63%", "33%", "24%", (button) => openActivity("marshmallow", button))}
            {hotspot("Go upstairs to observatory", "73%", "2%", "27%", "57%", () => goFloor("upstairs"))}
          </>
        ) : (
          <>
            {hotspot("Open Lighthouse Lookout telescope", "41%", "25%", "37%", "37%", () => setLookoutOpen(true))}
            {hotspot("Open Weather Station", "2%", "21%", "36%", "29%", (button) => openActivity("weather", button))}
            {hotspot("Star-Gazing Binoculars", "68%", "34%", "21%", "18%", (button) => openActivity("binoculars", button))}
            {hotspot("Go downstairs to living room", "0%", "47%", "34%", "48%", () => goFloor("downstairs"))}
          </>
        )}
      </div>
      {activity && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 p-3 sm:p-6" role="dialog" aria-modal="true" aria-labelledby="lighthouse-activity-title">
          <div className="mx-auto max-w-xl rounded-2xl bg-[#fbf3e3] p-3 shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between gap-3 rounded-xl bg-[#fbf3e3] p-2">
              <h2 id="lighthouse-activity-title" ref={activityHeadingRef} tabIndex={-1} className="text-lg font-bold text-amber-950">{activityTitle}</h2>
              <button type="button" onClick={closeActivity} className="rounded-lg bg-amber-800 px-4 py-2 font-semibold text-white">Close</button>
            </div>
            {activity === "maeve" && <><WeatherStation mode="tea" /><NewYearKeepsake id="new-year-firework-tea" place="lighthouse" /><LighthouseStockingGift /><MaeveFriendship /><OldKeepersLetter /></>}
            {activity === "weather" && <WeatherStation mode="weather" />}
            {activity === "marshmallow" && <><h3 className="px-2 py-2 font-semibold text-rose-900">Care and Play with Marshmallow</h3><MarshmallowCard /><MarshmallowCarePanel embedded /></>}
            {activity === "binoculars" && (
              <div className="space-y-3">
        <div className="rounded-2xl bg-white/90 p-5 shadow-md ring-1 ring-amber-200">
          <h2 className="text-lg font-bold text-amber-900 mb-1">Star-Gazing Binoculars</h2>
          <p className="text-sm text-amber-700 mb-1">Pan across the horizon and scan for four ocean-themed constellations — headphones recommended.</p>
          <p className="text-xs font-semibold text-teal-700 mb-4">Found: {foundCount}/4</p>
          <ConstellationSky pan={pan} constellation={foundThisScan} />
          <div className="flex items-center gap-3 mb-4">
            <button type="button" aria-label="Pan left" disabled={pan === -1} onClick={() => panView(-0.34)} className="w-11 h-11 rounded-full bg-teal-600 text-white text-lg active:scale-95">⬅️</button>
            <div className="flex-1 h-2 rounded-full bg-amber-100 relative"><div className="absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-teal-600 shadow" style={{ left: `calc(${((pan + 1) / 2) * 100}% - 8px)` }} /></div>
            <button type="button" aria-label="Pan right" disabled={pan === 1} onClick={() => panView(0.34)} className="w-11 h-11 rounded-full bg-teal-600 text-white text-lg active:scale-95">➡️</button>
          </div>
          <button type="button" onClick={scan} className="w-full py-3 rounded-xl font-semibold text-white bg-amber-700 active:bg-amber-800 shadow">🔭 Scan the Horizon</button>
          <div role="status" aria-atomic="true">
          {foundThisScan && <div className="mt-4 p-3 rounded-xl bg-teal-50 ring-1 ring-teal-300 text-center"><p className="font-semibold text-teal-900 text-sm">{foundThisScan.name}</p><p className="text-xs text-teal-700">{foundThisScan.description}</p></div>}
          {!foundThisScan && sighting && <div className="mt-4 p-3 rounded-xl bg-amber-50 ring-1 ring-amber-200 text-center"><p className="text-2xl mb-1">{sighting.emoji}</p><p className="text-sm text-amber-800">{sighting.text}</p></div>}
          </div>
        </div>

              </div>
            )}
          </div>
        </div>
      )}
      {lookoutOpen && <LighthouseLookout onClose={closeLookout} />}
    </div>
  );
}
