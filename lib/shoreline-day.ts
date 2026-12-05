import { localDateKey } from "./customSandArt";

export const SHORELINE_SUNRISE = 6;

export function shorelineDayKey(now = new Date()) {
  const day = new Date(now);
  if (day.getHours() < SHORELINE_SUNRISE) day.setDate(day.getDate() - 1);
  return localDateKey(day);
}

export function checkedThisShorelineDay(saved: string | undefined, today: string) {
  if (!saved || !today) return false;
  // Earlier versions stored some daily checks with unpadded UTC dates.
  const [year, month, day] = saved.split("-");
  if (!month || !day) return false;
  return [year, month.padStart(2, "0"), day.padStart(2, "0")].join("-") >= today;
}
