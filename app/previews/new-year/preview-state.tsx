"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import {
  CADENCE_NEW_YEAR_WISH, LANTERN_BY_THE_SHORE, NEW_YEAR_BALL, newYearKeepsakeAvailable,
  newYearRewards, newYearWishKey, type NewYearKeepsakeId,
} from "./new-year";

const SOUNDS: Record<string, string> = {
  newYearTea: "firework_fizz_tea_set.mp3",
  newYearBall: "sanctuary_sea_glass_ball.mp3",
  newYearLantern: "sparkler_sea_glass_lantern.mp3",
  newYearRattle: "starlight_rattle.mp3",
  newYearHourglass: "tide_turned_hourglass.mp3",
};

function usePreviewState(day: number) {
  const date = new Date(2027, 0, day, 12);
  const [inventory, setInventory] = useState<Record<string, number>>({});
  const [crafted, setCrafted] = useState<string[]>([]);
  const [questProgress, setQuestProgress] = useState<Record<string, boolean>>({});
  const sounds = useRef(new Map<string, HTMLAudioElement>());

  useEffect(() => {
    const players = sounds.current;
    return () => players.forEach(player => player.pause());
  }, []);

  const play = useCallback((key: string, volume = 0.4) => {
    const file = SOUNDS[key];
    if (!file) return;
    const player = sounds.current.get(key) ?? new Audio("/audio/new-year/" + file);
    sounds.current.set(key, player);
    player.currentTime = 0;
    player.volume = volume;
    void player.play().catch(() => {});
  }, []);

  const collectNewYearKeepsake = useCallback((id: NewYearKeepsakeId | typeof NEW_YEAR_BALL) => {
    if (inventory[id] || (id !== NEW_YEAR_BALL &&
        !newYearKeepsakeAvailable(id, !!questProgress[CADENCE_NEW_YEAR_WISH], new Date(2027, 0, day, 12)))) {
      return false;
    }
    setInventory(previous => ({ ...previous, [id]: 1 }));
    return true;
  }, [day, inventory, questProgress]);

  function grantNewYearWishes(ids: readonly string[]) {
    const key = newYearWishKey(date.getFullYear());
    const rewards = crafted.includes(key) ? [] : newYearRewards(ids);
    if (rewards.length) {
      setCrafted(previous => [...previous, key]);
      setInventory(previous => {
        const next = { ...previous };
        for (const id of rewards) next[id] = (next[id] ?? 0) + 1;
        return next;
      });
    }
    return rewards;
  }

  function makeCadenceNewYearWish() {
    if (!newYearKeepsakeAvailable("new-year-starlight-rattle", true, date)) return false;
    setQuestProgress(previous => ({ ...previous, [CADENCE_NEW_YEAR_WISH]: true }));
    return true;
  }

  function toggleNewYearLantern() {
    setQuestProgress(previous => ({ ...previous, [LANTERN_BY_THE_SHORE]: !previous[LANTERN_BY_THE_SHORE] }));
  }

  const notebookDiscovered: Record<string, boolean> = {};
  return {
    date, state: { inventory, crafted, questProgress, notebookDiscovered, audio: { master: 1, ambience: 0.65 } },
    play, collectNewYearKeepsake, grantNewYearWishes, makeCadenceNewYearWish, toggleNewYearLantern,
  };
}

const PreviewContext = createContext<ReturnType<typeof usePreviewState> | null>(null);

export function PreviewProvider({ day, children }: { day: number; children: ReactNode }) {
  const game = usePreviewState(day);
  return <PreviewContext.Provider value={game}>{children}</PreviewContext.Provider>;
}

export function usePreviewGame() {
  const game = useContext(PreviewContext);
  if (!game) throw new Error("PreviewProvider is required");
  return game;
}
