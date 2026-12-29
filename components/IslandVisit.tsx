"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ITEMS } from "@/lib/items";
import { ISLAND_GLASS, ISLAND_PROJECTS, ISLAND_SUPPLIES, islandBeachFinds, type IslandAction } from "@/lib/island";
import { useGame } from "@/lib/store";

const button = "min-h-11 rounded-lg bg-teal-900 px-3 py-2 font-semibold text-white disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";
const name = (id: string) => ITEMS[id]?.name ?? id;

function IslandScene({ scene, description, eager = false }: {
  scene: "landing-beach" | "completed-island" | "supply-hut" | "pocket-beach";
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
  useEffect(() => { heading.current?.focus(); }, []);
  const project = ISLAND_PROJECTS[island.stage];
  const beachFinds = islandBeachFinds(island, tripStart);
  const beachHeading = useRef<HTMLHeadingElement>(null);
  const beachScene = useRef<HTMLDivElement>(null);
  const islandBuilt = island.stage >= ISLAND_PROJECTS.length;
  const beachPositions = islandBuilt ? [[44, 61], [58, 65], [74, 62]] : [[19, 46], [45, 48], [30, 54]];

  const collect = (index: number) => {
    setMessage(islandAction({ type: "collect", index }, tripStart, night));
    window.requestAnimationFrame(() => {
      const next = beachScene.current?.querySelector<HTMLButtonElement>("button");
      (next ?? beachHeading.current)?.focus({ preventScroll: true });
    });
  };
  const have = (id: string) => inventory[id] || 0;
  const act = (action: IslandAction) => setMessage(islandAction(action, tripStart, night));

  return (
    <div className="space-y-5 bg-amber-50 p-4 text-teal-950">
      <h2 ref={heading} tabIndex={-1} className="font-serif text-2xl">Offshore Island</h2>
      <button className={button} type="button" onClick={onReturn}>Sail back to Cove Dock</button>
      <section className="space-y-2">
        <h3 ref={beachHeading} tabIndex={-1} className="font-serif text-xl">Landing Beach</h3>
        <div ref={beachScene} className="relative mx-auto w-full max-w-sm">
          {islandBuilt ? (
            <IslandScene scene="completed-island" description="A stone lighthouse rises above the cedar supply hut, with the teal rowboat tied at the landing." eager />
          ) : (
            <IslandScene scene="landing-beach" description="A teal rowboat rests at a weathered dock beside the sandy landing below a spruce-lined bluff." eager />
          )}
          {beachFinds.map(({ index, item, slot }) => {
            const [left, top] = beachPositions[slot];
            return (
              <button key={index} type="button" aria-label={`Collect ${name(item)}`}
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
        {have("island-pirate-glass") > 0 && <button className={button} type="button" onClick={() => setMessage("The black Pirate Glass glows deep olive-amber when held to the light.")}>Hold Pirate Glass to the light</button>}
      </section>
      <section className="space-y-2">
        <h3 className="font-serif text-xl">Building Ledger</h3>
        {island.stage >= 3 && <p>The lighthouse is lit. Its lantern room has {name(island.window ?? "")} windows.</p>}
        {project ? <>
          <h4 className="font-bold">{project.name}</h4>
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
      </section>
      {island.stage >= ISLAND_PROJECTS.length && <section className="space-y-2">
        <h3 className="font-serif text-xl">Island Supply Hut</h3>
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
      {have("island-logbook") > 0 && <section>
        <h3 className="font-serif text-xl">Waterproof Logbook</h3>
        <p>The last keeper wrote, “When the light returns, follow its beam after dark. I left a locker below the bluff.”</p>
      </section>}
      {night && island.stage >= 3 && <section className="space-y-2">
        <h3 className="font-serif text-xl">Pocket Beach</h3>
        <IslandScene scene="pocket-beach" description="The lighthouse beam crosses the moonlit cove above the keeper’s wooden locker." />
        {island.lockerOpened ? <p>The keeper’s locker is open.</p> : have("island-saltworn-key") ?
          <button className={button} type="button" onClick={() => act({ type: "open-locker" })}>Open the keeper’s locker</button> :
          <button className={button} type="button" onClick={() => act({ type: "find-key" })}>Follow the beam and search the pocket beach</button>}
      </section>}
      {(have("island-glass-ball") > 0 || have("island-fishing-float") > 0) && <section className="space-y-2">
        <h3 className="font-serif text-xl">Fishing Floats</h3>
        <p>Wrap a glass ball in a Fishing Net to make a fishing float. {have("island-fishing-float")} carried.</p>
        <button className={button} type="button" disabled={!have("island-glass-ball") || !have("fishing-net")} onClick={() => act({ type: "craft-float" })}>Craft a glass fishing float</button>
      </section>}
      <p role="status" className="sticky bottom-0 rounded-lg bg-amber-100 px-3 py-2">{message}</p>
    </div>
  );
}
