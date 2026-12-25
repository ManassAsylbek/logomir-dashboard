import type { Lesson } from "@/shared/api/lessons/types";
import type { TimeSlot } from "@/shared/api/timeSlots/types";

import { CalendarCheck, Phone, UserRound } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

import { getRouteStudentProfile } from "@/shared/const/router";
import { centerDay, centerTime, formatDay } from "@/shared/lib/centerTime";
import { displayPhone } from "@/shared/lib/phone";
import { AppModal, Btn, StatusBadge } from "@/shared/ui/kit";

interface BookedSlotModalProps {
  isOpen: boolean;
  slot: TimeSlot | null;
  lesson: Lesson | null;
  /** The lessons of the week are not known (yet), so "no lesson" isn't true. */
  lessonsState: "ready" | "loading" | "error";
  onClose: () => void;
  onManage: (lesson: Lesson) => void;
}

/** Who is booked. A booked slot is not deleted: its lesson is managed. */
export function BookedSlotModal({
  isOpen,
  slot,
  lesson,
  lessonsState,
  onClose,
  onManage,
}: BookedSlotModalProps) {
  const { t } = useTranslation();
  const time = slot?.start_time
    ? [
        formatDay(centerDay(slot.start_time), {
          weekday: "long",
          day: "numeric",
          month: "long",
        }),
        [slot.start_time, slot.end_time]
          .filter((v): v is string => Boolean(v))
          .map(centerTime)
          .join("–"),
      ].join(", ")
    : "";

  return (
    <AppModal
      footer={
        <>
          <Btn tone="ghost" onPress={onClose}>
            {t("common.close")}
          </Btn>
          {lesson && (
            <Btn tone="dark" onPress={() => onManage(lesson)}>
              {t("schedule.booked.manage")}
            </Btn>
          )}
        </>
      }
      icon={<CalendarCheck size={20} />}
      iconTone="sky"
      isOpen={isOpen}
      size="md"
      subtitle={<span className="first-letter:uppercase">{time}</span>}
      title={t("schedule.booked.title")}
      onClose={onClose}
    >
      {lesson ? (
        <div className="flex flex-col gap-3 text-sm">
          <div className="flex items-center gap-2 font-medium text-ink">
            <UserRound className="shrink-0 text-gray-400" size={16} />
            {lesson.user ? (
              <Link
                className="hover:text-brand-700"
                to={getRouteStudentProfile(String(lesson.user))}
              >
                {lesson.user_name || `${t("lessons.student")} #${lesson.user}`}
              </Link>
            ) : (
              lesson.user_name || "—"
            )}
          </div>
          {lesson.user_phone && (
            <a
              className="flex items-center gap-2 text-gray-600 tabular-nums hover:text-brand-700"
              href={`tel:${lesson.user_phone}`}
            >
              <Phone className="shrink-0 text-gray-400" size={16} />
              {displayPhone(lesson.user_phone)}
            </a>
          )}
          <div className="flex flex-wrap items-center gap-2 text-gray-600">
            {lesson.name || `${t("lessons.lesson")} #${lesson.id}`}
            <StatusBadge
              dot={false}
              tone={lesson.lesson_type === "online" ? "violet" : "orange"}
            >
              {lesson.lesson_type === "online"
                ? t("lessons.onlineShort")
                : t("lessons.offlineShort")}
            </StatusBadge>
          </div>
        </div>
      ) : (
        <p className="text-sm text-gray-600">
          {t(`schedule.booked.${lessonsState}`)}
        </p>
      )}
    </AppModal>
  );
}
