"use client";

import { useEffect, useState } from "react";
import { shorelineDayKey } from "@/lib/shoreline-day";

export function useShorelineDay() {
  const [day, setDay] = useState("");
  useEffect(() => {
    const update = () => setDay(shorelineDayKey());
    update();
    const timer = window.setInterval(update, 10_000);
    window.addEventListener("focus", update);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", update);
    };
  }, []);
  return day;
}
