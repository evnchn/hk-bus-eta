import { EtaDb, Freq, RouteListEntry } from "./type";

export const isSafari = (() => {
  try {
    return Boolean(
      navigator &&
        navigator.userAgent &&
        navigator.userAgent.includes("Safari/") &&
        !(
          navigator.userAgent.includes("Chrome/") ||
          navigator.userAgent.includes("Chromium/")
        ),
    );
  } catch {
    return false;
  }
})();

// fancy handling for timezone, not recommend to use it unless you know what's going on
// i.e, calling isHoliday(holidays, new Date()) is checking if it was being a holiday at the moment of 8 hours ago
const isHoliday = (holidays: string[], utcDate: Date): boolean => {
  if (utcDate.getUTCDay() === 0) return true;
  return holidays.includes(
    String(utcDate.getUTCFullYear()) +
      String(utcDate.getUTCMonth() + 1).padStart(2, "0") +
      String(utcDate.getUTCDate()).padStart(2, "0"),
  );
};

const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;

export const getUpcomingFerry = ({
  holidays,
  serviceDayMap,
  date,
  freq,
}: {
  holidays: string[];
  serviceDayMap: EtaDb["serviceDayMap"];
  freq: RouteListEntry["freq"];
  date: Date;
}): string[] => {
  if (freq === null) {
    return [];
  }

  // read as UTC, these give Hong Kong wall time
  const now = Math.floor(date.getTime() / MINUTE) * MINUTE + 8 * 60 * MINUTE;
  const today = now - (now % DAY);
  const ret = new Set<string>();
  // sailings after midnight are listed under the day before, e.g. "2530"
  for (const midnight of [today - DAY, today, today + DAY]) {
    const day = new Date(midnight);
    const weekday = isHoliday(holidays, day) ? 0 : day.getUTCDay();
    for (const serviceKey in freq) {
      if (serviceDayMap[serviceKey][weekday] !== "1") continue;
      for (const tp in freq[serviceKey]) {
        const minutes =
          parseInt(tp.slice(0, 2), 10) * 60 + parseInt(tp.slice(2), 10);
        const time = midnight + minutes * MINUTE;
        if (time >= now && time < now + DAY) {
          ret.add(new Date(time).toISOString().replace("Z", "+08:00"));
        }
      }
    }
  }
  return [...ret].sort();
};
