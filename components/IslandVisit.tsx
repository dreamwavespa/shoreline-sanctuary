"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ITEMS } from "@/lib/items";
import { ISLAND_GLASS, ISLAND_PROJECTS, ISLAND_SUPPLIES, islandBeachFinds, type IslandAction } from "@/lib/island";
import { useGame } from "@/lib/store";
import { REFLECTIVE_CRAFTS, harborRewardId } from "@/lib/harbor-games";
import HarborGames, { LIFE_RING_ART } from "./HarborGames";
import ShorelineGlobe from "./ShorelineGlobe";

const button = "min-h-11 rounded-lg bg-teal-900 px-3 py-2 font-semibold text-white disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";
const name = (id: string) => ITEMS[id]?.name ?? id;

const sceneTitles = {
  landing: "Offshore Island",
  ledger: "Building Ledger",
  lighthouse: "Island Lighthouse",
  hut: "Island Supply Hut",
  pocket: "Pocket Beach",
  gear: "Island Gear",
  hoop: "Harbor Hoop",
  sort: "Harbor Buoy Sort",
  globe: "Shoreline World Globe",
};
type IslandView = keyof typeof sceneTitles;

function IslandScene({ scene, description, eager = false }: {
  scene: "landing-beach" | "lighthouse-beach" | "completed-island" | "lighthouse" | "supply-hut" | "pocket-beach";
  description: string;
  eager?: boolean;
}) {
  return (
    <Image
      src={`/images/offshore-island/${scene}.webp`}
      alt={description}
      width={768}
      height={1152}
      unoptimized
      loading={eager ? "eager" : "lazy"}
      className="mx-auto h-auto w-full max-w-sm rounded-xl"
    />
  );
}

export default function IslandVisit({ night, onReturn }: { night: boolean; onReturn: () => void }) {
  const { state, islandAction } = useGame();
  const { island, inventory } = state;
  const [tripStart] = useState(island.searches);
  const [message, setMessage] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const [view, setView] = useState<IslandView>("landing");
  const visit = useRef<HTMLDivElement>(null);
  const previousView = useRef<IslandView>("landing");
  const lighthouseLit = island.stage >= 3;
  const canVisitPocket = night && lighthouseLit;
  const activeView = view === "pocket" && !canVisitPocket ? "landing" : view;
  useEffect(() => {
    const trigger = activeView === "landing" && previousView.current !== "landing"
      ? visit.current?.querySelector<HTMLButtonElement>(`[data-island-view="${previousView.current}"]`)
      : null;
    (trigger || heading.current)?.focus();
    previousView.current = activeView;
  }, [activeView]);
  const openView = (next: IslandView) => {
    setMessage("");
    setView(next);
  };
  const project = ISLAND_PROJECTS[island.stage];
  const beachFinds = islandBeachFinds(island, tripStart);
  const beachHeading = useRef<HTMLHeadingElement>(null);
  const beachScene = useRef<HTMLDivElement>(null);
  const islandBuilt = island.stage >= ISLAND_PROJECTS.length;
  const beachPositions = lighthouseLit ? [[44, 61], [58, 65], [74, 62]] : [[19, 46], [45, 48], [30, 54]];

  const collect = (index: number) => {
    setMessage(islandAction({ type: "collect", index }, tripStart, night));
    window.requestAnimationFrame(() => {
      const next = beachScene.current?.querySelector<HTMLButtonElement>("[data-island-find]");
      (next ?? beachHeading.current)?.focus({ preventScroll: true });
    });
  };
  const have = (id: string) => inventory[id] || 0;
  const act = (action: IslandAction) => setMessage(islandAction(action, tripStart, night));

  return (
    <div ref={visit} className="space-y-4 bg-amber-50 p-4 text-teal-950"
      onKeyDown={event => {
        if (event.key === "Escape" && activeView !== "landing") {
          event.preventDefault();
          event.stopPropagation();
          openView("landing");
        }
      }}>
      <h2 ref={heading} tabIndex={-1} className="font-serif text-2xl">{sceneTitles[activeView]}</h2>
      {activeView === "landing" ? (
        <button className={button} type="button" onClick={onReturn}>Sail back to Cove Dock</button>
      ) : (
        <button className={button} type="button" onClick={() => openView("landing")}>Back to Landing Beach</button>
      )}
      {activeView === "landing" && <section className="space-y-2">
        <h3 ref={beachHeading} tabIndex={-1} className="font-serif text-xl">Landing Beach</h3>
        <div ref={beachScene} className="relative mx-auto w-full max-w-sm">
          {islandBuilt ? (
            <IslandScene scene="completed-island" description="A stone lighthouse rises above the cedar supply hut, with the teal rowboat tied at the landing." eager />
          ) : lighthouseLit ? (
            <IslandScene scene="lighthouse-beach" description="The finished lighthouse overlooks the sandy landing and the teal rowboat." eager />
          ) : (
            <IslandScene scene="landing-beach" description="A teal rowboat rests at a weathered dock beside the sandy landing below a spruce-lined bluff." eager />
          )}
          {lighthouseLit && (
            <button type="button" data-island-view="lighthouse" onClick={() => openView("lighthouse")}
              className={`${button} absolute left-[61%] top-[21%] -translate-x-1/2 bg-teal-950/90 shadow-lg`}>
              Lighthouse
            </button>
          )}
          {islandBuilt && (
            <button type="button" data-island-view="hut" onClick={() => openView("hut")}
              className={`${button} absolute left-[27%] top-[44%] -translate-x-1/2 bg-teal-950/90 shadow-lg`}>
              Supply Hut
            </button>
          )}
          {!state.harbor.unlocked && (
            <button type="button" aria-label="Collect Weathered Life Preserver and unlock Harbor Hoop"
              className="absolute flex size-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full focus-visible:outline focus-visible:outline-4 focus-visible:outline-amber-300"
              style={{ left: lighthouseLit ? "27%" : "58%", top: lighthouseLit ? "61%" : "44%" }}
              onClick={() => {
                const result = islandAction({ type: "claim-ring" }, tripStart, night);
                openView("hoop");
                setMessage(result);
              }}>
              <Image src={LIFE_RING_ART} alt="" width={48} height={48} unoptimized className="pointer-events-none drop-shadow-md" />
            </button>
          )}
          {beachFinds.map(({ index, item, slot }) => {
            const [left, top] = beachPositions[slot];
            return (
              <button key={index} type="button" data-island-find aria-label={`Collect ${name(item)}`}
                onClick={() => collect(index)}
                className="absolute flex size-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full focus-visible:outline focus-visible:outline-4 focus-visible:outline-amber-300"
                style={{ left: `${left}%`, top: `${top}%` }}>
                <Image src={ITEMS[item].icon} alt="" width={44} height={44} unoptimized className="pointer-events-none drop-shadow-md" />
              </button>
            );
          })}
        </div>
        <p>{beachFinds.length === 0 ? "You collected all the wash-ups for this visit." :
          beachFinds.length === 1 ? "1 find left on the beach." : `${beachFinds.length} finds left on the beach.`}</p>
        <nav aria-label="Island destinations" className="flex flex-wrap gap-2">
          {state.harbor.unlocked && <button className={button} type="button" data-island-view="hoop" onClick={() => openView("hoop")}>Harbor Hoop</button>}
          {state.harbor.tier >= 5 && <button className={button} type="button" data-island-view="sort" onClick={() => openView("sort")}>Harbor Buoy Sort</button>}
          {state.harbor.tier >= 8 && <button className={button} type="button" data-island-view="globe" onClick={() => openView("globe")}>Shoreline World Globe</button>}
          {project && <button className={button} type="button" data-island-view="ledger" onClick={() => openView("ledger")}>Building Ledger</button>}
          {canVisitPocket && <button className={button} type="button" data-island-view="pocket" onClick={() => openView("pocket")}>Follow the beam to Pocket Beach</button>}
          {(state.harbor.tier >= 7 || Boolean(have("island-logbook") || have("island-pirate-glass") || have("island-glass-ball") || have("island-fishing-float"))) &&
            <button className={button} type="button" data-island-view="gear" onClick={() => openView("gear")}>Island Gear</button>}
        </nav>
      </section>}
      {activeView === "lighthouse" && <section className="space-y-2">
        <IslandScene scene="lighthouse" description="A warm brass lantern stands inside the circular lighthouse, overlooking the sea." eager />
        <p>The lighthouse is lit. Its lantern room has {name(island.window ?? "")} windows.</p>
        {canVisitPocket && <button className={button} type="button" onClick={() => openView("pocket")}>Follow the beam to Pocket Beach</button>}
      </section>}
      {activeView === "ledger" && <section className="space-y-2">
        {project ? <>
          <h3 className="font-bold">{project.name}</h3>
          <p>Deliver materials from your inventory. The ledger keeps partial deliveries between trips.</p>
          {Object.entries(project.needs).map(([id, amount]) => {
            const delivered = island.delivered[id] || 0;
            const options = id === "window-glass" ? ISLAND_GLASS : [id];
            return <div key={id} className="space-y-1">
              <p>{id === "window-glass" ? "Window pane" : name(id)}. {delivered} of {amount} delivered.</p>
              {delivered < amount && options.map(item => <button key={item} className={button} type="button" disabled={!have(item)} onClick={() => act({ type: "deliver", item })}>Deliver {name(item)} ({have(item)} carried)</button>)}
            </div>;
          })}
        </> : <p>The lighthouse and supply hut are complete.</p>}
      </section>}
      {activeView === "hut" && <section className="space-y-2">
        <IslandScene scene="supply-hut" description="Inside the cedar hut, a glass fishing float hangs between the open Dutch door and shelves of provisions." />
        {ISLAND_SUPPLIES.map(item => {
          const stored = island.supplies[item] || 0;
          return <div key={item} className="flex flex-wrap items-center gap-2">
            <p>{name(item)}. {stored} stored, {have(item)} carried.</p>
            <button className={button} type="button" disabled={!have(item)} onClick={() => act({ type: "store", item })}>Store {name(item)}</button>
            <button className={button} type="button" disabled={!stored} onClick={() => act({ type: "take", item })}>Take {name(item)} for your voyage</button>
          </div>;
        })}
      </section>}
      {activeView === "gear" && <section className="space-y-3">
        {state.harbor.tier >= 7 && <div className="space-y-2">
          <h3 className="font-serif text-xl">Reflective Sea Glass Crafting</h3>
          {(Object.keys(REFLECTIVE_CRAFTS) as (keyof typeof REFLECTIVE_CRAFTS)[]).map(id => {
            const recipe = REFLECTIVE_CRAFTS[id];
            return <div key={id} className="space-y-1">
              <p>Requires one Reflective Sea Glass and one {name(recipe.material)}.</p>
              <button type="button" className={button}
                disabled={!have(harborRewardId("Reflective Sea Glass")) || !have(recipe.material)}
                onClick={() => act({ type: "craft-reflective", item: id })}>Craft {recipe.name}</button>
            </div>;
          })}
        </div>}
        {have("island-pirate-glass") > 0 && <button className={button} type="button" onClick={() => setMessage("The black Pirate Glass glows deep olive-amber when held to the light.")}>Hold Pirate Glass to the light</button>}
        {have("island-logbook") > 0 && <div>
          <h3 className="font-serif text-xl">Waterproof Logbook</h3>
          <p>The last keeper wrote, “When the light returns, follow its beam after dark. I left a locker below the bluff.”</p>
        </div>}
        {(have("island-glass-ball") > 0 || have("island-fishing-float") > 0) && <div className="space-y-2">
          <h3 className="font-serif text-xl">Fishing Floats</h3>
          <p>Wrap a glass ball in a Fishing Net to make a fishing float. {have("island-fishing-float")} carried.</p>
          <button className={button} type="button" disabled={!have("island-glass-ball") || !have("fishing-net")} onClick={() => act({ type: "craft-float" })}>Craft a glass fishing float</button>
        </div>}
      </section>}
      {activeView === "pocket" && <section className="space-y-2">
        <IslandScene scene="pocket-beach" description="The lighthouse beam crosses the moonlit cove above the keeper’s wooden locker." />
        {island.lockerOpened ? <p>The keeper’s locker is open.</p> : have("island-saltworn-key") ?
          <button className={button} type="button" onClick={() => act({ type: "open-locker" })}>Open the keeper’s locker</button> :
          <button className={button} type="button" onClick={() => act({ type: "find-key" })}>Follow the beam and search the pocket beach</button>}
      </section>}
      {(activeView === "hoop" || activeView === "sort") && (
        <HarborGames key={activeView} game={activeView} night={night} onSort={() => openView("sort")} />
      )}
      {activeView === "globe" && <ShorelineGlobe />}
      <p role="status" className={message ? "sticky bottom-0 rounded-lg bg-amber-100 px-3 py-2" : "sr-only"}>{message}</p>
    </div>
  );
}
