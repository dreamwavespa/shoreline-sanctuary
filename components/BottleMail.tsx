"use client";

import { useEffect, useRef, useState } from "react";
import {
  availableBottleTopics, BOTTLE_NOTE_LIMIT, BOTTLE_PAPER, BOTTLE_TOPICS, EMPTY_BOTTLE,
  type BottleTopicId,
} from "@/lib/bottleMail";
import { ITEMS } from "@/lib/items";
import { useGame } from "@/lib/store";

const buttonClass = "min-h-11 rounded-xl bg-teal-800 px-4 py-2 font-semibold text-white disabled:bg-stone-200 disabled:text-stone-700";

export default function BottleMail({ onClose }: { onClose: () => void }) {
  const { state, sendBottleLetter, openBottleReply } = useGame();
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const reviewHeading = useRef<HTMLHeadingElement>(null);
  const topicField = useRef<HTMLSelectElement>(null);
  const [topicId, setTopicId] = useState<BottleTopicId | "">("");
  const [note, setNote] = useState("");
  const [reviewing, setReviewing] = useState(false);
  const [status, setStatus] = useState("");
  const [now, setNow] = useState(Date.now);
  const topics = availableBottleTopics(state);
  const topic = topicId ? BOTTLE_TOPICS[topicId] : null;
  const pending = state.bottleLetters.find(letter => !letter.opened);
  const replyReady = pending !== undefined && pending.arrivesAt <= now;
  const paper = state.inventory[BOTTLE_PAPER] || 0;
  const bottles = state.inventory[EMPTY_BOTTLE] || 0;
  const opened = state.bottleLetters.filter(letter => letter.opened);

  useEffect(() => {
    dialog.current?.showModal();
    heading.current?.focus();
  }, []);

  useEffect(() => {
    if (reviewing) reviewHeading.current?.focus();
  }, [reviewing]);

  useEffect(() => {
    if (!pending || replyReady) return;
    const timer = window.setTimeout(() => setNow(Date.now()), Math.max(0, pending.arrivesAt - Date.now()));
    return () => window.clearTimeout(timer);
  }, [pending, replyReady]);

  return (
    <dialog ref={dialog} onClose={onClose} aria-labelledby="bottle-mail-title"
      className="max-h-[85dvh] w-[calc(100%-1.5rem)] max-w-xl overflow-y-auto rounded-2xl bg-amber-50 p-5 text-stone-900 shadow-xl backdrop:bg-slate-950/70">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="bottle-mail-title" ref={heading} tabIndex={-1} className="font-serif text-2xl font-bold">Messages from Shoreline</h2>
        <button type="button" onClick={() => dialog.current?.close()} className={buttonClass}>Close</button>
      </div>
      <p role="status" aria-atomic="true" className={status ? "mt-3 font-semibold text-teal-900" : "sr-only"}>{status}</p>

      {pending ? (
        <section className="mt-4 space-y-3" aria-labelledby="bottle-reply-title">
          <h3 id="bottle-reply-title" className="text-lg font-bold">Reply from {BOTTLE_TOPICS[pending.topicId].recipient}</h3>
          <p role="status">{replyReady ? "A reply has washed up at the pavilion." : "Your bottle is on its way. Check the pavilion for a reply in about five minutes."}</p>
          {replyReady && <button type="button" className={buttonClass} onClick={() => {
            if (openBottleReply()) {
              setStatus(`${pending.reply}${pending.gift ? ` Gift received: ${ITEMS[pending.gift].name}.` : ""}`);
              heading.current?.focus();
            }
          }}>Open the reply bottle</button>}
        </section>
      ) : reviewing && topic && topicId ? (
        <section className="mt-4 space-y-3" aria-labelledby="bottle-review-title">
          <h3 id="bottle-review-title" ref={reviewHeading} tabIndex={-1} className="text-lg font-bold">Review your letter to {topic.recipient}</h3>
          <p>{topic.prompt}</p>
          {note.trim() && <p className="whitespace-pre-wrap break-words">{note.trim()}</p>}
          <p>Sending uses one sheet of writing paper and one empty bottle.</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={buttonClass} onClick={() => {
              setReviewing(false);
              requestAnimationFrame(() => topicField.current?.focus());
            }}>Edit letter</button>
            <button type="button" className={buttonClass} onClick={() => {
              if (!sendBottleLetter(topicId, note)) {
                setStatus("Your bottle could not be sent. Check your writing paper and empty bottles.");
                return;
              }
              setNow(Date.now());
              setReviewing(false);
              setTopicId("");
              setNote("");
              setStatus(`Your bottle is on its way to ${topic.recipient}.`);
              heading.current?.focus();
            }}>Send bottle</button>
          </div>
        </section>
      ) : (
        <form className="mt-4 space-y-3" onSubmit={event => {
          event.preventDefault();
          if (topicId && paper && bottles) {
            setStatus("");
            setReviewing(true);
          }
        }}>
          <p>You have {paper} writing {paper === 1 ? "sheet" : "sheets"} and {bottles} empty {bottles === 1 ? "bottle" : "bottles"}.</p>
          {!paper && <p>Look for writing paper at Seaweed and Salt.</p>}
          {!bottles && <p>Open a frosted bottle at the pavilion to get an empty bottle.</p>}
          <label className="block font-semibold" htmlFor="bottle-letter-topic">What would you like to send?</label>
          <select id="bottle-letter-topic" ref={topicField} required value={topicId}
            onChange={event => setTopicId(event.target.value as BottleTopicId | "")}
            className="min-h-11 w-full rounded-lg border border-stone-500 bg-white px-2">
            <option value="">Choose a message</option>
            <optgroup label="Wishes">
              {topics.filter(id => BOTTLE_TOPICS[id].kind === "wish").map(id => (
                <option key={id} value={id}>{BOTTLE_TOPICS[id].label} — {BOTTLE_TOPICS[id].recipient}</option>
              ))}
            </optgroup>
            {topics.some(id => BOTTLE_TOPICS[id].kind === "discovery") && <optgroup label="Discoveries">
              {topics.filter(id => BOTTLE_TOPICS[id].kind === "discovery").map(id => (
                <option key={id} value={id}>{BOTTLE_TOPICS[id].label} — {BOTTLE_TOPICS[id].recipient}</option>
              ))}
            </optgroup>}
          </select>
          {topic && <p>{topic.prompt}</p>}
          <label className="block font-semibold" htmlFor="bottle-letter-note">Add your own words (optional)</label>
          <textarea id="bottle-letter-note" value={note} onChange={event => setNote(event.target.value)}
            maxLength={BOTTLE_NOTE_LIMIT} rows={3} className="w-full rounded-lg border border-stone-500 bg-white p-2" />
          <button type="submit" className={buttonClass} disabled={!topic || !paper || !bottles}>Review letter</button>
        </form>
      )}

      {opened.length > 0 && (
        <section className="mt-5 border-t border-amber-300 pt-3" aria-labelledby="bottle-letter-journal">
          <h3 id="bottle-letter-journal" className="text-lg font-bold">Letter Journal</h3>
          <ul className="mt-2 space-y-2">
            {opened.slice().reverse().map(letter => {
              const sent = BOTTLE_TOPICS[letter.topicId];
              return (
                <li key={letter.arrivesAt}>
                  <details className="rounded-lg bg-white p-3">
                    <summary className="cursor-pointer font-semibold">{sent.recipient} · {sent.label}</summary>
                    <p className="mt-2 font-semibold">Your letter</p>
                    <p>{sent.prompt}</p>
                    {letter.note && <p className="whitespace-pre-wrap break-words">{letter.note}</p>}
                    <p className="mt-2 font-semibold">{sent.recipient}’s reply</p>
                    <p>{letter.reply}</p>
                    {letter.gift && <p className="mt-1">Gift received: {ITEMS[letter.gift].name}</p>}
                  </details>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </dialog>
  );
}
