import { Calendar } from "@heroui/calendar";
import {
  type CalendarDate,
  getLocalTimeZone,
  parseDate,
  today,
} from "@internationalized/date";
import { CalendarDays } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { PickerField } from "./PickerField";

import { formatDay, isDay } from "@/shared/lib/centerTime";

/** Calendar inside our own popover; shared with the period filter. */
export const CALENDAR_CLASSES = {
  base: "bg-transparent shadow-none",
  headerWrapper: "bg-transparent pt-3",
  gridHeader: "bg-transparent shadow-none",
  title: "block font-semibold text-ink first-letter:uppercase",
};

const LONG = { day: "numeric", month: "long", year: "numeric" } as const;

const toDate = (day?: string | null): CalendarDate | null =>
  isDay(day) ? parseDate(day) : null;

export interface DateFieldProps {
  label?: string;
  "aria-label"?: string;
  /** "YYYY-MM-DD" or empty. */
  value: string;
  onChange: (day: string) => void;
  min?: string;
  error?: string;
  isDisabled?: boolean;
  /** How the chosen day is written; "28 декабря 2026 г." by default. */
  format?: Intl.DateTimeFormatOptions;
  /** Days that can't be chosen, on top of the ones before `min`. */
  isUnavailable?: (day: string) => boolean;
  /** Month on the screen ("YYYY-MM") while the calendar is open, else null. */
  onMonthChange?: (month: string | null) => void;
  /** Line under the calendar. */
  hint?: string;
  className?: string;
  triggerClassName?: string;
}

/** Date with our own calendar instead of the one drawn by the browser. */
export function DateField({
  value,
  onChange,
  min,
  format = LONG,
  isUnavailable,
  onMonthChange,
  hint,
  ...field
}: DateFieldProps) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const date = toDate(value);

  const toggle = (open: boolean) => {
    setIsOpen(open);
    const shown = date ?? toDate(min) ?? today(getLocalTimeZone());

    onMonthChange?.(open ? shown.toString().slice(0, 7) : null);
  };

  return (
    <PickerField
      {...field}
      icon={<CalendarDays size={16} />}
      isOpen={isOpen}
      placeholder={t("picker.date")}
      text={date ? formatDay(value, format) : ""}
      onOpenChange={toggle}
    >
      <Calendar
        // The calendar has just been opened by the person: arrows work at once.
        // eslint-disable-next-line jsx-a11y/no-autofocus
        autoFocus
        aria-label={field.label ?? field["aria-label"]}
        classNames={CALENDAR_CLASSES}
        color="primary"
        firstDayOfWeek="mon"
        isDateUnavailable={
          isUnavailable && ((d) => isUnavailable(d.toString().slice(0, 10)))
        }
        minValue={toDate(min) ?? undefined}
        value={date}
        weekdayStyle="short"
        onChange={(d) => {
          onChange(d.toString().slice(0, 10));
          toggle(false);
        }}
        onFocusChange={(d) => onMonthChange?.(d.toString().slice(0, 7))}
      />
      {hint && (
        <p className="w-full border-t border-black/[0.06] px-4 py-2.5 text-xs text-gray-500">
          {hint}
        </p>
      )}
    </PickerField>
  );
}
