import { Eraser } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { checkPeriod, MAX_DAYS } from "../lib/slotPlan";

import { WeekdayPicker } from "./WeekdayPicker";

import { addDays, formatDay } from "@/shared/lib/centerTime";
import { useDeleteTimeSlotsBulk } from "@/shared/services/timeSlots/useManageTimeSlots";
import { ConfirmModal } from "@/shared/ui/ConfirmModal";
import { DateField } from "@/shared/ui/DateTimeField";
import { AppModal, Btn } from "@/shared/ui/kit";

const DATE = { day: "numeric", month: "long", year: "numeric" } as const;

interface ClearPeriodModalProps {
  isOpen: boolean;
  onClose: () => void;
  specialist: number;
  specialistName: string;
  /** Monday of the week on the screen: the default period. */
  monday: string;
}

/** Deletes free slots of a period; booked ones stay. */
export function ClearPeriodModal({
  isOpen,
  onClose,
  specialist,
  specialistName,
  monday,
}: ClearPeriodModalProps) {
  const { t } = useTranslation();
  const [from, setFrom] = useState(monday);
  const [to, setTo] = useState(addDays(monday, 6));
  const [weekdays, setWeekdays] = useState<number[]>([]);
  const [confirm, setConfirm] = useState(false);
  const { mutate, isPending } = useDeleteTimeSlotsBulk();

  useEffect(() => {
    if (!isOpen) return;
    setFrom(monday);
    setTo(addDays(monday, 6));
    setWeekdays([]);
    setConfirm(false);
  }, [isOpen, monday]);

  const error = checkPeriod(from, to);
  const days = weekdays
    .map((d) => formatDay(addDays("2024-01-01", d - 1), { weekday: "short" }))
    .join(", ");

  const submit = () =>
    mutate(
      {
        specialist,
        date_from: from,
        date_to: to,
        ...(weekdays.length ? { weekdays } : {}),
      },
      { onSuccess: onClose, onError: () => setConfirm(false) },
    );

  return (
    <>
      <AppModal
        footer={
          <>
            <Btn tone="ghost" onPress={onClose}>
              {t("common.cancel")}
            </Btn>
            <Btn
              isDisabled={Boolean(error)}
              tone="danger"
              onPress={() => setConfirm(true)}
            >
              {t("schedule.clear.submit")}
            </Btn>
          </>
        }
        icon={<Eraser size={20} />}
        iconTone="rose"
        isOpen={isOpen}
        size="lg"
        subtitle={specialistName}
        title={t("schedule.clear.title")}
        onClose={onClose}
      >
        <div className="flex flex-col gap-6 pt-2">
          <div className="grid grid-cols-1 gap-x-4 gap-y-6 xs:grid-cols-2">
            <DateField
              label={t("schedule.from")}
              value={from}
              onChange={setFrom}
            />
            <DateField
              error={
                error
                  ? t(`schedule.errors.${error}`, { days: MAX_DAYS })
                  : undefined
              }
              label={t("schedule.to")}
              min={from}
              value={to}
              onChange={setTo}
            />
          </div>
          <WeekdayPicker
            hint={t("schedule.clear.weekdaysHint")}
            label={t("schedule.weekdays")}
            value={weekdays}
            onChange={setWeekdays}
          />
          <p className="rounded-xl bg-canvas px-4 py-3 text-sm text-gray-600">
            {t("schedule.clear.note")}
          </p>
        </div>
      </AppModal>
      <ConfirmModal
        confirmText={t("common.delete")}
        isLoading={isPending}
        isOpen={isOpen && confirm && !error}
        message={
          error
            ? ""
            : t(
                days
                  ? "schedule.clear.confirmDays"
                  : "schedule.clear.confirmMessage",
                {
                  name: specialistName,
                  from: formatDay(from, DATE),
                  to: formatDay(to, DATE),
                  days,
                },
              )
        }
        title={t("schedule.clear.confirmTitle")}
        onClose={() => setConfirm(false)}
        onConfirm={submit}
      />
    </>
  );
}
