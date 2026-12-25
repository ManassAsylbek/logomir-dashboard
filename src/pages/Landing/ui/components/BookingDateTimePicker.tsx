import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@heroui/theme";
import { CalendarCheck, ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslation } from "react-i18next";

import { FOCUS_RING } from "./landingUi";

import { getDateLocale } from "@/shared/lib/date";

/*
 * Day strip + time slots for the booking wizard. Replaces the browser's
 * <input type="datetime-local">, which looked different in every browser
 * (and showed mm/dd/yyyy with AM/PM in Chrome).
 *
 * The value stays a local "YYYY-MM-DDTHH:mm" string, so the modal's ISO
 * conversion and "must be in the future" check keep working unchanged.
 */

/** How many days ahead a parent can pick. */
const DAYS_AHEAD = 21;
/** Today's slots must start at least this far from now. */
const LEAD_MINUTES = 60;

type Period = "morning" | "day" | "evening";

/** Half-hour slots the center usually works; the exact time is confirmed by phone. */
const SLOTS: Record<Period, string[]> = {
  morning: ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30"],
  day: ["12:00", "12:30", "13:00", "13:30", "14:00", "14:30", "15:00", "15:30"],
  evening: [
    "16:00",
    "16:30",
    "17:00",
    "17:30",
    "18:00",
    "18:30",
    "19:00",
    "19:30",
  ],
};

const PERIODS: Period[] = ["morning", "day", "evening"];

const PERIOD_FALLBACK: Record<Period, string> = {
  morning: "Утро",
  day: "День",
  evening: "Вечер",
};

const pad = (n: number) => String(n).padStart(2, "0");

const toDateKey = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

const fromDateKey = (key: string) => {
  const [y, m, d] = key.split("-").map(Number);

  return new Date(y, m - 1, d);
};

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** "дек." → "дек" */
const stripDot = (s: string) => s.replace(/\.$/, "");

/** A slot is bookable when it starts at least LEAD_MINUTES from now. */
const isSlotAvailable = (dateKey: string, time: string, now: Date) => {
  const [h, m] = time.split(":").map(Number);
  const slot = fromDateKey(dateKey);

  slot.setHours(h, m, 0, 0);

  return slot.getTime() - now.getTime() >= LEAD_MINUTES * 60_000;
};

const availableIn = (dateKey: string, period: Period, now: Date) =>
  SLOTS[period].filter((t) => isSlotAvailable(dateKey, t, now));

const periodOf = (time: string): Period =>
  (PERIODS.find((p) => SLOTS[p].includes(time)) ?? "morning") as Period;

interface BookingDateTimePickerProps {
  /** Local "YYYY-MM-DDTHH:mm", or "" when nothing is picked. */
  value: string;
  onChange: (value: string) => void;
  /** id of the step title, used to name the groups for screen readers. */
  labelledBy?: string;
  invalid?: boolean;
}

export function BookingDateTimePicker({
  value,
  onChange,
  labelledBy,
  invalid,
}: BookingDateTimePickerProps) {
  const { t } = useTranslation();
  const locale = getDateLocale();
  const now = useMemo(() => new Date(), []);

  // Days with at least one bookable slot.
  const days = useMemo(() => {
    const list: { key: string; date: Date }[] = [];

    for (let i = 0; list.length < DAYS_AHEAD && i < DAYS_AHEAD + 1; i++) {
      const date = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() + i,
      );
      const key = toDateKey(date);

      if (PERIODS.some((p) => availableIn(key, p, now).length > 0)) {
        list.push({ key, date });
      }
    }

    return list;
  }, [now]);

  const todayKey = toDateKey(now);
  const tomorrowKey = toDateKey(
    new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1),
  );

  const valueDate = value.slice(0, 10);
  const valueTime = value.slice(11, 16);

  // The day can be chosen before the time, so it lives in its own state.
  const [dateKey, setDateKey] = useState(
    () => valueDate || days[0]?.key || todayKey,
  );
  const firstPeriodWithSlots = (key: string) =>
    PERIODS.find((p) => availableIn(key, p, now).length > 0) ?? "morning";
  const [period, setPeriod] = useState<Period>(() =>
    valueTime ? periodOf(valueTime) : firstPeriodWithSlots(dateKey),
  );

  const selectDay = (key: string) => {
    setDateKey(key);
    // Keep the chosen time if it still fits the new day.
    if (valueTime && isSlotAvailable(key, valueTime, now)) {
      onChange(`${key}T${valueTime}`);
    } else {
      if (value) onChange("");
      if (availableIn(key, period, now).length === 0) {
        setPeriod(firstPeriodWithSlots(key));
      }
    }
  };

  // ── Day strip scrolling ────────────────────────────────────────────────
  const stripRef = useRef<HTMLDivElement>(null);
  const [canScroll, setCanScroll] = useState({ left: false, right: false });

  const updateScrollState = () => {
    const el = stripRef.current;

    if (!el) return;
    setCanScroll({
      left: el.scrollLeft > 4,
      right: el.scrollLeft + el.clientWidth < el.scrollWidth - 4,
    });
  };

  // Bring the selected day into view (e.g. when coming back to this step).
  useEffect(() => {
    const el = stripRef.current;
    const chip = el?.querySelector<HTMLElement>('[aria-pressed="true"]');

    if (el && chip) {
      el.scrollLeft =
        chip.offsetLeft - el.clientWidth / 2 + chip.offsetWidth / 2;
    }
    updateScrollState();
    // Only on mount: later the user scrolls the strip themselves.
  }, []);

  const scrollBy = (dir: 1 | -1) => {
    const el = stripRef.current;

    if (el)
      el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };

  // ── Formatting ─────────────────────────────────────────────────────────
  const fmtWeekday = new Intl.DateTimeFormat(locale, { weekday: "short" });
  const fmtMonth = new Intl.DateTimeFormat(locale, { month: "short" });
  const fmtMonthYear = new Intl.DateTimeFormat(locale, {
    month: "long",
    year: "numeric",
  });
  const fmtFull = new Intl.DateTimeFormat(locale, {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  const selectedDate = fromDateKey(dateKey);
  const slots = SLOTS[period];
  const summary =
    valueDate && valueTime
      ? `${capitalize(fmtFull.format(fromDateKey(valueDate)))}, ${valueTime}`
      : null;

  const dayTop = (key: string, date: Date) => {
    if (key === todayKey) return t("landing.booking.today", "Сегодня");
    if (key === tomorrowKey) return t("landing.booking.tomorrow", "Завтра");

    return capitalize(stripDot(fmtWeekday.format(date)));
  };

  const arrowBtn = cn(
    "flex h-8 w-8 items-center justify-center rounded-full text-gray-500 ring-1 ring-inset ring-gray-200 transition-colors hover:bg-gray-50 hover:text-ink disabled:pointer-events-none disabled:opacity-35",
    FOCUS_RING,
  );

  return (
    <div className="flex flex-col gap-5">
      {/* Day */}
      <div>
        <div className="mb-2.5 flex items-center justify-between gap-3">
          <span className="text-sm font-semibold text-ink">
            {capitalize(
              fmtMonthYear.format(selectedDate).replace(/\s*г\.$/, ""),
            )}
          </span>
          <div className="hidden gap-1.5 sm:flex">
            <button
              aria-label={t("landing.booking.prevDays", "Предыдущие дни")}
              className={arrowBtn}
              disabled={!canScroll.left}
              type="button"
              onClick={() => scrollBy(-1)}
            >
              <ChevronLeft aria-hidden="true" size={16} strokeWidth={2.25} />
            </button>
            <button
              aria-label={t("landing.booking.nextDays", "Следующие дни")}
              className={arrowBtn}
              disabled={!canScroll.right}
              type="button"
              onClick={() => scrollBy(1)}
            >
              <ChevronRight aria-hidden="true" size={16} strokeWidth={2.25} />
            </button>
          </div>
        </div>

        <div className="relative -mx-1 -mb-2">
          <div
            ref={stripRef}
            aria-labelledby={labelledBy}
            className="flex snap-x gap-2 overflow-x-auto scroll-smooth px-1 pt-1 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            role="group"
            onScroll={updateScrollState}
          >
            {days.map(({ key, date }) => {
              const selected = key === dateKey;
              const weekend = date.getDay() === 0;

              return (
                <button
                  key={key}
                  aria-label={capitalize(fmtFull.format(date))}
                  aria-pressed={selected}
                  className={cn(
                    "flex w-[60px] shrink-0 snap-start flex-col items-center gap-0.5 rounded-2xl border-2 py-2.5 transition-[border-color,background-color,color,box-shadow] duration-150",
                    FOCUS_RING,
                    selected
                      ? "border-[#15803d] bg-[#15803d] text-white shadow-[0_6px_12px_-6px_rgba(21,128,61,0.6)]"
                      : "border-gray-200 bg-white text-ink hover:border-[#15803d]/40 hover:bg-[#f0fdf4]",
                  )}
                  type="button"
                  onClick={() => selectDay(key)}
                >
                  <span
                    className={cn(
                      "max-w-full truncate px-1 text-[11px] font-medium",
                      selected
                        ? "text-white/85"
                        : weekend
                          ? "text-rose-500"
                          : "text-gray-500",
                    )}
                  >
                    {dayTop(key, date)}
                  </span>
                  <span className="text-xl font-bold leading-6 tabular-nums">
                    {date.getDate()}
                  </span>
                  <span
                    className={cn(
                      "text-[11px]",
                      selected ? "text-white/75" : "text-gray-400",
                    )}
                  >
                    {stripDot(fmtMonth.format(date))}
                  </span>
                </button>
              );
            })}
          </div>
          {/* Edge fades hint that the strip scrolls. */}
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-y-0 left-0 w-6 bg-gradient-to-r from-white to-transparent transition-opacity",
              canScroll.left ? "opacity-100" : "opacity-0",
            )}
          />
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-y-0 right-0 w-6 bg-gradient-to-l from-white to-transparent transition-opacity",
              canScroll.right ? "opacity-100" : "opacity-0",
            )}
          />
        </div>
      </div>

      {/* Time */}
      <div>
        <div
          className="mb-3 grid grid-cols-3 gap-1 rounded-full bg-gray-100 p-1"
          role="tablist"
        >
          {PERIODS.map((p) => {
            const count = availableIn(dateKey, p, now).length;
            const active = p === period;

            return (
              <button
                key={p}
                aria-selected={active}
                className={cn(
                  "flex h-9 items-center justify-center gap-1.5 rounded-full text-sm font-semibold transition-[background-color,color,box-shadow] duration-150 disabled:cursor-not-allowed disabled:opacity-40",
                  FOCUS_RING,
                  active
                    ? "bg-white text-ink shadow-sm"
                    : "text-gray-500 hover:text-ink",
                )}
                disabled={count === 0}
                role="tab"
                type="button"
                onClick={() => setPeriod(p)}
              >
                {t(`landing.booking.period.${p}`, PERIOD_FALLBACK[p])}
                {valueTime &&
                  periodOf(valueTime) === p &&
                  valueDate === dateKey && (
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-[#22bb79]"
                    />
                  )}
              </button>
            );
          })}
        </div>

        <div
          aria-labelledby={labelledBy}
          className={cn(
            "grid grid-cols-4 gap-2 rounded-2xl",
            invalid && "ring-2 ring-rose-300 ring-offset-4",
          )}
          role="group"
        >
          {slots.map((time) => {
            const available = isSlotAvailable(dateKey, time, now);
            const selected = valueDate === dateKey && valueTime === time;

            return (
              <button
                key={time}
                aria-pressed={selected}
                className={cn(
                  "h-11 rounded-xl border-2 text-[15px] font-semibold tabular-nums transition-[border-color,background-color,color,box-shadow] duration-150 disabled:cursor-not-allowed disabled:border-transparent disabled:bg-gray-50 disabled:text-gray-300 disabled:line-through",
                  FOCUS_RING,
                  selected
                    ? "border-[#15803d] bg-[#15803d] text-white shadow-[0_8px_18px_-8px_rgba(21,128,61,0.65)]"
                    : "border-gray-200 bg-white text-ink hover:border-[#15803d]/40 hover:bg-[#f0fdf4]",
                )}
                disabled={!available}
                type="button"
                onClick={() => onChange(`${dateKey}T${time}`)}
              >
                {time}
              </button>
            );
          })}
        </div>
      </div>

      {/* Chosen slot */}
      <div
        aria-live="polite"
        className={cn(
          "flex min-h-12 items-center gap-3 rounded-2xl px-4 py-2.5 text-sm transition-colors",
          summary
            ? "bg-[#f0fdf4] text-[#127546] ring-1 ring-inset ring-[#15803d]/15"
            : "bg-gray-50 text-gray-500",
        )}
      >
        <CalendarCheck
          aria-hidden="true"
          className="shrink-0"
          size={18}
          strokeWidth={2}
        />
        {summary ? (
          <span>
            <span className="font-semibold">{summary}</span>
          </span>
        ) : (
          <span>{t("landing.booking.pickTime", "Выберите удобное время")}</span>
        )}
      </div>
    </div>
  );
}
