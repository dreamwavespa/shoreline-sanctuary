"use client";

import { useState } from "react";
import NewYearCelebration from "./NewYearCelebration";
import NewYearKeepsake from "./NewYearKeepsake";
import { NEW_YEAR_BALL } from "./new-year";
import { PreviewProvider, usePreviewGame } from "./preview-state";

const places = ["Beach", "Coconut Grove", "Cadence’s Nursery", "Lighthouse", "Cottage", "Explorer’s Notebook"] as const;
const buttonStyle = "min-h-11 rounded-md bg-teal-100 px-4 py-2 font-bold text-indigo-950";

function Activities() {
  const [place, setPlace] = useState<(typeof places)[number]>("Beach");
  const [dialog, setDialog] = useState<"celebration" | "cottage" | null>(null);
  const { state, date } = usePreviewGame();
  return <>
    <button type="button" className={buttonStyle} onClick={() => setDialog("celebration")}>
      Open the New Year’s Wishing Celebration
    </button>
    <label className="block">
      Visit an area
      <select className="ml-2 min-h-11 rounded bg-white px-2 text-indigo-950" value={place}
        onChange={event => setPlace(event.target.value as (typeof places)[number])}>
        {places.map(name => <option key={name}>{name}</option>)}
      </select>
    </label>
    <section key={place} aria-label={place} className="space-y-3 rounded-lg bg-indigo-900 p-4">
      <h2 className="text-xl font-bold">{place}</h2>
      {place === "Beach" && <NewYearKeepsake id="new-year-sparkler-lantern" place="beach" />}
      {place === "Coconut Grove" && <>
        <p>The Lighthouse Library clue leads to Coconut Grove.</p>
        <NewYearKeepsake id="new-year-tide-hourglass" place="grove" />
      </>}
      {place === "Cadence’s Nursery" && <>
        {!state.questProgress["new-year-cadence-wish"] && <p>Make a wish for Cadence at the celebration to find her surprise.</p>}
        <NewYearKeepsake id="new-year-starlight-rattle" place="nursery" />
      </>}
      {place === "Lighthouse" && <>
        {date.getDate() >= 3 && <p>Library clue. Look for the hourglass in Coconut Grove.</p>}
        <NewYearKeepsake id="new-year-firework-tea" place="lighthouse" />
      </>}
      {place === "Cottage" && <>
        <NewYearKeepsake id="new-year-sparkler-lantern" place="cottage" />
        <NewYearKeepsake id="new-year-tide-hourglass" place="cottage" />
        {state.inventory[NEW_YEAR_BALL] > 0 && <button type="button" className={buttonStyle} onClick={() => setDialog("cottage")}>
          Visit the sea-glass ball in the Seasonal Corner
        </button>}
      </>}
      {place === "Explorer’s Notebook" && <NewYearKeepsake id="new-year-tide-hourglass" place="notebook" />}
    </section>
    <p role="status">Keepsakes collected: {Object.keys(state.inventory).filter(id => id.startsWith("new-year-")).length} of 5.</p>
    {dialog && <NewYearCelebration year={dialog === "celebration" ? date.getFullYear() : null}
      onClose={() => setDialog(null)} onSeasonalEvent={() => setDialog("celebration")} />}
  </>;
}

export default function Preview() {
  const [day, setDay] = useState(7);
  const [attempt, setAttempt] = useState(0);
  return <main className="mx-auto max-w-xl space-y-4 bg-indigo-950 p-5 text-white">
    <h1 className="text-2xl font-bold">New Year’s Activities Preview</h1>
    <p>January 7 opens every clue. Choose an earlier day to test when clues become available. This page keeps its own progress until you reload.</p>
    <label className="block">
      Preview date
      <select className="ml-2 min-h-11 rounded bg-white px-2 text-indigo-950" value={day}
        onChange={event => setDay(Number(event.target.value))}>
        {Array.from({ length: 7 }, (_, index) => index + 1).map(date =>
          <option key={date} value={date}>January {date}</option>)}
      </select>
    </label>
    <PreviewProvider key={attempt} day={day}><Activities /></PreviewProvider>
    <button type="button" className={buttonStyle} onClick={() => setAttempt(previous => previous + 1)}>
      Restart preview
    </button>
  </main>;
}
