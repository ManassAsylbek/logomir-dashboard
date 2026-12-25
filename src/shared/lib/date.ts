import i18n from "@/shared/config/i18n";

/**
 * Date helpers that follow the UI language. Kyrgyz locale data is patchy in
 * browsers, so "kg" falls back to Russian formatting (the same digits/order
 * people in Bishkek expect) rather than to English.
 */
// Without Kyrgyz data (Chrome) the browser doesn't throw, it answers in English.
const KYRGYZ = Intl.DateTimeFormat.supportedLocalesOf("ky-KG")[0] ?? "ru-RU";

export const getDateLocale = () => (i18n.language === "kg" ? KYRGYZ : "ru-RU");

const safeDate = (iso?: string | null) => {
  if (!iso) return null;
  const d = new Date(iso);

  return Number.isNaN(d.getTime()) ? null : d;
};

const fmt = (
  iso: string | null | undefined,
  options: Intl.DateTimeFormatOptions,
) => {
  const d = safeDate(iso);

  if (!d) return "";
  try {
    return d.toLocaleString(getDateLocale(), options);
  } catch {
    return d.toLocaleString("ru-RU", options);
  }
};

export const formatTime = (iso?: string | null) =>
  fmt(iso, { hour: "2-digit", minute: "2-digit" });

/** 12.03.2026 */
export const formatDate = (iso?: string | null) =>
  fmt(iso, { day: "2-digit", month: "2-digit", year: "numeric" });

/** 12 мар., 14:30 */
export const formatDayTime = (iso?: string | null) =>
  fmt(iso, {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

/** чт, 12 мар. */
export const formatWeekdayDate = (iso?: string | null) =>
  fmt(iso, { weekday: "short", day: "numeric", month: "short" });

/** "14:30–15:15" (end optional). */
export const formatTimeRange = (start?: string | null, end?: string | null) => {
  const s = formatTime(start);
  const e = formatTime(end);

  if (!s) return "";

  return e ? `${s}–${e}` : s;
};

export const isSameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

export const isPast = (iso?: string | null) => {
  const d = safeDate(iso);

  return d ? d.getTime() < Date.now() : false;
};

/** "YYYY-MM-DD" in the browser's time zone, the value of a date input. */
export const toDayValue = (value: string | number = Date.now()) => {
  const d = new Date(value);
  const pad = (n: number) => String(n).padStart(2, "0");

  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export const shiftDayValue = (day: string, days: number) => {
  const d = new Date(`${day}T00:00:00`);

  d.setDate(d.getDate() + days);

  return toDayValue(d.getTime());
};
