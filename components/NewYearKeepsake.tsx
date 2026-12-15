"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  CADENCE_NEW_YEAR_WISH, LANTERN_BY_THE_SHORE, NEW_YEAR_ART, NEW_YEAR_KEEPSAKES,
  newYearKeepsakeAvailable, type NewYearKeepsakeId,
} from "@/lib/new-year";
import { useGame } from "@/lib/store";
import styles from "./NewYearKeepsake.module.css";

type Place = "beach" | "cottage" | "grove" | "nursery" | "lighthouse" | "notebook";

export default function NewYearKeepsake({ id, place, className = "" }: {
  id: NewYearKeepsakeId; place: Place; className?: string;
}) {
  const { state, collectNewYearKeepsake, toggleNewYearLantern, play } = useGame();
  const [message, setMessage] = useState("");
  const [effect, setEffect] = useState(0);
  const [lit, setLit] = useState(false);
  const [listening, setListening] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const item = NEW_YEAR_KEEPSAKES[id];
  const hotspot = place === "beach" || place === "grove";
  const found = !!state.notebookDiscovered[id] || (state.inventory[id] ?? 0) > 0;
  const lantern = id === "new-year-sparkler-lantern";
  const tea = id === "new-year-firework-tea";
  const hourglass = id === "new-year-tide-hourglass";
  const shore = !!state.questProgress[LANTERN_BY_THE_SHORE];
  const visible = found
    ? hourglass ? place !== "grove" || !!message : !lantern || (place === "beach" ? shore : !shore)
    : place !== "cottage" && place !== "notebook" && newYearKeepsakeAvailable(id, !!state.questProgress[CADENCE_NEW_YEAR_WISH]);

  useEffect(() => {
    if (audio.current) audio.current.volume = state.audio.master * state.audio.ambience * 0.45;
  }, [state.audio.master, state.audio.ambience, visible]);

  useEffect(() => {
    const player = audio.current;
    return () => player?.pause();
  }, [visible]);

  useEffect(() => {
    if (!listening) return;
    const player = audio.current;
    const timer = window.setTimeout(() => {
      player?.pause();
      setListening(false);
      setMessage("The sound of the waves fades.");
    }, 180_000);
    return () => {
      window.clearTimeout(timer);
      player?.pause();
    };
  }, [listening]);

  useEffect(() => {
    if (!effect) return;
    const timer = window.setTimeout(() => setEffect(0), tea ? 2600 : 1500);
    return () => window.clearTimeout(timer);
  }, [effect, tea]);

  if (!visible && !message && !(found && lantern && place === "cottage")) return null;

  const interact = () => {
    if (!found) {
      if (collectNewYearKeepsake(id)) setMessage(`You found ${item.name}. It’s in your inventory.`);
      return;
    }
    if (hourglass) {
      const player = audio.current;
      if (listening) {
        player?.pause();
        setListening(false);
        setMessage("The waves are quiet.");
      } else if (player) {
        play(item.sound, 0.4);
        player.currentTime = 0;
        void player.play().then(() => {
          if (audio.current !== player) {
            player.pause();
            return;
          }
          setListening(true);
          setMessage(item.effect);
        }).catch(() => setMessage("The waves couldn’t play. Try flipping the hourglass again."));
      }
      return;
    }
    if (lantern) {
      setLit(!lit);
      if (lit) {
        setEffect(0);
        setMessage("The lantern is unlit.");
        return;
      }
    }
    play(item.sound, 0.4);
    setEffect(value => value + 1);
    setMessage(lantern ? "The lantern glows warmly. Golden sparks rise and a gentle chime rings." : item.effect);
  };

  const label = found ? listening ? "Stop hourglass waves" : lantern && lit ? "Turn off the Sparkler Sea Glass Lantern" : item.action : `Investigate ${item.name}`;
  return (
    <div className={`relative inline-flex flex-col items-start gap-1 text-sm ${className}`}>
      {visible && <button type="button" aria-label={label} onClick={interact}
        className="relative flex min-h-11 items-center gap-2 rounded-xl bg-slate-950/65 px-2 py-1 text-left text-white focus-visible:outline focus-visible:outline-amber-300">
        <span className={lit ? styles.artwork + " " + styles.lit : styles.artwork}>
          <Image width={64} height={64} src={NEW_YEAR_ART + item.image} alt="" unoptimized
            className="size-12 object-contain drop-shadow-lg sm:size-16" />
          {effect > 0 && <span key={effect} aria-hidden="true"
            className={lantern ? styles.sparkles : tea ? styles.bubbles : "pointer-events-none absolute -top-3 left-2 text-2xl text-amber-200 motion-safe:animate-bounce"}>
            {lantern ? <><span>✦</span><span>✧</span><span>✦</span><span>✧</span><span>✦</span></>
              : tea ? <><span /><span /><span /><span /><span /></>
              : <>{item.ornament} {item.ornament} {item.ornament}</>}
          </span>}
        </span>
        {!hotspot && <span>{label}</span>}
      </button>}
      {hourglass && visible && <audio ref={audio} src="/audio/listen-to-shell/waves.mp3" loop preload="none" />}
      {found && lantern && place === "cottage" && <button type="button" onClick={() => {
        toggleNewYearLantern();
        setMessage(shore ? "The lantern is back in the Cottage." : "The lantern is on display at the Beach.");
      }} className="min-h-11 rounded-lg bg-amber-100 px-3 font-semibold text-amber-950">
        {shore ? "Bring lantern back to the Cottage" : "Place lantern along the shore"}
      </button>}
      <p role="status" aria-atomic="true" className={hotspot ? "sr-only" : "rounded bg-white px-2 font-semibold text-slate-900"}>{message}</p>
    </div>
  );
}
