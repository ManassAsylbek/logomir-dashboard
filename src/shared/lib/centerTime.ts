import { getDateLocale } from "./date";

/**
 * Calendar of the centre. The schedule is kept in Bishkek time (UTC+6, no
 * summer time) whatever the time zone of the browser. Days are "YYYY-MM-DD",
 * times are "HH:MM".
 */
const OFFSET = "+06:00";
const OFFSET_MS = 6 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

const wall = (value: string | number) =>
  new Date(new Date(value).getTime() + OFFSET_MS).toISOString();

export const centerDay = (value: string | number = Date.now()) =>
  wall(value).slice(0, 10);

export const centerTime = (value: string | number) => wall(value).slice(11, 16);

export const toCenterIso = (day: string, time: string) =>
  `${day}T${time.length === 5 ? `${time}:00` : time}${OFFSET}`;

const utc = (day: string) => Date.parse(`${day}T00:00:00Z`);
const fromUtc = (ms: number) => new Date(ms).toISOString().slice(0, 10);

/** A real calendar date, not just the right number of digits. */
export const isDay = (day: string | null | undefined): day is string =>
  Boolean(day) &&
  /^\d{4}-\d{2}-\d{2}$/.test(day!) &&
  !Number.isNaN(utc(day!)) &&
  fromUtc(utc(day!)) === day;

export const addDays = (day: string, days: number) =>
  fromUtc(utc(day) + days * DAY_MS);

/** Days in the range, both ends included. */
export const countDays = (from: string, to: string) =>
  Math.round((utc(to) - utc(from)) / DAY_MS) + 1;

/** The API's weekday: 1 — Monday … 7 — Sunday (JS has Sunday as 0). */
export const isoWeekday = (day: string) => new Date(utc(day)).getUTCDay() || 7;

export const weekStart = (day: string) => addDays(day, 1 - isoWeekday(day));

/** Last day of the month that starts on `day`: 28 Dec → 27 Jan. */
export const monthEnd = (day: string) => {
  const [year, month, date] = day.split("-").map(Number);
  // Day 0 of the month after next = last day of the next month.
  const lastOfNext = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();

  return addDays(
    fromUtc(Date.UTC(year, month, Math.min(date, lastOfNext))),
    -1,
  );
};

export const formatDay = (day: string, options: Intl.DateTimeFormatOptions) => {
  const date = new Date(utc(day));
  const utcOptions = { ...options, timeZone: "UTC" };

  try {
    return date.toLocaleDateString(getDateLocale(), utcOptions);
  } catch {
    return date.toLocaleDateString("ru-RU", utcOptions);
  }
};
