"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useGame } from "@/lib/store";
import {
  BUOYS, FOG_LEVEL, GLOBE_ZONES, HARBOR_BALLS, HARBOR_MODES, HARBOR_TIERS, MOORING_LEVELS,
  ballAvailable, buoyName, canMoor, harborAimingHint, harborLanes, harborTarget, tiedLane,
  type HarborAction,
} from "@/lib/harbor-games";

export const LIFE_RING_ART = "/images/offshore-island/finds/life-ring.webp";
const control = "min-h-11 rounded-lg bg-teal-900 px-3 py-2 font-semibold text-white disabled:opacity-50 focus-visible:outline focus-visible:outline-4 focus-visible:outline-amber-500";
const buoyColors = ["bg-red-600", "bg-blue-950", "bg-emerald-300", "bg-orange-400"];

export default function HarborGames({ game, night, onSort }: {
  game: "hoop" | "sort" | "globe";
  night: boolean;
  onSort: () => void;
}) {
  const { state, harborAction, play } = useGame();
  const progress = state.harbor;
  const [mode, setMode] = useState(0);
  const [ball, setBall] = useState(0);
  const [angle, setAngle] = useState(3);
  const [power, setPower] = useState(3);
  const [target, setTarget] = useState(0);
  const [message, setMessage] = useState("");
  const [selectedLane, setSelectedLane] = useState<number | null>(null);
  const [globeMotion, setGlobeMotion] = useState(0);
  const [throwMotion, setThrowMotion] = useState(0);
  const audio = useRef<AudioContext | null>(null);
  useEffect(() => () => { if (audio.current) void audio.current.close().catch(() => {}); }, []);

  const getAudio = () => {
    const Context = window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Context) return null;
    const context = audio.current ?? (audio.current = new Context());
    if (context.state === "suspended") void context.resume().catch(() => {});
    return context;
  };

  const whoosh = () => {
    if (!state.audio.master) return;
    try {
      const context = getAudio();
      if (!context) return;
      const duration = 0.24;
      const start = context.currentTime;
      const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * duration), context.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let index = 0; index < samples.length; index++) samples[index] = (Math.random() - 0.5) * 2;
      const source = context.createBufferSource();
      source.buffer = buffer;
      const filter = context.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(560, start);
      filter.frequency.linearRampToValueAtTime(1200, start + duration);
      const gain = context.createGain();
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(0.08 * state.audio.master, start + 0.075);
      gain.gain.linearRampToValueAtTime(0, start + duration);
      source.connect(filter).connect(gain).connect(context.destination);
      source.start();
    } catch {}
  };

  const chime = (notes: number[], duration = 0.35, waveform: OscillatorType = "sine") => {
    if (!state.audio.master) return;
    try {
      const context = getAudio();
      if (!context) return;
      notes.forEach((frequency, index) => {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        const start = context.currentTime + index * 0.065;
        oscillator.type = waveform;
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(Math.max(0.002, 0.045 * state.audio.master), start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
        oscillator.connect(gain).connect(context.destination);
        oscillator.start(start);
        oscillator.stop(start + duration);
      });
    } catch {}
  };

  const run = (action: HarborAction) => {
    const result = harborAction(action);
    setMessage(result.message);
    const { sound, earnedTier } = result;
    if (sound === "ringer") { play("oceanWaterSplash", 0.28); chime([659, 988]); }
    if (sound === "rim") { play("islandWood", 0.25); play("oceanWaterSplash", 0.26); }
    if (sound === "splash") play("oceanWaterSplash", 0.3);
    if (sound === "bump") chime([147], 0.16);
    if (sound.startsWith("drop")) {
      play("oceanWaterSplash", 0.2);
      chime([330 + Number(sound.slice(4)) * 80], 0.25);
    }
    if (sound === "tied" || sound === "complete") {
      if (sound === "complete") chime([131, 196], 0.45, "triangle");
      chime(sound === "complete" ? [523, 659, 784, 1047] : [523, 784], 0.55);
    }
    if (earnedTier > 0) chime([392, 523, 659, 784, 988, 1047, 1175, 1319].slice(0, earnedTier), 0.65);
  };

  const lanes = harborLanes(progress);
  const levelDone = lanes.every(lane => lane.length === 0 || tiedLane(lane));
  const selectLane = (index: number) => {
    if (selectedLane === index) {
      setSelectedLane(null);
      setMessage("Buoy returned to its lane.");
    } else if (selectedLane !== null) {
      if (canMoor(lanes, selectedLane, index)) setSelectedLane(null);
      run({ type: "move", from: selectedLane, to: index });
    } else if (lanes[index].length && !tiedLane(lanes[index])) {
      const lane = lanes[index];
      setSelectedLane(index);
      play("oceanWaterSplash", 0.19);
      play("islandWood", 0.16);
      setMessage(`Picked up ${buoyName(lane[lane.length - 1], progress.level)} buoy from lane ${index + 1}.`);
    } else {
      setMessage(tiedLane(lanes[index]) ? "That lane is already tied off." : "This lane is empty. Choose a lane with a buoy.");
      chime([147], 0.16);
    }
  };

  const hint = harborAimingHint(mode, progress.tosses, target, ball);
  const earned = HARBOR_TIERS.slice(0, progress.tier);
  return (
    <div className="space-y-4">
      <style>{`
        @keyframes harbor-toss { from { transform: translate(0, 0); } 45% { transform: translate(var(--toss-mid-x), -6rem); } to { transform: translate(var(--toss-x), var(--toss-y)); opacity: 0; } }
        @keyframes harbor-settle { from { transform: translateY(-4rem); opacity: 1; } to { transform: translateY(1rem); opacity: 0.2; } }
        @media (prefers-reduced-motion: reduce) { .harbor-motion { animation: none !important; transition: none !important; } }
      `}</style>
      {game === "hoop" && <>
        <p>Line up the toss with the floating ring. The tide shifts after each toss, so you can aim at your own pace.</p>
        <div className="relative h-60 overflow-hidden rounded-xl bg-gradient-to-b from-sky-200 via-teal-500 to-teal-900" aria-hidden="true">
          {[0, ...(mode === 2 ? [1] : [])].map(index => {
            const ring = harborTarget(mode, progress.tosses, index);
            return <div key={index} className="harbor-motion absolute -translate-x-1/2 transition-all duration-700"
              style={{ left: `${ring.angle * 16}%`, top: `${100 - ring.power * 14}%` }}>
              <Image src={LIFE_RING_ART} alt="" width={52} height={52} unoptimized className="motion-safe:animate-bob" />
              {night && progress.tier >= 7 && <span className="absolute inset-2 rounded-full shadow-[0_0_20px_6px_#fde68a]" />}
            </div>;
          })}
          {throwMotion > 0 && <span key={throwMotion} className={`harbor-motion absolute bottom-3 left-1/2 size-5 rounded-full border-2 border-white shadow ${["bg-amber-400", "bg-gradient-to-br from-red-400 via-white to-sky-400", "bg-amber-700", "bg-teal-300"][ball]}`}
            style={{ "--toss-mid-x": `${(angle - 3) * 1.5}rem`, "--toss-x": `${(angle - 3) * 3}rem`, "--toss-y": `-${power * 1.3}rem`,
              animation: "harbor-toss 650ms ease-out forwards" } as React.CSSProperties} />}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1 font-semibold">Wave mode
            <select className="min-h-11 rounded-lg border border-teal-700 bg-white px-2" value={mode}
              onChange={event => { setMode(Number(event.target.value)); setTarget(0); }}>
              {HARBOR_MODES.map((label, index) => <option key={label} value={index}>{label}</option>)}
            </select>
          </label>
          <label className="grid gap-1 font-semibold">Ball
            <select className="min-h-11 rounded-lg border border-teal-700 bg-white px-2" value={ball} onChange={event => setBall(Number(event.target.value))}>
              {HARBOR_BALLS.map((label, index) => <option disabled={!ballAvailable(progress.tier, index)} key={label} value={index}>{label}</option>)}
            </select>
          </label>
        </div>
        {mode === 2 && <label className="grid gap-1 font-semibold">Target ring
          <select className="min-h-11 rounded-lg border border-teal-700 bg-white px-2" value={target} onChange={event => setTarget(Number(event.target.value))}>
            <option value={0}>Near ring</option><option value={1}>Far ring</option>
          </select>
        </label>}
        <p>Aim toward angle {hint.angle} with power {hint.power}.{hint.ring.wind !== 0 && ` Breeze toward the ${hint.ring.wind > 0 ? "right" : "left"}.`}</p>
        <div className="flex flex-wrap gap-2">
          <label className="grid gap-1 font-semibold">Toss angle
            <select className="min-h-11 rounded-lg border border-teal-700 bg-white px-2" value={angle} onChange={event => setAngle(Number(event.target.value))}>
              {[1,2,3,4,5].map(value => <option key={value} value={value}>{value}</option>)}
            </select>
          </label>
          <label className="grid gap-1 font-semibold">Toss power
            <select className="min-h-11 rounded-lg border border-teal-700 bg-white px-2" value={power} onChange={event => setPower(Number(event.target.value))}>
              {[1,2,3,4,5,6].map(value => <option key={value} value={value}>{value}</option>)}
            </select>
          </label>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={control} onClick={() => { setAngle(hint.angle); setPower(hint.power); setMessage(`Set angle ${hint.angle}, power ${hint.power}.`); }}>Set suggested aim</button>
          <button type="button" className={control} onClick={() => {
            setThrowMotion(value => value + 1);
            whoosh();
            run({ type: "toss", mode, ball, angle, power, target, night });
          }}>Toss ball</button>
        </div>
        <p>{progress.ringers} lifetime ringers. {progress.tier} of {HARBOR_TIERS.length} tiers earned.</p>
        {progress.tier < HARBOR_TIERS.length && <p>Next badge: {HARBOR_TIERS[progress.tier].badge}. {HARBOR_TIERS[progress.tier].requirement}.</p>}
        {earned.length > 0 && <details><summary>Badges and rewards</summary>
          <ol className="list-decimal space-y-1 pl-6">{earned.map(tier => <li key={tier.badge}>{tier.badge}. {tier.rewards.join(", ")}.</li>)}</ol>
        </details>}
        {progress.tier >= 5 && <button type="button" className={control} onClick={onSort}>Open Harbor Buoy Sort</button>}
      </>}
      {game === "sort" && <>
        <p>Pick up the front buoy, then choose an open lane or one with a matching front buoy. Four matching buoys tie off a lane.</p>
        <label className="grid gap-1 font-semibold">Mooring level
          <select className="min-h-11 rounded-lg border border-teal-700 bg-white px-2" value={progress.level} onChange={event => { setSelectedLane(null); run({ type: "level", level: Number(event.target.value) }); }}>
            {MOORING_LEVELS.map((_, index) => <option key={index} value={index}
              disabled={index !== FOG_LEVEL && index > 0 && !progress.solved.includes(index - 1)}>
              {index === FOG_LEVEL ? "Foggy Morning bonus" : `Level ${index + 1}`}{progress.solved.includes(index) ? " (solved)" : ""}
            </option>)}
          </select>
        </label>
        <div className="grid grid-cols-2 gap-2 rounded-xl bg-teal-100 p-2 sm:grid-cols-3">
          {lanes.map((lane, index) => {
            const front = lane[lane.length - 1];
            const valid = selectedLane !== null && canMoor(lanes, selectedLane, index);
            const tied = tiedLane(lane);
            const fog = progress.level === FOG_LEVEL && !tied;
            const back = lane.slice(0, -1).reverse();
            const available = valid ? " Valid destination." : "";
            const description = lane.length ? ` Front buoy is ${buoyName(front, progress.level)}.${back.length ? fog ? " Back buoys hidden by fog." :
              ` Back buoys: ${back.map(id => buoyName(id, progress.level)).join(", ")}.` : ""}` : " Open water.";
            return <button key={index} type="button" onClick={() => selectLane(index)} aria-pressed={selectedLane === index}
              aria-label={`Lane ${index + 1}: ${lane.length} of 4 buoys.${description}${tied ? " Tied off." : ""}${available}`}
              className={`min-h-24 rounded-xl border-2 px-2 py-3 text-sm font-semibold focus-visible:outline focus-visible:outline-4 focus-visible:outline-amber-500 ${valid ? "border-emerald-700 bg-emerald-50" : "border-teal-700 bg-white"} ${selectedLane === index ? "ring-4 ring-amber-400" : ""}`}>
              <span className="block">Lane {index + 1} {tied && "· Tied off"}</span>
              <span aria-hidden="true" className={`mt-1 flex flex-wrap justify-center gap-1 ${tied ? "motion-safe:animate-bob" : ""}`}>
                {[...lane].reverse().map((id, position) => <span key={position}
                  className={`flex size-7 items-center justify-center rounded-full border border-black/30 font-bold ${fog && position ? "bg-slate-200 text-slate-700" : buoyColors[id] + (id < 2 ? " text-white" : " text-slate-900")}`}>
                  {fog && position ? "?" : progress.level >= 5 ? ["●","≋","⁙","═"][id] : BUOYS[id].charAt(0)}
                </span>)}
              </span>
              {valid && <span className="block">Matching lane</span>}
            </button>;
          })}
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={control} disabled={!progress.undo.length} onClick={() => { setSelectedLane(null); run({ type: "undo" }); }}>Undo</button>
          <button type="button" className={control} onClick={() => { setSelectedLane(null); run({ type: "reset" }); }}>Reset level</button>
          {levelDone && progress.level < FOG_LEVEL - 1 &&
            <button type="button" className={control} onClick={() => { setSelectedLane(null); run({ type: "level", level: progress.level + 1 }); }}>Next level</button>}
        </div>
      </>}
      {game === "globe" && <>
        <div className="relative mx-auto flex aspect-square max-w-48 items-center justify-center overflow-hidden rounded-full border-4 border-amber-700 bg-gradient-to-br from-cyan-100 via-teal-400 to-blue-900" aria-hidden="true">
          <span className="text-5xl">🏝️</span>
          {globeMotion > 0 && <span key={globeMotion} className="harbor-motion absolute text-xl text-white" style={{ animation: "harbor-settle 1700ms ease-out both" }}>✦ · ◦ ✧ · ◦ ✦</span>}
        </div>
        <button type="button" className={control} onClick={() => {
          setGlobeMotion(value => value + 1);
          play("oceanWaterSplash", 0.24);
          chime([294, 392, 523], 0.7);
          setMessage("Sand, sea glass, and pearly bubbles swirl before settling on the miniature coast.");
        }}>Shake the shoreline globe</button>
        <div aria-label="Mapped discoveries" className="grid gap-2 sm:grid-cols-2">
          {GLOBE_ZONES.map((zone, index) => {
            const automatic = [state.island.stage >= 3, false, state.offshore.dives > 0,
              Boolean(state.robinNestPlacedAt || state.notebookDiscovered["coconut"]), state.offshore.photos.length > 0, true][index];
            const marked = automatic || progress.globeMarks.includes(index);
            return <button key={zone} type="button" aria-pressed={marked} disabled={automatic}
              className={`min-h-11 rounded-lg border border-teal-700 px-2 text-left font-semibold ${marked ? "bg-teal-100" : "bg-white"}`}
              onClick={() => run({ type: "mark-zone", zone: index })}>
              {zone} · {marked ? "charted" : "unmarked"}
            </button>;
          })}
        </div>
      </>}
      <p role="status" aria-atomic="true" className={message ? "sticky bottom-0 rounded-lg bg-amber-100 p-2" : "sr-only"}>{message}</p>
    </div>
  );
}
