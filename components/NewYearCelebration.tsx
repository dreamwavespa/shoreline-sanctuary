"use client";

import Image from "next/image";
import NewYearFireworks, { useFireworksSound } from "./NewYearFireworks";
import { useEffect, useRef, useState } from "react";
import { ITEMS } from "@/lib/items";
import {
  CADENCE_NEW_YEAR_WISH, NEW_YEAR_ART, NEW_YEAR_BALL, NEW_YEAR_KEEPSAKE_IDS, NEW_YEAR_KEEPSAKES,
  NEW_YEAR_TITLE, NEW_YEAR_WISH_ITEMS, newYearBallStyle, newYearWishKey,
} from "@/lib/new-year";
import { useGame } from "@/lib/store";

const normalize = (value: string) => value.trim().toLowerCase().replace(/\s+/g, " ");
const wishesAvailable = NEW_YEAR_WISH_ITEMS.map(([id, alias]) => ({ id, alias, name: ITEMS[id].name }));
const inputStyle = "mt-1 block min-h-11 w-full rounded-md bg-white px-3 text-indigo-950";
const buttonStyle = "min-h-11 rounded-md bg-teal-100 px-4 py-2 font-bold text-indigo-950 disabled:opacity-60";

export default function NewYearCelebration({ year, onClose, seasonalEvent, onSeasonalEvent }: {
  year: number | null; onClose: () => void; seasonalEvent?: string; onSeasonalEvent: () => void;
}) {
  const { state, grantNewYearWishes, collectNewYearKeepsake, makeCadenceNewYearWish, play } = useGame();
  const { prepare: prepareFireworks, play: playFireworks, stop: stopFireworks } = useFireworksSound();
  const volume = state.audio.master;
  const dialog = useRef<HTMLDialogElement>(null);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [huntMessage, setHuntMessage] = useState("");
  const claimed = year !== null && state.crafted.includes(newYearWishKey(year));
  const cadenceWished = !!state.questProgress[CADENCE_NEW_YEAR_WISH];
  const ball = newYearBallStyle();
  const day = new Date().getDate();
  const title = year === null ? "New Year Sea-Glass Ball" : NEW_YEAR_TITLE;

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  useEffect(() => {
    if (countdown === null || countdown === 0) return;
    const timer = window.setTimeout(() => {
      if (countdown === 1) {
        play("newYearBall", 0.4);
        playFireworks(volume);
        if (collectNewYearKeepsake(NEW_YEAR_BALL)) {
          setHuntMessage("The sea-glass ball is yours to keep. You can visit it in the Cottage’s Seasonal Corner year-round.");
        }
      }
      setCountdown(countdown - 1);
    }, 1400);
    return () => window.clearTimeout(timer);
  }, [countdown, collectNewYearKeepsake, play, playFireworks, volume]);

  return (
    <dialog ref={dialog} aria-labelledby="new-year-title" onClose={onClose}
      className="m-auto max-h-[90dvh] w-[min(94vw,38rem)] overflow-y-auto rounded-2xl border border-teal-200 bg-indigo-950 p-5 text-white backdrop:bg-black/60">
      <button autoFocus type="button" className={buttonStyle} onClick={() => dialog.current?.close()}>Close celebration</button>
      <h2 id="new-year-title" className="my-4 text-2xl font-bold">{title}</h2>
      {year !== null ? <>
      <div aria-hidden="true" className="relative mb-3 h-32 overflow-hidden rounded-xl bg-gradient-to-b from-slate-950 to-indigo-900">
        <div className="absolute left-1/2 top-0 h-full w-px bg-teal-200/40" />
        <Image src={NEW_YEAR_ART + ball.file} alt="" width={48} height={48} unoptimized
          className="absolute left-1/2 size-12 -translate-x-1/2 object-contain motion-safe:transition-[top] motion-safe:duration-700"
          style={{ top: countdown === null ? "6%" : `${6 + (3 - countdown) * 18}%` }} />
        {countdown === 0 && <NewYearFireworks />}
      </div>
      <p role="status" aria-atomic="true" className="mb-3 min-h-6">
        {countdown === 0 ? "Happy New Year! The sea-glass ball has dropped and fireworks light up the sky." : countdown ?? ""}
      </p>
      <button type="button" className={buttonStyle} disabled={countdown !== null && countdown > 0} onClick={() => {
        stopFireworks();
        prepareFireworks();
        setCountdown(3);
      }}>
        {countdown === 0 ? "Replay the ball drop" : "Start the sea-glass ball drop"}
      </button>
      <form className="mt-5 space-y-3" onSubmit={event => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const ids = [1, 2, 3].map(index => {
          const wish = normalize(String(form.get(`wish${index}`) ?? ""));
          return wishesAvailable.find(item => normalize(item.name) === wish || item.alias === wish)?.id;
        });
        const requested = ids.filter((id): id is NonNullable<typeof id> => id !== undefined);
        if (requested.length !== 3 || new Set(requested).size !== 3) {
          setMessage("Enter three different item names from the wishing list.");
          return;
        }
        const rewards = grantNewYearWishes(requested);
        setMessage(rewards.length
          ? `Your wishes came true! You received ${rewards.map(id => ITEMS[id].name).join(", ")}.`
          : "The celebration is closed or your wishes have already been granted this year.");
      }}>
        <h3 className="text-xl font-bold">Make three wishes</h3>
        {claimed ? <p>You’ve already made your wishes for {year}.</p> : <>
          <p id="new-year-wishing-list">Choose three different items and type their names. Wishing list: {wishesAvailable.map(item => item.name).join(", ")}.</p>
          {[1, 2, 3].map(index => <label key={index} className="block font-semibold">
            Wish {index}
            <input className={inputStyle} name={`wish${index}`} aria-describedby={index === 1 ? "new-year-wishing-list" : undefined} required />
          </label>)}
          <button className={buttonStyle} type="submit">Make my wishes</button>
        </>}
        <p role="status" aria-atomic="true">{message}</p>
      </form>
      <section className="mt-5 space-y-3" aria-labelledby="new-year-hunt-title">
        <h3 id="new-year-hunt-title" className="text-xl font-bold">New Year’s keepsake hunt</h3>
        <ul className="space-y-2">
          {NEW_YEAR_KEEPSAKE_IDS.map(id => {
            const item = NEW_YEAR_KEEPSAKES[id];
            const found = !!state.notebookDiscovered[id] || (state.inventory[id] ?? 0) > 0;
            return <li key={id} className="rounded-xl bg-white/10 p-3">
              <strong>{item.name}</strong>
              <p>{found ? "Found" : id === "new-year-starlight-rattle" && cadenceWished ? "Visit Cadence’s nursery for a surprise." : day >= item.day ? item.clue : `Clue opens January ${item.day}.`}</p>
              {id === "new-year-starlight-rattle" && !found && day >= item.day && (
                <button className={buttonStyle + " mt-2"} type="button" aria-disabled={cadenceWished} onClick={() => {
                  if (!cadenceWished && makeCadenceNewYearWish()) setHuntMessage("Your wish for Cadence is on its way. Visit her nursery for a surprise.");
                }}>{cadenceWished ? "Wish for Cadence sent" : "Make a wish for Cadence"}</button>
              )}
            </li>;
          })}
        </ul>
        <p role="status" aria-atomic="true">{huntMessage}</p>
      </section>
      </> : <>
        <Image src={NEW_YEAR_ART + ball.file} width={144} height={144} alt={ball.colors + " sea glass"}
          unoptimized className="mx-auto size-36 object-contain" />
        <form className="space-y-3" onSubmit={event => {
          event.preventDefault();
          const form = event.currentTarget;
          const wish = String(new FormData(form).get("wish") ?? "").trim();
          if (!wish) return;
          play("newYearBall", 0.35);
          setMessage("The sea glass glimmers as your wish drifts out to sea.");
          form.reset();
        }}>
          <label className="block font-semibold">Your wish
            <input name="wish" className={inputStyle} required maxLength={200} onChange={() => setMessage("")} />
          </label>
          <button className={buttonStyle} type="submit">Make a wish</button>
          <p role="status" aria-atomic="true">{message}</p>
        </form>
        {seasonalEvent && <button type="button" className={buttonStyle + " mt-3"} onClick={onSeasonalEvent}>{seasonalEvent}</button>}
      </>}
    </dialog>
  );
}
