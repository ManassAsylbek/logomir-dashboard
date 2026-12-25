import type { TimeSlot } from "@/shared/api/timeSlots/types";

import { CalendarClock, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { DURATION, toMinutes, toTime } from "../lib/slotPlan";

import {
  centerDay,
  centerTime,
  isDay,
  toCenterIso,
} from "@/shared/lib/centerTime";
import {
  useCreateTimeSlot,
  useDeleteTimeSlot,
  useUpdateTimeSlot,
} from "@/shared/services/timeSlots/useManageTimeSlots";
import { ConfirmModal } from "@/shared/ui/ConfirmModal";
import { DateField, TimeField } from "@/shared/ui/DateTimeField";
import { AppModal, Btn } from "@/shared/ui/kit";

const LAST_MINUTE = 23 * 60 + 59;

const endOf = (start: string, length: number = DURATION.default) =>
  toTime(Math.min(toMinutes(start) + length, LAST_MINUTE));

interface SlotModalProps {
  isOpen: boolean;
  onClose: () => void;
  specialist: number;
  /** A free slot to change; null — a new one. */
  slot: TimeSlot | null;
  /** Date of a new slot. */
  defaultDay: string;
  /** Start of a new slot, "HH:MM". */
  defaultStart?: string;
  /** Called with the day of the saved slot and the slot itself. */
  onSaved: (day: string, slot: TimeSlot) => void;
}

/** One slot: add it, change its time or delete it. Bishkek time. */
export function SlotModal({
  isOpen,
  onClose,
  specialist,
  slot,
  defaultDay,
  defaultStart = "09:00",
  onSaved,
}: SlotModalProps) {
  const { t } = useTranslation();
  const [day, setDay] = useState(defaultDay);
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  const create = useCreateTimeSlot();
  const update = useUpdateTimeSlot();
  const remove = useDeleteTimeSlot();

  useEffect(() => {
    if (!isOpen) return;
    setDay(slot?.start_time ? centerDay(slot.start_time) : defaultDay);
    setStart(slot?.start_time ? centerTime(slot.start_time) : defaultStart);
    setEnd(slot?.end_time ? centerTime(slot.end_time) : endOf(defaultStart));
    setConfirmDelete(false);
  }, [isOpen, slot, defaultDay, defaultStart]);

  // The length stays when the start moves, as in any calendar.
  const changeStart = (value: string) => {
    if (value) {
      setEnd(
        endOf(
          value,
          start && end > start ? toMinutes(end) - toMinutes(start) : undefined,
        ),
      );
    }
    setStart(value);
  };

  const isOrderWrong = Boolean(start && end) && end <= start;
  const canSave = isDay(day) && Boolean(start && end) && !isOrderWrong;

  const save = () => {
    if (!canSave) return;
    const time = {
      start_time: toCenterIso(day, start),
      end_time: toCenterIso(day, end),
    };
    const onSuccess = (saved: TimeSlot) => {
      onSaved(day, saved);
      onClose();
    };

    if (slot) update.mutate({ id: slot.id, ...time }, { onSuccess });
    else create.mutate({ specialist, ...time }, { onSuccess });
  };

  return (
    <>
      <AppModal
        footer={
          <>
            {slot && (
              <Btn
                className="mr-auto"
                startContent={<Trash2 size={16} />}
                tone="danger"
                onPress={() => setConfirmDelete(true)}
              >
                {t("common.delete")}
              </Btn>
            )}
            <Btn tone="ghost" onPress={onClose}>
              {t("common.cancel")}
            </Btn>
            <Btn
              isDisabled={!canSave}
              isLoading={create.isPending || update.isPending}
              tone="dark"
              onPress={save}
            >
              {slot ? t("common.save") : t("schedule.slot.add")}
            </Btn>
          </>
        }
        icon={<CalendarClock size={20} />}
        isOpen={isOpen}
        size="lg"
        subtitle={t("schedule.timeNote")}
        title={slot ? t("schedule.slot.editTitle") : t("schedule.slot.add")}
        onClose={onClose}
      >
        <div className="grid grid-cols-2 gap-x-4 gap-y-6 pt-2">
          <DateField
            className="col-span-2"
            label={t("schedule.slot.date")}
            min={slot ? undefined : centerDay()}
            value={day}
            onChange={setDay}
          />
          <TimeField
            label={t("schedule.slot.start")}
            value={start}
            onChange={changeStart}
          />
          <TimeField
            error={isOrderWrong ? t("schedule.errors.hoursOrder") : undefined}
            label={t("schedule.slot.end")}
            value={end}
            onChange={setEnd}
          />
        </div>
      </AppModal>
      <ConfirmModal
        confirmText={t("common.delete")}
        isLoading={remove.isPending}
        isOpen={isOpen && confirmDelete}
        message={t("schedule.slot.deleteMessage")}
        title={t("schedule.slot.deleteTitle")}
        onClose={() => setConfirmDelete(false)}
        onConfirm={() =>
          slot &&
          // On an error the slot on the screen is outdated (booked or gone).
          remove.mutate(slot.id, { onSettled: onClose })
        }
      />
    </>
  );
}
