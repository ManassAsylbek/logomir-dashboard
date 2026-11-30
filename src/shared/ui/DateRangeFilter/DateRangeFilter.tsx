import type { RangeValue } from "@react-types/shared";

import { RangeCalendar } from "@heroui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@heroui/popover";
import { cn } from "@heroui/theme";
import {
  type CalendarDate,
  endOfMonth,
  getLocalTimeZone,
  parseDate,
  startOfMonth,
  today,
} from "@internationalized/date";
import { CalendarDays, ChevronDown, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";

import { getDateLocale } from "@/shared/lib/date";
import { Btn, Segmented } from "@/shared/ui/kit";

type PresetKey =
  | "today"
  | "d7"
  | "d30"
  | "d90"
  | "thisMonth"
  | "lastMonth"
  | "year";

type Range = { start: CalendarDate; end: CalendarDate };

/** Ranges are inclusive and end today (except "last month"). */
const presetRange = (key: PresetKey): Range => {
  const t = today(getLocalTimeZone());

  switch (key) {
    case "today":
      return { start: t, end: t };
    case "d7":
      return { start: t.subtract({ days: 6 }), end: t };
    case "d30":
      return { start: t.subtract({ days: 29 }), end: t };
    case "d90":
      return { start: t.subtract({ days: 89 }), end: t };
    case "thisMonth":
      return { start: startOfMonth(t), end: t };
    case "lastMonth": {
      const prev = t.subtract({ months: 1 });

      return { start: startOfMonth(prev), end: endOfMonth(prev) };
    }
    case "year":
      return { start: t.subtract({ years: 1 }).add({ days: 1 }), end: t };
  }
};

const ALL_PRESETS: PresetKey[] = [
  "today",
  "d7",
  "d30",
  "d90",
  "thisMonth",
  "lastMonth",
  "year",
];
const QUICK_PRESETS: PresetKey[] = ["d7", "d30", "d90", "year"];

const safeParse = (v: string | null): CalendarDate | null => {
  if (!v) return null;
  try {
    return parseDate(v);
  } catch {
    return null;
  }
};

const useIsWide = () => {
  const query = "(min-width: 768px)";
  const [wide, setWide] = useState(
    () => typeof window !== "undefined" && window.matchMedia(query).matches,
  );

  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = () => setWide(mq.matches);

    mq.addEventListener("change", onChange);

    return () => mq.removeEventListener("change", onChange);
  }, []);

  return wide;
};

/** "1–30 нояб. 2026 г." / "28 окт. – 3 нояб. 2026 г." */
const formatRangeLabel = (range: Range, locale: string) => {
  const tz = getLocalTimeZone();
  const a = range.start.toDate(tz);
  const b = range.end.toDate(tz);
  const fmt = new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  if (range.start.compare(range.end) === 0) return fmt.format(a);

  // formatRange is ES2021 (all current browsers); not in this TS lib config.
  const withRange = fmt as Intl.DateTimeFormat & {
    formatRange?: (x: Date, y: Date) => string;
  };

  return withRange.formatRange
    ? withRange.formatRange(a, b)
    : `${fmt.format(a)} — ${fmt.format(b)}`;
};

interface DateRangeFilterProps {
  className?: string;
  /** URL search params that hold the ISO dates (YYYY-MM-DD). */
  startParam?: string;
  endParam?: string;
}

/**
 * Period filter: quick presets + a trigger with the current range that opens
 * a popover with the full preset list and a two-month range calendar.
 * The range lives in the URL (?start_date=…&end_date=…), so it survives
 * reloads and can be shared.
 */
export const DateRangeFilter = ({
  className,
  startParam = "start_date",
  endParam = "end_date",
}: DateRangeFilterProps) => {
  const { t } = useTranslation();
  const [params, setParams] = useSearchParams();
  const [isOpen, setIsOpen] = useState(false);
  const isWide = useIsWide();
  const locale = getDateLocale();

  const start = safeParse(params.get(startParam));
  const end = safeParse(params.get(endParam));
  const value: Range | null = start && end ? { start, end } : null;

  // Which preset (if any) the current URL range corresponds to.
  const activePreset = useMemo<PresetKey | "">(() => {
    if (!value) return "";
    const hit = ALL_PRESETS.find((key) => {
      const r = presetRange(key);

      return (
        r.start.compare(value.start) === 0 && r.end.compare(value.end) === 0
      );
    });

    return hit ?? "";
  }, [value?.start.toString(), value?.end.toString()]);

  const apply = (range: Range | null) => {
    const next = new URLSearchParams(params);

    next.delete("page");
    if (range) {
      next.set(startParam, range.start.toString());
      next.set(endParam, range.end.toString());
    } else {
      next.delete(startParam);
      next.delete(endParam);
    }
    setParams(next, { replace: true });
  };

  const label = value
    ? formatRangeLabel(value, locale)
    : t("dateRange.allTime");

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      <Segmented<PresetKey | "">
        className="max-w-full"
        options={QUICK_PRESETS.map((key) => ({
          key,
          label: t(`dateRange.presets.${key}`),
        }))}
        size="sm"
        value={activePreset}
        onChange={(key) => key && apply(presetRange(key))}
      />

      <Popover
        classNames={{
          content: "p-0 rounded-3xl border border-black/[0.06] shadow-pop",
        }}
        isOpen={isOpen}
        offset={8}
        placement="bottom-end"
        onOpenChange={setIsOpen}
      >
        <PopoverTrigger>
          <Btn
            className={cn(
              "h-9 min-w-0 gap-2 px-3.5 text-sm",
              isOpen && "border-brand-500 ring-2 ring-brand-500/15",
            )}
            endContent={
              <ChevronDown
                className={cn(
                  "text-gray-400 transition-transform",
                  isOpen && "rotate-180",
                )}
                size={15}
              />
            }
            startContent={<CalendarDays className="text-brand-600" size={16} />}
            tone="outline"
          >
            <span className="truncate tabular-nums">{label}</span>
          </Btn>
        </PopoverTrigger>

        <PopoverContent>
          <div className="flex max-w-[calc(100vw-24px)] flex-col md:flex-row">
            {/* Presets */}
            <div className="flex gap-1 overflow-x-auto border-b border-black/[0.06] p-2 md:w-44 md:flex-col md:overflow-visible md:border-b-0 md:border-r md:p-3">
              {ALL_PRESETS.map((key) => {
                const active = activePreset === key;

                return (
                  <button
                    key={key}
                    className={cn(
                      "whitespace-nowrap rounded-xl px-3 py-2 text-left text-sm transition-colors",
                      active
                        ? "bg-brand-50 font-semibold text-brand-700"
                        : "text-gray-600 hover:bg-black/[0.04] hover:text-ink",
                    )}
                    type="button"
                    onClick={() => {
                      apply(presetRange(key));
                      setIsOpen(false);
                    }}
                  >
                    {t(`dateRange.presets.${key}`)}
                  </button>
                );
              })}
            </div>

            {/* Calendar */}
            <div className="flex flex-col">
              <RangeCalendar
                aria-label={t("dateRange.pick")}
                classNames={{
                  base: "bg-transparent shadow-none",
                  headerWrapper: "bg-transparent pt-3",
                  gridHeader: "bg-transparent shadow-none",
                  title: "font-semibold text-ink capitalize",
                }}
                color="primary"
                firstDayOfWeek="mon"
                value={value as RangeValue<CalendarDate> | null}
                visibleMonths={isWide ? 2 : 1}
                weekdayStyle="short"
                onChange={(range) => {
                  if (!range) return;
                  apply({
                    start: range.start as CalendarDate,
                    end: range.end as CalendarDate,
                  });
                  setIsOpen(false);
                }}
              />
              <div className="flex items-center justify-between gap-3 border-t border-black/[0.06] px-4 py-3">
                <span className="text-xs text-gray-500">
                  {t("dateRange.hint")}
                </span>
                {value && (
                  <Btn
                    size="sm"
                    startContent={<X size={14} />}
                    tone="ghost"
                    onPress={() => {
                      apply(null);
                      setIsOpen(false);
                    }}
                  >
                    {t("dateRange.reset")}
                  </Btn>
                )}
              </div>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
};
