"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ITEMS } from "@/lib/items";
import { LANTERN_PROJECT_ID, RESTORATION_PROJECTS, restoredAntiqueId } from "@/lib/antique-restoration";
import { CabinLanternArtwork, SalvageArtwork } from "./AntiqueRestorationArtwork";
import { FOSSIL, MUSEUM_CASES, MUSEUM_KEY, MUSEUM_SUPPLIES, hasMuseumSpare, museumFindHint, museumSwapOffer, type MuseumAction } from "@/lib/museum";
import { shorelineDayKey } from "@/lib/shoreline-day";
import { useGame } from "@/lib/store";
import { useShorelineDay } from "./useShorelineDay";

const button = "min-h-11 rounded-lg bg-teal-900 px-3 py-2 font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-900";
const hotspot = "absolute rounded-lg hover:ring-2 hover:ring-inset hover:ring-amber-200 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[-3px] focus-visible:outline-white focus-visible:ring-2 focus-visible:ring-teal-950";

const caseBounds: Record<string, [number, number, number, number]> = {
  "Rare Pearls": [16, 14, 32, 19],
  Crystals: [53, 14, 33, 19],
  Shells: [16, 34, 32, 19],
  Fossils: [53, 34, 33, 19],
  Antiques: [16, 55, 32, 19],
  "Old Coins": [53, 55, 33, 19],
};

const card = "rounded-xl border border-amber-200 bg-white p-4";

function RestoredAntiqueExhibit({ project }: { project: typeof RESTORATION_PROJECTS[number] }) {
  const { play } = useGame();
  const [lanternLit, setLanternLit] = useState(false);
  const [locketOpen, setLocketOpen] = useState(false);
  const [bellRings, setBellRings] = useState(0);
  const isLantern = project.id === LANTERN_PROJECT_ID;
  return (
    <div className="mt-2">
      <div className="w-full max-w-32">
        {isLantern ? <CabinLanternArtwork state={lanternLit ? "lit" : "unlit"} /> : <SalvageArtwork project={project} restored />}
      </div>
      {isLantern && (
        <>
          <button type="button" className={button} onClick={() => {
            if (!lanternLit) play("cabinLanternMatch", 0.65);
            setLanternLit(!lanternLit);
          }}>{lanternLit ? "Put out lantern" : "Light lantern"}</button>
          <p role="status" className="sr-only">{lanternLit ? "The lantern is lit." : "The lantern is out."}</p>
        </>
      )}
      {project.id === "salvage-ships-bell" && (
        <>
          <button type="button" className={button} onClick={() => {
            play("shipsBellRing", 0.55);
            setBellRings((rings) => rings + 1);
          }}>Ring ship’s bell</button>
          <p role="status" className="sr-only">{bellRings > 0 && `The ship’s bell rings. Ring ${bellRings}.`}</p>
        </>
      )}
      {project.id === "locket" && (
        <>
          <button type="button" className={button} aria-expanded={locketOpen} aria-controls="museum-locket-reveal" onClick={() => setLocketOpen(!locketOpen)}>
            {locketOpen ? "Close locket" : "Open locket"}
          </button>
          <div id="museum-locket-reveal" role="status">
            {locketOpen && (
              <>
                <Image src="/images/Cottage/open-antique-locket.webp" alt="" width={160} height={160} unoptimized />
                <p>A pressed pink beach rose and a tiny green leaf rest inside the locket.</p>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}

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
  const dialog = useRef<HTMLDialogElement>(null);
  const panelHeading = useRef<HTMLHeadingElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [panel, setPanel] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const day = useShorelineDay();
  const offer = museumSwapOffer(day || shorelineDayKey());
  const { museum, inventory } = state;
  const spares = MUSEUM_CASES.flatMap(group => group.ids).filter(id => hasMuseumSpare(state, id));
  const canSwap = museum.lastSwapWeek !== offer.week && !((inventory[offer.itemId] || 0) > 0 || museum.displayed.includes(offer.itemId));

  useEffect(() => { heading.current?.focus(); }, []);

  useEffect(() => {
    if (panel && dialog.current && !dialog.current.open) {
      dialog.current.showModal();
      panelHeading.current?.focus();
    }
  }, [panel]);

  const openPanel = (name: string, source: HTMLButtonElement) => {
    trigger.current = source;
    setMessage("");
    setPanel(name);
  };

  const closePanel = () => {
    setPanel(null);
    trigger.current?.focus();
  };

  const act = (action: MuseumAction) => {
    setMessage(barnabyMuseumAction(action) ?? "Barnaby couldn’t complete that action. Check what’s in your inventory or on display.");
    if (action.type === "trade" || action.type === "swap" || action.type === "rub" || action.type === "donate") status.current?.focus();
  };

  return (
    <div className="h-full overflow-y-auto bg-[#fbf3e3] pb-24 text-amber-950">
      <h1 ref={heading} tabIndex={-1} className="sr-only">Shoreline Museum</h1>
      <div className="relative mx-auto aspect-[2/3] w-full max-w-xl bg-amber-950">
        <Image src="/images/Lighthouse/barnaby-museum.webp" alt="" fill priority unoptimized className="object-fill" />
        {MUSEUM_CASES.map(({ name, ids }) => {
          const [left, top, width, height] = caseBounds[name];
          const count = ids.filter(id => museum.displayed.includes(id)).length;
          return (
            <button key={name} type="button" aria-haspopup="dialog" aria-label={`${name} display case, ${count} on display`}
              className={hotspot} style={{ left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%` }}
              onClick={event => openPanel(name, event.currentTarget)} />
          );
        })}
        <button type="button" aria-haspopup="dialog" aria-label="Talk to Barnaby the Hermit Crab"
          className={`${hotspot} left-[59%] top-[81%] h-[17%] w-[25%]`}
          onClick={event => openPanel("Barnaby", event.currentTarget)}>
          <Image src="/images/Cove/Hermit_Crab.png" alt="" fill unoptimized className="object-contain drop-shadow-lg" />
        </button>
      </div>
      <div className="mx-auto max-w-xl px-4 py-3">
        <button className={button} type="button" onClick={onBack}>Back to Lighthouse Library</button>
      </div>

      <dialog ref={dialog} aria-labelledby="museum-panel-heading" onClose={closePanel}
        className="max-h-[85dvh] w-[calc(100%-2rem)] max-w-xl overflow-y-auto rounded-2xl bg-[#fbf3e3] p-0 text-amber-950 shadow-xl backdrop:bg-slate-950/75">
        {panel && <>
          <div className="sticky top-0 z-10 flex items-center justify-between gap-3 bg-[#fbf3e3] p-4">
            <h2 id="museum-panel-heading" ref={panelHeading} tabIndex={-1} className="font-serif text-2xl font-bold">{panel === "Barnaby" ? "Barnaby the Hermit Crab" : panel}</h2>
            <button type="button" className={button} onClick={() => dialog.current?.close()}>Back to Museum</button>
          </div>
          <div className="space-y-4 px-4 pb-4">
            <p ref={status} tabIndex={-1} role="status" className="font-semibold">{message}</p>
            {MUSEUM_CASES.filter(group => group.name === panel).map(({ name, ids }) => {
              const available = ids.filter(id => inventory[id] > 0 || museum.displayed.includes(id));
              const missing = ids.filter(id => !available.includes(id) && museumFindHint(id));
              return (
                <section key={name} aria-label={`${name} collection`} className={card}>
                  <p className="mb-3">{ids.filter(id => museum.displayed.includes(id)).length} on display. {name === "Antiques"
                      ? "Restored donations stay in the museum. You can take back antiques you lent for display."
                      : "You can take a treasure back whenever you need it."}</p>
                  {available.length === 0 && <p>Bring Barnaby a find to start this case.</p>}
                  <ul className="space-y-3">
                    {available.map(id => {
                      const item = ITEMS[id];
                      const onDisplay = museum.displayed.includes(id);
                      const restoredProject = RESTORATION_PROJECTS.find((project) => restoredAntiqueId(project.id) === id);
                      return (
                        <li key={id} className="flex items-start gap-3 rounded-xl bg-amber-50 p-3">
                          {item.isEmoji ? <span aria-hidden="true" className="text-3xl">{item.icon}</span> :
                            <Image src={item.icon} alt="" width={56} height={56} unoptimized className="object-contain" />}
                          <div>
                            <h3 className="font-bold">{item.name}</h3>
                            <p>{onDisplay ? "On display" : restoredProject ? "Ready to donate" : "Ready to display"} · {inventory[id] || 0} in your inventory</p>
                            {item.artDescription && <p>{item.artDescription}</p>}
                            {museumFindHint(id) && <p>{museumFindHint(id)}</p>}
                            {restoredProject ? (
                              onDisplay ? <RestoredAntiqueExhibit project={restoredProject} /> : (
                                <details className="mt-2">
                                  <summary className="min-h-11 cursor-pointer py-2 font-semibold">Offer {item.name} to Barnaby</summary>
                                  <p className="mb-2">Barnaby will keep one copy in the Antiques Case.</p>
                                  <button type="button" className={button} onClick={() => act({ type: "donate", itemId: id })}>
                                    Donate {item.name} to museum
                                  </button>
                                </details>
                              )
                            ) : (
                              <button type="button" className={`mt-2 ${button}`} onClick={() => act({ type: onDisplay ? "return" : "display", itemId: id })}>
                                {onDisplay ? `Take back ${item.name}` : `Display ${item.name}`}
                              </button>
                            )}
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
                </section>
              );
            })}
            {panel === "Barnaby" && <>
                <p>“Hello, friend! Tap a case to see its treasures, or come see me if you have a spare find to trade.”</p>
              <section aria-labelledby="barnaby-trades" className={card}>
                <h3 id="barnaby-trades" className="font-serif text-xl font-bold">Barnaby’s Trade Counter</h3>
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
                <h3 id="collector-swap" className="font-serif text-xl font-bold">Weekly Collector Swap</h3>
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
                  <h3 id="fossil-rubbing" className="font-serif text-xl font-bold">Fossil Rubbing</h3>
                  {museum.fossilRubbing ? <p>Your ammonite rubbing is in the Lighthouse Library.</p> : <>
                    <p>Barnaby can make an impression of your ammonite spiral for the Library. You keep the fossil.</p>
                    <button type="button" className={`mt-2 ${button}`} onClick={() => act({ type: "rub" })}>Make an ammonite fossil rubbing</button>
                  </>}
                </section>
              )}
            </>}
          </div>
        </>}
      </dialog>
    </div>
  );
}
