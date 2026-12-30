"use client";

import Image from "next/image";
import { useState, type CSSProperties } from "react";
import { GLOBE_ZONES, harborArt } from "@/lib/harbor-games";
import { useGame } from "@/lib/store";

const CHART = [
  { x: 51, y: 33, color: "#fde68a", detail: "The lighthouse and Offshore Island landing." },
  { x: 34, y: 40, color: "#fdba74", detail: "A supply stop for passing travelers." },
  { x: 65, y: 62, color: "#93c5fd", detail: "The deep-water chambers below the reef." },
  { x: 43, y: 50, color: "#bef264", detail: "Shoreline’s grove, gardens, and birds." },
  { x: 66, y: 44, color: "#c4b5fd", detail: "Routes explored by Shoreline’s visiting boats." },
  { x: 50, y: 65, color: "#fda4af", detail: "The cove where you play Harbor Hoop and Harbor Buoy Sort." },
];
const button = "min-h-11 rounded-lg border border-teal-800 px-3 py-2 text-left font-semibold focus-visible:outline focus-visible:outline-4 focus-visible:outline-amber-500";

export default function ShorelineGlobe() {
  const { state, harborAction, play } = useGame();
  const [selected, setSelected] = useState(0);
  const [shakeCount, setShakeCount] = useState(0);
  const [message, setMessage] = useState("");
  if (state.harbor.tier < 8) return null;

  const automatic = [state.island.stage >= 3, false, state.offshore.dives > 0,
    Boolean(state.robinNestPlacedAt || state.notebookDiscovered["coconut"]), state.offshore.photos.length > 0, true];
  const marked = CHART.map((_, index) => automatic[index] || state.harbor.globeMarks.includes(index));
  const shakeGlobe = () => {
    setShakeCount(value => value + 1);
    play("harborGlobeRainstick", 0.42);
    play("oceanWaterSplash", 0.19);
    setMessage("The globe swirls with sand, glass, and pearly bubbles, then settles along the tiny shoreline.");
  };

  return (
    <div className="space-y-3">
      <p>Tap the globe to stir the shoreline, or choose a region to explore and mark on your chart.</p>
      <div className="relative mx-auto max-w-72">
        <button type="button" onClick={shakeGlobe} aria-label="Shake the Shoreline World Globe"
          className="block w-full rounded-2xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-amber-500">
          <Image src={harborArt("interactive-shoreline-world-globe")} alt="" width={400} height={400} unoptimized className="h-auto w-full" />
        </button>
        {CHART.map(({ x, y, color }, index) => marked[index] && (
          <span key={index} aria-hidden="true" className="pointer-events-none absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-amber-950/60"
            style={{ left: `${x}%`, top: `${y}%`, background: color,
              boxShadow: selected === index ? `0 0 0 5px ${color}99, 0 0 22px 8px ${color}` : `0 0 12px 5px ${color}aa` }} />
        ))}
        {shakeCount > 0 && <div key={shakeCount} aria-hidden="true"
          className="pointer-events-none absolute bottom-[22%] left-[10%] right-[10%] top-[8%] overflow-hidden rounded-full motion-reduce:hidden">
          {Array.from({ length: 24 }, (_, index) => {
            const bubble = index % 5 === 0;
            const fleck = index % 3 === 0;
            return <span key={index}
              className={`shoreline-globe-fleck absolute rounded-full ${bubble ? "size-4" : fleck ? "size-2 bg-teal-300" : "size-1 bg-amber-100"}`}
              style={{ left: `${10 + index * 31 % 80}%`, bottom: `${8 + index * 13 % 24}%`,
                "--globe-drift": `${index * 37 % 125 - 62}px`, "--globe-rise": `-${28 + index * 23 % 114}px`,
                animationDelay: `${index * 13}ms`, animationDuration: `${1200 + index * 97 % 800}ms` } as CSSProperties}>
              {bubble && <Image src={harborArt("pearled-bubble")} alt="" width={16} height={16} unoptimized />}
            </span>;
          })}
        </div>}
      </div>
      <p>{marked.filter(Boolean).length} of {GLOBE_ZONES.length} regions charted.</p>
      <div role="group" aria-label="Globe regions" className="grid gap-2 sm:grid-cols-2">
        {GLOBE_ZONES.map((zone, index) => (
          <button key={zone} type="button" aria-pressed={selected === index} onClick={() => setSelected(index)}
            className={`${button} ${selected === index ? "ring-2 ring-amber-600" : ""} ${marked[index] ? "bg-teal-100" : "bg-white"}`}>
            {zone} · {marked[index] ? "charted" : "unmarked"}
          </button>
        ))}
      </div>
      <section aria-labelledby="globe-region-title" className="space-y-2 rounded-xl bg-white p-3">
        <h3 id="globe-region-title" className="font-bold">{GLOBE_ZONES[selected]}</h3>
        <p>{CHART[selected].detail}</p>
        {automatic[selected] ? <p>Charted from your discoveries.</p> :
          <button type="button" className={`${button} bg-teal-900 text-white`}
            aria-label={`${marked[selected] ? "Clear marker for" : "Mark"} ${GLOBE_ZONES[selected]}`}
            onClick={() => setMessage(harborAction({ type: "mark-zone", zone: selected }).message)}>
            {marked[selected] ? "Clear marker" : "Mark as discovered"}
          </button>}
      </section>
      <p role="status" aria-atomic="true" className={message ? "rounded-lg bg-amber-100 p-2" : "sr-only"}>{message}</p>
      <style>{`
        .shoreline-globe-fleck { opacity: 0; animation: shoreline-globe-settle ease-in-out both; }
        @keyframes shoreline-globe-settle {
          0% { transform: translate(0, 0) scale(.55); opacity: 0; }
          35% { transform: translate(var(--globe-drift), var(--globe-rise)) scale(1); opacity: .95; }
          70% { transform: translate(calc(var(--globe-drift) * -.25), -24px) scale(.85); opacity: .85; }
          100% { transform: translate(calc(var(--globe-drift) * .3), 3px) scale(.65); opacity: 0; }
        }
        @media (prefers-reduced-motion: reduce) { .shoreline-globe-fleck { animation: none; } }
      `}</style>
    </div>
  );
}
