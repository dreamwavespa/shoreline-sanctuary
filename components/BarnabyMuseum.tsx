"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ITEMS } from "@/lib/items";
import { FOSSIL, MUSEUM_CASES, MUSEUM_KEY, MUSEUM_SUPPLIES, hasMuseumSpare, museumFindHint, museumSwapOffer, type MuseumAction } from "@/lib/museum";
import { shorelineDayKey } from "@/lib/shoreline-day";
import { useGame } from "@/lib/store";
import { useShorelineDay } from "./useShorelineDay";

const button = "min-h-11 rounded-lg bg-teal-900 px-3 py-2 font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-900";
const card = "rounded-xl border border-amber-200 bg-white p-4";

export function BarnabyCoveVisit() {
  const { state, barnabyMuseumAction } = useGame();
  const [message, setMessage] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  return (
    <section aria-labelledby="barnaby-cove" className="mt-4 rounded-xl bg-white p-4 text-amber-950 ring-1 ring-amber-200">
      <div className="flex items-center gap-3">
        <Image src="/images/Cove/Hermit_Crab.png" width={56} height={56} alt="" unoptimized className="object-contain" />
        <div>
          <h2 ref={heading} tabIndex={-1} id="barnaby-cove" className="font-serif text-xl font-bold">Barnaby the Hermit Crab</h2>
          <p>{state.museum.opened
            ? "Come see how your collection is growing! The museum entrance is in the Lighthouse Library."
            : state.inventory[MUSEUM_KEY] > 0
              ? "You found the old key! I can finally open the collection room at the lighthouse."
              : "I’ve been saving a room in the Lighthouse Library for our finds. The key was tucked into a frosted bottle. Check the bottles you find along the shore."}</p>
        </div>
      </div>
      {!state.museum.opened && state.inventory[MUSEUM_KEY] > 0 && (
        <button type="button" className={`mt-3 ${button}`} onClick={() => {
          const result = barnabyMuseumAction({ type: "unlock" });
          if (result) {
            setMessage(result);
            heading.current?.focus();
          }
        }}>
          Give Barnaby the Antique Museum Key
        </button>
      )}
      <p role="status" className="mt-2 font-semibold">{message}</p>
    </section>
  );
}

export default function BarnabyMuseum({ onBack }: { onBack: () => void }) {
  const { state, barnabyMuseumAction } = useGame();
  const heading = useRef<HTMLHeadingElement>(null);
  const status = useRef<HTMLParagraphElement>(null);
  const [message, setMessage] = useState("");
  const day = useShorelineDay();
  const offer = museumSwapOffer(day || shorelineDayKey());
  const { museum, inventory } = state;
  const spares = MUSEUM_CASES.flatMap(group => group.ids).filter(id => hasMuseumSpare(state, id));
  const canSwap = museum.lastSwapWeek !== offer.week && !((inventory[offer.itemId] || 0) > 0 || museum.displayed.includes(offer.itemId));

  useEffect(() => { heading.current?.focus(); }, []);

  const act = (action: MuseumAction) => {
    setMessage(barnabyMuseumAction(action) ?? "Barnaby couldn’t complete that action. Check what’s in your inventory or on display.");
    if (action.type === "trade" || action.type === "swap" || action.type === "rub") status.current?.focus();
  };

  return (
    <div className="h-full overflow-y-auto bg-[#fbf3e3] pb-24 text-amber-950">
      <div className="mx-auto max-w-2xl space-y-4 p-4">
        <header className="rounded-2xl bg-teal-950 p-5 text-white">
          <button className="min-h-11 rounded-lg bg-white px-3 py-2 font-semibold text-teal-950" type="button" onClick={onBack}>Back to Lighthouse Library</button>
          <h1 ref={heading} tabIndex={-1} className="mt-4 font-serif text-3xl font-bold">Shoreline Museum</h1>
          <p className="mt-2">“Every treasure has a story. Bring me a find and I’ll give it a place in the collection.” — Barnaby</p>
          <p className="mt-2">Display one of each treasure. Take it back whenever you need it for crafting, gifts, or quests.</p>
        </header>
        <p ref={status} tabIndex={-1} role="status" className="min-h-6 scroll-mt-4 font-semibold">{message}</p>
        {MUSEUM_CASES.map(({ name, ids }) => {
          const displayedCount = ids.filter(id => museum.displayed.includes(id)).length;
          const available = ids.filter(id => inventory[id] > 0 || museum.displayed.includes(id));
          const missing = ids.filter(id => !available.includes(id) && museumFindHint(id));
          return (
            <details key={name} className={card}>
              <summary className="min-h-11 cursor-pointer py-2 font-serif text-xl font-bold">{name}, {displayedCount} on display</summary>
              {available.length === 0 && <p>Bring Barnaby a find to start this case.</p>}
              <ul className="space-y-3">
                {available.map(id => {
                  const item = ITEMS[id];
                  const onDisplay = museum.displayed.includes(id);
                  return (
                    <li key={id} className="flex items-start gap-3 rounded-xl bg-amber-50 p-3">
                      {item.isEmoji ? <span aria-hidden="true" className="text-3xl">{item.icon}</span> :
                        <Image src={item.icon} alt="" width={56} height={56} unoptimized className="object-contain" />}
                      <div>
                        <h2 className="font-bold">{item.name}</h2>
                        <p>{onDisplay ? "On display" : "Ready to display"} · {inventory[id] || 0} in your inventory</p>
                        {item.artDescription && <p>{item.artDescription}</p>}
                        {museumFindHint(id) && <p>{museumFindHint(id)}</p>}
                        <button type="button" className={`mt-2 ${button}`} onClick={() => act({ type: onDisplay ? "return" : "display", itemId: id })}>
                          {onDisplay ? `Take back ${item.name}` : `Display ${item.name}`}
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
              {missing.length > 0 && <details className="mt-3">
                <summary className="min-h-11 cursor-pointer py-2 font-semibold">Hints for missing {name.toLowerCase()}</summary>
                <ul className="list-disc space-y-2 pl-5">
                  {missing.map(id => <li key={id}><strong>{ITEMS[id].name}.</strong> {museumFindHint(id)}</li>)}
                </ul>
              </details>}
            </details>
          );
        })}
        <section aria-labelledby="barnaby-trades" className={card}>
          <h2 id="barnaby-trades" className="font-serif text-xl font-bold">Barnaby’s Trade Counter</h2>
          <p className="mb-3">Trade spare finds for supplies. Barnaby leaves you one copy in your inventory or on display.</p>
          {spares.length === 0 && <p>You have no spare museum finds to trade.</p>}
          {spares.map(id => (
            <details key={id} className="border-t border-amber-200 py-2">
              <summary className="min-h-11 cursor-pointer py-2 font-semibold">{ITEMS[id].name}, {inventory[id] - (museum.displayed.includes(id) ? 0 : 1)} spare</summary>
              <div className="flex flex-wrap gap-2">
                {MUSEUM_SUPPLIES.map(([supply, reward]) => (
                  <button key={supply} type="button" className={button} onClick={() => act({ type: "trade", itemId: id, supply })}>
                    Trade 1 {ITEMS[id].name} for {reward.label}
                  </button>
                ))}
              </div>
            </details>
          ))}
        </section>
        <section aria-labelledby="collector-swap" className={card}>
          <h2 id="collector-swap" className="font-serif text-xl font-bold">Weekly Collector Swap</h2>
          {museum.lastSwapWeek === offer.week ? <p>You’ve made this week’s swap.</p> : <>
            <p>This week Barnaby is offering {ITEMS[offer.itemId].name} for a spare rare find.</p>
            {canSwap ? (
              <div className="mt-2 flex flex-wrap gap-2">
                {spares.filter(id => ITEMS[id].rarity === "rare").map(id => (
                  <button key={id} type="button" className={button} onClick={() => act({ type: "swap", itemId: id })}>
                    Swap 1 {ITEMS[id].name} for {ITEMS[offer.itemId].name}
                  </button>
                ))}
                {!spares.some(id => ITEMS[id].rarity === "rare") && <p>Bring an extra rare find to make the swap.</p>}
              </div>
            ) : <p>You already have this treasure.</p>}
          </>}
        </section>
        {(museum.fossilRubbing || inventory[FOSSIL] > 0 || museum.displayed.includes(FOSSIL)) && (
          <section aria-labelledby="fossil-rubbing" className={card}>
            <h2 id="fossil-rubbing" className="font-serif text-xl font-bold">Fossil Rubbing</h2>
            {museum.fossilRubbing ? <p>Your ammonite rubbing is in the Lighthouse Library.</p> : <>
              <p>Barnaby can make an impression of your ammonite spiral for the Library. You keep the fossil.</p>
              <button type="button" className={`mt-2 ${button}`} onClick={() => act({ type: "rub" })}>Make an ammonite fossil rubbing</button>
            </>}
          </section>
        )}
      </div>
    </div>
  );
}
