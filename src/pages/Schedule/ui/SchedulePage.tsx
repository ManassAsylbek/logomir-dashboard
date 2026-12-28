import type { Lesson } from "@/shared/api/lessons/types";
import type { TimeSlot } from "@/shared/api/timeSlots/types";

import {
  CalendarRange,
  ChevronLeft,
  ChevronRight,
  Eraser,
  Plus,
  Stethoscope,
} from "lucide-react";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";

import { mapLessonsBySlot } from "../lib/lessonOfSlot";

import { BookedSlotModal } from "./BookedSlotModal";
import { ClearPeriodModal } from "./ClearPeriodModal";
import { FillMonthModal } from "./FillMonthModal";
import { SlotModal } from "./SlotModal";
import { WeekGrid } from "./WeekGrid";

import { Select, SelectItem } from "@/shared/ui/Select";
import ManageLessonModal from "@/pages/ScheduledLessons/ui/ManageLessonModal";
import {
  addDays,
  centerDay,
  formatDay,
  isDay,
  weekStart,
} from "@/shared/lib/centerTime";
import { useSpecialists } from "@/shared/services/specialists/useSpecialists";
import { useWeekSchedule } from "@/shared/services/timeSlots/useWeekSchedule";
import { useAccess } from "@/shared/services/user/useAccess";
import { Btn, Panel, StatusBadge, Toolbar } from "@/shared/ui/kit";
import { PageHeader } from "@/shared/ui/PageHeader";
import { QueryState } from "@/shared/ui/QueryState";

type Dialog =
  | { kind: "slot"; slot: TimeSlot | null; day: string }
  | { kind: "fill" }
  | { kind: "clear" }
  | { kind: "booked"; slot: TimeSlot }
  | null;

/** Slots of a speech therapist by week: view, add, fill a month, clear. */
export default function SchedulePage() {
  const { t } = useTranslation();
  const { seesAll, specialistId: mine, specialistLoading } = useAccess();
  const [params, setParams] = useSearchParams();
  // The content stays while the closing animation runs.
  const [dialog, setDialog] = useState<Dialog>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [lesson, setLesson] = useState<Lesson | null>(null);

  const specialists = useSpecialists({ page_size: 100 });
  const list = specialists.data?.results ?? [];

  // A therapist has only their own schedule, whatever the address says.
  const fromUrl = Number(params.get("specialist")) || null;
  const specialist = seesAll ? (fromUrl ?? mine ?? list[0]?.id ?? null) : mine;
  const current = list.find((s) => s.id === specialist);
  const specialistName =
    [current?.name, current?.last_name].filter(Boolean).join(" ") ||
    (specialist ? `#${specialist}` : "");

  const today = centerDay();
  const weekParam = params.get("week");
  const monday = weekStart(isDay(weekParam) ? weekParam : today);
  const sunday = addDays(monday, 6);

  const show = (next: Dialog) => {
    setDialog(next);
    setIsOpen(true);
  };

  const setParam = (key: string, value: string) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);

        next.set(key, value);

        return next;
      },
      { replace: true },
    );
  const showDay = (day: string) => setParam("week", weekStart(day));

  const { slots, lessons } = useWeekSchedule(specialist, monday);
  const rows = slots.data ?? [];
  const booked = rows.filter((slot) => slot.is_booked).length;
  const lessonOf = useMemo(
    () => mapLessonsBySlot(lessons.data ?? []),
    [lessons.data],
  );

  const close = () => setIsOpen(false);
  const bookedSlot = dialog?.kind === "booked" ? dialog.slot : null;
  const isListLoading = specialistLoading || (seesAll && specialists.isLoading);

  return (
    <>
      <div className="flex flex-col gap-6">
        <PageHeader
          actions={
            specialist && (
              <>
                <Btn
                  startContent={<Eraser size={16} />}
                  tone="ghost"
                  onPress={() => show({ kind: "clear" })}
                >
                  {t("schedule.clear.title")}
                </Btn>
                <Btn
                  startContent={<Plus size={16} />}
                  tone="outline"
                  onPress={() =>
                    show({
                      kind: "slot",
                      slot: null,
                      day: monday > today ? monday : today,
                    })
                  }
                >
                  {t("schedule.slot.add")}
                </Btn>
                <Btn
                  startContent={<CalendarRange size={16} />}
                  tone="dark"
                  onPress={() => show({ kind: "fill" })}
                >
                  {t("schedule.bulk.title")}
                </Btn>
              </>
            )
          }
          subtitle={
            seesAll
              ? t("schedule.subtitle")
              : [t("schedule.subtitleOwn"), current && specialistName]
                  .filter(Boolean)
                  .join(" · ")
          }
          title={t("schedule.title")}
        />

        {specialist && (
          <Toolbar className="lg:justify-between">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              {seesAll && (
                <Select
                  disallowEmptySelection
                  aria-label={t("schedule.therapist")}
                  className="w-full sm:w-64"
                  classNames={{
                    trigger: "border border-transparent bg-white shadow-card",
                  }}
                  isLoading={specialists.isLoading}
                  placeholder={t("schedule.therapist")}
                  selectedKeys={current ? [String(current.id)] : []}
                  variant="bordered"
                  onChange={(e) =>
                    e.target.value && setParam("specialist", e.target.value)
                  }
                >
                  {list.map((s) => (
                    <SelectItem key={String(s.id)}>
                      {[s.name, s.last_name].filter(Boolean).join(" ") ||
                        `#${s.id}`}
                    </SelectItem>
                  ))}
                </Select>
              )}
              <div className="flex flex-wrap items-center gap-1">
                <Btn
                  isIconOnly
                  aria-label={t("schedule.prevWeek")}
                  size="sm"
                  onPress={() => showDay(addDays(monday, -7))}
                >
                  <ChevronLeft size={16} />
                </Btn>
                <span
                  aria-live="polite"
                  className="min-w-36 flex-1 text-center text-sm font-semibold text-ink tabular-nums sm:flex-none"
                >
                  {formatDay(monday, { day: "numeric", month: "short" })}
                  {" – "}
                  {formatDay(sunday, {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
                <Btn
                  isIconOnly
                  aria-label={t("schedule.nextWeek")}
                  size="sm"
                  onPress={() => showDay(addDays(monday, 7))}
                >
                  <ChevronRight size={16} />
                </Btn>
                {monday !== weekStart(today) && (
                  <Btn size="sm" tone="ghost" onPress={() => showDay(today)}>
                    {t("schedule.thisWeek")}
                  </Btn>
                )}
              </div>
            </div>
            <div className="flex gap-2">
              <StatusBadge className="tabular-nums" tone="green">
                {t("schedule.free")}: {rows.length - booked}
              </StatusBadge>
              <StatusBadge className="tabular-nums" tone="sky">
                {t("schedule.busy")}: {booked}
              </StatusBadge>
            </div>
          </Toolbar>
        )}

        <Panel flush>
          <QueryState
            emptyIcon={<Stethoscope size={22} />}
            emptyTitle={
              seesAll ? t("schedule.noTherapists") : t("access.noProfile")
            }
            isEmpty={!specialist}
            isError={slots.isError || (!specialist && specialists.isError)}
            isLoading={slots.isLoading || (!specialist && isListLoading)}
            onRetry={() =>
              specialist ? slots.refetch() : specialists.refetch()
            }
          >
            <WeekGrid
              lessonOf={lessonOf}
              monday={monday}
              slots={rows}
              onAdd={(day) => show({ kind: "slot", slot: null, day })}
              onSlot={(slot) =>
                show(
                  slot.is_booked
                    ? { kind: "booked", slot }
                    : { kind: "slot", slot, day: monday },
                )
              }
            />
          </QueryState>
        </Panel>
      </div>

      {specialist && (
        <>
          <SlotModal
            defaultDay={dialog?.kind === "slot" ? dialog.day : today}
            isOpen={isOpen && dialog?.kind === "slot"}
            slot={dialog?.kind === "slot" ? dialog.slot : null}
            specialist={specialist}
            onClose={close}
            onSaved={showDay}
          />
          <FillMonthModal
            isOpen={isOpen && dialog?.kind === "fill"}
            specialist={specialist}
            specialistName={specialistName}
            onClose={close}
            onDone={showDay}
          />
          <ClearPeriodModal
            isOpen={isOpen && dialog?.kind === "clear"}
            monday={monday}
            specialist={specialist}
            specialistName={specialistName}
            onClose={close}
          />
        </>
      )}
      <BookedSlotModal
        isOpen={isOpen && Boolean(bookedSlot)}
        lesson={bookedSlot ? (lessonOf.get(bookedSlot.id) ?? null) : null}
        lessonsState={
          lessons.isError ? "error" : lessons.isLoading ? "loading" : "ready"
        }
        slot={bookedSlot}
        onClose={close}
        onManage={(l) => {
          close();
          setLesson(l);
        }}
      />
      <ManageLessonModal
        isOpen={Boolean(lesson)}
        lesson={lesson}
        onClose={() => setLesson(null)}
      />
    </>
  );
}
