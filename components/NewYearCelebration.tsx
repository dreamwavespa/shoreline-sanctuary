"use client";

import { useEffect, useRef, useState } from "react";
import { ITEMS } from "@/lib/items";
import { NEW_YEAR_TITLE, NEW_YEAR_WISH_ITEMS, newYearWishKey } from "@/lib/new-year";
import { useGame } from "@/lib/store";

const normalize = (value: string) => value.trim().toLowerCase().replace(/\s+/g, " ");
const wishesAvailable = NEW_YEAR_WISH_ITEMS.map(([id, alias]) => ({ id, alias, name: ITEMS[id].name }));
const inputStyle = "mt-1 block min-h-11 w-full rounded-md bg-white px-3 text-indigo-950";
const buttonStyle = "min-h-11 rounded-md bg-teal-100 px-4 py-2 font-bold text-indigo-950 disabled:opacity-60";

export default function NewYearCelebration({ year, onClose }: { year: number; onClose: () => void }) {
  const { state, grantNewYearWishes, play } = useGame();
  const dialog = useRef<HTMLDialogElement>(null);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const claimed = state.crafted.includes(newYearWishKey(year));

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  useEffect(() => {
    if (countdown === null || countdown === 0) return;
    const timer = window.setTimeout(() => {
      if (countdown === 1) play("sparkle", 0.4);
      setCountdown(countdown - 1);
    }, 1400);
    return () => window.clearTimeout(timer);
  }, [countdown, play]);

  return (
    <dialog ref={dialog} aria-labelledby="new-year-title" onClose={onClose}
      className="m-auto max-h-[90dvh] w-[min(94vw,38rem)] overflow-y-auto rounded-2xl border border-teal-200 bg-indigo-950 p-5 text-white backdrop:bg-black/60">
      <button autoFocus type="button" className={buttonStyle} onClick={() => dialog.current?.close()}>Close celebration</button>
      <h2 id="new-year-title" className="my-4 text-2xl font-bold">{NEW_YEAR_TITLE}</h2>
      <div aria-hidden="true" className="relative mb-3 h-32 overflow-hidden rounded-xl bg-gradient-to-b from-slate-950 to-indigo-900">
        <div className="absolute left-1/2 top-0 h-full w-px bg-teal-200/40" />
        <div className="absolute left-1/2 size-10 -translate-x-1/2 rounded-full bg-gradient-to-br from-white via-teal-300 to-indigo-500 shadow-[0_0_24px_#5eead4] motion-safe:transition-[top] motion-safe:duration-700"
          style={{ top: countdown === null ? "8%" : `${8 + (3 - countdown) * 19}%` }} />
        {countdown === 0 && <div className="absolute inset-x-0 top-3 flex justify-around text-3xl"><span>🎆</span><span>🎇</span><span>🎆</span></div>}
      </div>
      <p role="status" aria-atomic="true" className="mb-3 min-h-6">
        {countdown === 0 ? "Happy New Year! The sea-glass ball has dropped and fireworks light up the sky." : countdown ?? ""}
      </p>
      <button type="button" className={buttonStyle} disabled={countdown !== null && countdown > 0} onClick={() => setCountdown(3)}>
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
    </dialog>
  );
}
