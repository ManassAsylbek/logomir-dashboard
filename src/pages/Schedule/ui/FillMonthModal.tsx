import { Input } from "@heroui/input";
import { CalendarRange, Plus, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import {
  BREAK,
  countPlannedSlots,
  DURATION,
  MAX_DAYS,
  MAX_SLOTS,
  type SlotPlan,
  validatePlan,
} from "../lib/slotPlan";

import { WeekdayPicker } from "./WeekdayPicker";

import { centerDay, monthEnd } from "@/shared/lib/centerTime";
import { parseSlotError } from "@/shared/services/timeSlots/slotError";
import { useCreateTimeSlotsBulk } from "@/shared/services/timeSlots/useManageTimeSlots";
import { DateField, TimeField } from "@/shared/ui/DateTimeField";
import { AppModal, Btn } from "@/shared/ui/kit";

const FIELD = { labelPlacement: "outside", variant: "bordered" } as const;
const MAX_INTERVALS = 4;

const defaultPlan = (): SlotPlan => {
  const today = centerDay();

  return {
    date_from: today,
    date_to: monthEnd(today),
    weekdays: [1, 2, 3, 4, 5],
    intervals: [
      { start: "09:00", end: "13:00" },
      { start: "14:00", end: "18:00" },
    ],
    duration: DURATION.default,
    break_minutes: BREAK.default,
  };
};

interface FillMonthModalProps {
  isOpen: boolean;
  onClose: () => void;
  specialist: number;
  specialistName: string;
  /** Called with the first day of the filled period. */
  onDone: (day: string) => void;
}

/** Slots for a period by weekdays and working hours. Safe to repeat. */
export function FillMonthModal({
  isOpen,
  onClose,
  specialist,
  specialistName,
  onDone,
}: FillMonthModalProps) {
  const { t } = useTranslation();
  const [plan, setPlan] = useState<SlotPlan>(defaultPlan);
  const { mutate, reset, isPending, error } = useCreateTimeSlotsBulk();

  useEffect(() => {
    if (!isOpen) return;
    setPlan(defaultPlan());
    reset();
  }, [isOpen, reset]);

  // A server complaint is about the values that were sent, not the new ones.
  const change = (patch: Partial<SlotPlan>) => {
    setPlan((prev) => ({ ...prev, ...patch }));
    if (error) reset();
  };

  const errors = validatePlan(plan);
  const isValid = Object.keys(errors).length === 0;
  const serverFields = error ? parseSlotError(error, "").fields : {};

  const errorOf = (field: keyof SlotPlan) => {
    const key = errors[field];

    return key
      ? t(`schedule.errors.${key}`, { days: MAX_DAYS })
      : serverFields[field];
  };

  const changeInterval = (
    index: number,
    patch: Partial<SlotPlan["intervals"][number]>,
  ) =>
    change({
      intervals: plan.intervals.map((item, i) =>
        i === index ? { ...item, ...patch } : item,
      ),
    });

  const toNumber = (value: string) => (value === "" ? NaN : Number(value));
  const toField = (value: number) => (Number.isNaN(value) ? "" : String(value));

  const submit = () => {
    if (!isValid) return;
    mutate(
      { specialist, ...plan },
      {
        onSuccess: () => {
          onDone(plan.date_from);
          onClose();
        },
      },
    );
  };

  return (
    <AppModal
      classNames={{ footer: "flex-wrap px-6 pb-6 pt-2" }}
      footer={
        <>
          <p
            aria-live="polite"
            className={
              errors.total
                ? "basis-full rounded-xl bg-amber-50 px-4 py-2.5 text-sm text-amber-800"
                : "basis-full rounded-xl bg-canvas px-4 py-2.5 text-sm text-gray-600"
            }
          >
            {errors.total
              ? t(`schedule.errors.${errors.total}`, { max: MAX_SLOTS })
              : isValid
                ? t("schedule.bulk.preview", { count: countPlannedSlots(plan) })
                : t("schedule.bulk.fixFields")}
          </p>
          <Btn tone="ghost" onPress={onClose}>
            {t("common.cancel")}
          </Btn>
          <Btn
            isDisabled={!isValid}
            isLoading={isPending}
            tone="dark"
            onPress={submit}
          >
            {t("schedule.bulk.submit")}
          </Btn>
        </>
      }
      icon={<CalendarRange size={20} />}
      isOpen={isOpen}
      size="2xl"
      subtitle={`${specialistName} · ${t("schedule.timeNote")}`}
      title={t("schedule.bulk.title")}
      onClose={onClose}
    >
      <div className="flex flex-col gap-6 pt-2">
        <div className="grid grid-cols-1 gap-x-4 gap-y-6 xs:grid-cols-2">
          <DateField
            error={serverFields.date_from}
            label={t("schedule.from")}
            min={centerDay()}
            value={plan.date_from}
            onChange={(date_from) => change({ date_from })}
          />
          <DateField
            error={errorOf("date_to")}
            label={t("schedule.to")}
            min={plan.date_from}
            value={plan.date_to}
            onChange={(date_to) => change({ date_to })}
          />
        </div>

        <WeekdayPicker
          error={errorOf("weekdays")}
          label={t("schedule.weekdays")}
          value={plan.weekdays}
          onChange={(weekdays) => change({ weekdays })}
        />

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm text-ink">
            {t("schedule.bulk.hours")}
          </legend>
          {plan.intervals.map((item, i) => (
            <div key={i} className="flex items-center gap-2">
              <TimeField
                aria-label={`${t("schedule.slot.start")} ${i + 1}`}
                className="flex-1 sm:w-32 sm:flex-none"
                value={item.start}
                onChange={(start) => changeInterval(i, { start })}
              />
              <span className="text-gray-400">–</span>
              <TimeField
                aria-label={`${t("schedule.slot.end")} ${i + 1}`}
                className="flex-1 sm:w-32 sm:flex-none"
                value={item.end}
                onChange={(end) => changeInterval(i, { end })}
              />
              {plan.intervals.length > 1 && (
                <Btn
                  isIconOnly
                  aria-label={t("schedule.bulk.removeHours")}
                  size="sm"
                  tone="ghost"
                  onPress={() =>
                    change({
                      intervals: plan.intervals.filter((_, n) => n !== i),
                    })
                  }
                >
                  <X size={16} />
                </Btn>
              )}
            </div>
          ))}
          {errorOf("intervals") ? (
            <p className="text-xs text-danger">{errorOf("intervals")}</p>
          ) : (
            <p className="text-xs text-gray-500">
              {t("schedule.bulk.hoursHint")}
            </p>
          )}
          {plan.intervals.length < MAX_INTERVALS && (
            <Btn
              className="self-start"
              size="sm"
              startContent={<Plus size={14} />}
              tone="soft"
              onPress={() =>
                change({
                  intervals: [...plan.intervals, { start: "", end: "" }],
                })
              }
            >
              {t("schedule.bulk.addHours")}
            </Btn>
          )}
        </fieldset>

        <div className="grid grid-cols-2 gap-x-4 gap-y-6">
          <Input
            {...FIELD}
            errorMessage={errorOf("duration")}
            isInvalid={Boolean(errorOf("duration"))}
            label={t("schedule.bulk.duration")}
            max={DURATION.max}
            min={DURATION.min}
            type="number"
            value={toField(plan.duration)}
            onValueChange={(v) => change({ duration: toNumber(v) })}
          />
          <Input
            {...FIELD}
            errorMessage={errorOf("break_minutes")}
            isInvalid={Boolean(errorOf("break_minutes"))}
            label={t("schedule.bulk.break")}
            max={BREAK.max}
            min={BREAK.min}
            type="number"
            value={toField(plan.break_minutes)}
            onValueChange={(v) => change({ break_minutes: toNumber(v) })}
          />
        </div>
      </div>
    </AppModal>
  );
}
