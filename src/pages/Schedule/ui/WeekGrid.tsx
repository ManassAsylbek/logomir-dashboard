import type { Lesson } from "@/shared/api/lessons/types";
import type { TimeSlot } from "@/shared/api/timeSlots/types";

import { cn } from "@heroui/theme";
import { Plus } from "lucide-react";
import { useTranslation } from "react-i18next";

import {
  addDays,
  centerDay,
  centerTime,
  formatDay,
} from "@/shared/lib/centerTime";
import { Btn } from "@/shared/ui/kit";

interface WeekGridProps {
  monday: string;
  slots: TimeSlot[];
  lessonOf: Map<number, Lesson>;
  onSlot: (slot: TimeSlot) => void;
  onAdd: (day: string) => void;
}

function SlotCard({
  slot,
  lesson,
  onPress,
}: {
  slot: TimeSlot;
  lesson?: Lesson;
  onPress: () => void;
}) {
  const { t } = useTranslation();
  const isPast = Date.parse(slot.start_time!) < Date.now();

  return (
    <button
      className={cn(
        "flex min-w-0 flex-col rounded-xl border px-2 py-1.5 text-left transition-colors",
        slot.is_booked
          ? "border-sky-200 bg-sky-50 text-sky-900 hover:border-sky-400"
          : "border-brand-200 bg-brand-50 text-brand-800 hover:border-brand-500",
        isPast && "opacity-55",
      )}
      type="button"
      onClick={onPress}
    >
      <span className="whitespace-nowrap text-[13px] font-semibold tabular-nums lg:text-[11px] xl:text-[13px]">
        {centerTime(slot.start_time!)}
        {slot.end_time && `–${centerTime(slot.end_time)}`}
      </span>
      <span className="w-full truncate text-xs opacity-80">
        {slot.is_booked
          ? lesson?.user_name || t("schedule.busy")
          : t("schedule.free")}
      </span>
    </button>
  );
}

/** Seven day columns; on a phone the days go one under another. */
export function WeekGrid({
  monday,
  slots,
  lessonOf,
  onSlot,
  onAdd,
}: WeekGridProps) {
  const { t } = useTranslation();
  const today = centerDay();
  const byDay = new Map<string, TimeSlot[]>();

  slots.forEach((slot) => {
    if (!slot.start_time) return;
    const day = centerDay(slot.start_time);

    byDay.set(day, [...(byDay.get(day) ?? []), slot]);
  });

  return (
    <div className="grid grid-cols-1 divide-y divide-black/[0.06] lg:grid-cols-7 lg:divide-x lg:divide-y-0">
      {Array.from({ length: 7 }, (_, i) => addDays(monday, i)).map((day) => {
        const items = byDay.get(day) ?? [];
        const name = formatDay(day, {
          weekday: "long",
          day: "numeric",
          month: "long",
        });

        return (
          <section key={day} aria-label={name} className="min-w-0 p-3 lg:p-2">
            <header className="mb-2 flex items-center justify-between gap-1">
              <h3
                className={cn(
                  "truncate text-sm font-semibold capitalize",
                  day === today ? "text-brand-700" : "text-ink",
                )}
              >
                {formatDay(day, { weekday: "short", day: "numeric" })}
              </h3>
              <Btn
                isIconOnly
                aria-label={`${t("schedule.slot.add")}: ${name}`}
                className="h-7 w-7 min-w-7"
                size="sm"
                tone="ghost"
                onPress={() => onAdd(day)}
              >
                <Plus size={15} />
              </Btn>
            </header>
            {items.length ? (
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 lg:grid-cols-1">
                {items.map((slot) => (
                  <SlotCard
                    key={slot.id}
                    lesson={lessonOf.get(slot.id)}
                    slot={slot}
                    onPress={() => onSlot(slot)}
                  />
                ))}
              </div>
            ) : (
              <p className="text-xs text-gray-400 lg:py-2">
                {t("schedule.noSlots")}
              </p>
            )}
          </section>
        );
      })}
    </div>
  );
}
