import type { TimeSlot } from "@/shared/api/timeSlots/types";
import type { ReactNode } from "react";

import { Spinner } from "@heroui/spinner";
import { cn } from "@heroui/theme";
import { Check, ChevronLeft, ChevronRight, Plus, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import {
  formatTimeRange,
  formatWeekdayDate,
  shiftDayValue,
  toDayValue,
} from "@/shared/lib/date";
import {
  useDaySlots,
  useNextFreeSlot,
} from "@/shared/services/timeSlots/useFreeSlots";
import { useFreeDays } from "@/shared/services/timeSlots/useFreeDays";
import { DateField } from "@/shared/ui/DateTimeField";
import { Btn } from "@/shared/ui/kit";

const DAY_FORMAT = {
  weekday: "short",
  day: "numeric",
  month: "long",
} as const;

const dayOf = (slot: TimeSlot | null) =>
  slot?.start_time ? toDayValue(slot.start_time) : null;

const Hint = ({ children }: { children: ReactNode }) => (
  <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl bg-canvas px-4 py-3 text-sm text-gray-500">
    {children}
  </div>
);

interface FreeSlotPickerProps {
  specialist: number;
  selected: TimeSlot[];
  /** Clicked slot: the parent adds, replaces or removes it. */
  onToggle: (slot: TimeSlot) => void;
  /** First day to show, "YYYY-MM-DD"; by default the nearest free one. */
  initialDay?: string | null;
  /** The picker goes to this day whenever it changes. */
  focusDay?: string | null;
  /** Shows "Add slot"; called with the day on the screen. */
  onAdd?: (day: string) => void;
}

/**
 * Free time of a therapist: a day first, then its slots. Put a `key` with the
 * therapist id on it, so that another therapist starts from their own day.
 */
export function FreeSlotPicker({
  specialist,
  selected,
  onToggle,
  initialDay = null,
  focusDay = null,
  onAdd,
}: FreeSlotPickerProps) {
  const { t } = useTranslation();
  const [picked, setPicked] = useState<string | null>(focusDay ?? initialDay);

  useEffect(() => {
    if (focusDay) setPicked(focusDay);
  }, [focusDay]);

  const nearest = useNextFreeSlot(specialist, null, !picked);
  const day = picked ?? dayOf(nearest.slot);
  const { slots, isLoading, isError, refetch } = useDaySlots(specialist, day);
  const isEmpty = Boolean(day) && !isLoading && !isError && !slots.length;
  const next = useNextFreeSlot(specialist, day, isEmpty);

  // The calendar greys out the days without free time.
  const [month, setMonth] = useState<string | null>(null);
  const freeDays = useFreeDays(specialist, month);

  const today = toDayValue();
  const elsewhere = selected.filter((slot) => dayOf(slot) !== day);

  if (!picked && nearest.isLoading) {
    return (
      <div className="flex justify-center py-6">
        <Spinner />
      </div>
    );
  }

  if (!picked && nearest.isError) {
    return (
      <Hint>
        {t("common.loadErrorTitle")}
        <Btn size="sm" onPress={() => nearest.refetch()}>
          {t("common.retry")}
        </Btn>
      </Hint>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-1.5">
        <div className="flex min-w-0 items-center gap-1.5">
          <Btn
            isIconOnly
            aria-label={t("slotPicker.prevDay")}
            isDisabled={!day || day <= today}
            size="sm"
            onPress={() => day && setPicked(shiftDayValue(day, -1))}
          >
            <ChevronLeft size={16} />
          </Btn>
          <DateField
            aria-label={t("slotPicker.day")}
            className="w-52 shrink"
            format={DAY_FORMAT}
            hint={t(
              freeDays.isLoading
                ? "slotPicker.daysLoading"
                : "slotPicker.daysHint",
            )}
            isUnavailable={(d) =>
              Boolean(freeDays.data) &&
              d.startsWith(month ?? "") &&
              !freeDays.data!.includes(d)
            }
            min={today}
            triggerClassName="h-9 min-h-9 font-medium"
            value={day ?? ""}
            onChange={setPicked}
            onMonthChange={setMonth}
          />
          <Btn
            isIconOnly
            aria-label={t("slotPicker.nextDay")}
            isDisabled={!day}
            size="sm"
            onPress={() => day && setPicked(shiftDayValue(day, 1))}
          >
            <ChevronRight size={16} />
          </Btn>
        </div>
        {onAdd && (
          <Btn
            className="ml-auto"
            size="sm"
            startContent={<Plus size={14} />}
            tone="soft"
            onPress={() => onAdd(day ?? today)}
          >
            {t("schedule.slot.add")}
          </Btn>
        )}
      </div>

      {!day ? (
        <Hint>{t("slotPicker.none")}</Hint>
      ) : isLoading ? (
        <div className="flex justify-center py-6">
          <Spinner />
        </div>
      ) : isError ? (
        <Hint>
          {t("common.loadErrorTitle")}
          <Btn size="sm" onPress={() => refetch()}>
            {t("common.retry")}
          </Btn>
        </Hint>
      ) : isEmpty ? (
        <Hint>
          {t("slotPicker.emptyDay")}
          {next.slot && (
            <Btn
              size="sm"
              tone="soft"
              onPress={() => setPicked(dayOf(next.slot))}
            >
              {t("slotPicker.nearest", {
                date: formatWeekdayDate(next.slot.start_time),
              })}
            </Btn>
          )}
          {next.isSuccess && !next.slot && t("slotPicker.noneLater")}
        </Hint>
      ) : (
        <div className="grid max-h-[260px] grid-cols-2 gap-2 overflow-auto p-0.5 xs:grid-cols-3 sm:grid-cols-4">
          {slots.map((slot) => {
            const active = selected.some((s) => s.id === slot.id);

            return (
              <button
                key={slot.id}
                aria-pressed={active}
                className={cn(
                  "flex items-center justify-between gap-1 rounded-xl border px-3 py-2 text-left text-sm font-semibold tabular-nums transition-colors",
                  active
                    ? "border-brand-500 bg-brand-50 text-brand-800 ring-1 ring-brand-500"
                    : "border-black/10 bg-white text-ink hover:border-black/25",
                )}
                type="button"
                onClick={() => onToggle(slot)}
              >
                {formatTimeRange(slot.start_time, slot.end_time)}
                {active && (
                  <Check
                    className="shrink-0 text-brand-500"
                    size={14}
                    strokeWidth={3}
                  />
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Chosen on other days: not visible in the list above. */}
      {elsewhere.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 text-xs text-gray-500">
          {t("slotPicker.otherDays")}
          {elsewhere.map((slot) => {
            const label = `${formatWeekdayDate(slot.start_time)}, ${formatTimeRange(slot.start_time, slot.end_time)}`;

            return (
              <button
                key={slot.id}
                aria-label={t("slotPicker.remove", { slot: label })}
                className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-1 font-medium text-brand-700 tabular-nums transition-colors hover:bg-brand-100"
                type="button"
                onClick={() => onToggle(slot)}
              >
                {label}
                <X size={12} />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
