import { cn } from "@heroui/theme";
import { Clock } from "lucide-react";
import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { PickerField } from "./PickerField";

const pad = (n: number) => String(n).padStart(2, "0");
const HOURS = Array.from({ length: 24 }, (_, i) => pad(i));
const MINUTES = Array.from({ length: 12 }, (_, i) => pad(i * 5));
/** Shown first when nothing is chosen: nobody works at midnight. */
const FIRST_HOUR = "09";

interface ColumnProps {
  label: string;
  options: string[];
  value: string;
  /** Option to scroll to when nothing is chosen. */
  start: string;
  /** Takes the focus when the list opens. */
  isFirst?: boolean;
  onPick: (value: string) => void;
}

function Column({
  label,
  options,
  value,
  start,
  isFirst,
  onPick,
}: ColumnProps) {
  const list = useRef<HTMLDivElement>(null);
  const current = options.includes(value) ? value : start;

  // Once, on opening: later the person scrolls the list themselves.
  useEffect(() => {
    const el = list.current;
    const option = el?.querySelector<HTMLElement>('[tabindex="0"]');

    if (el && option) {
      el.scrollTop =
        option.offsetTop - el.clientHeight / 2 + option.offsetHeight / 2;
      if (isFirst) option.focus({ preventScroll: true });
    }
  }, []);

  const move = (e: KeyboardEvent<HTMLButtonElement>) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];

    if (!step) return;
    e.preventDefault();
    const items = [...(list.current?.querySelectorAll("button") ?? [])];

    items[items.indexOf(e.currentTarget) + step]?.focus();
  };

  return (
    <div className="flex flex-col">
      <span aria-hidden className="px-3 pb-1.5 text-xs text-gray-500">
        {label}
      </span>
      <div
        ref={list}
        aria-label={label}
        className="relative flex h-56 w-16 flex-col gap-0.5 overflow-y-auto overscroll-contain px-1"
        role="listbox"
      >
        {options.map((option) => (
          <button
            key={option}
            aria-selected={option === value}
            className={cn(
              "h-9 shrink-0 rounded-xl text-sm font-medium tabular-nums transition-colors",
              option === value
                ? "bg-brand-500 text-white"
                : "text-ink hover:bg-brand-50",
            )}
            role="option"
            tabIndex={option === current ? 0 : -1}
            type="button"
            onClick={() => onPick(option)}
            onKeyDown={move}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}

export interface TimeFieldProps {
  label?: string;
  "aria-label"?: string;
  /** "HH:MM" or empty. */
  value: string;
  onChange: (time: string) => void;
  error?: string;
  isDisabled?: boolean;
  className?: string;
}

/** Time with our own list, always 24-hour (the browser may show AM/PM). */
export function TimeField({ value, onChange, ...field }: TimeFieldProps) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [hour = "", minute = ""] = value ? value.split(":") : [];
  // An existing slot may start at, say, 10:07.
  const minutes =
    minute && !MINUTES.includes(minute) ? [...MINUTES, minute].sort() : MINUTES;

  return (
    <PickerField
      {...field}
      icon={<Clock size={16} />}
      isOpen={isOpen}
      placeholder={t("picker.time")}
      text={value}
      onOpenChange={setIsOpen}
    >
      <div className="flex gap-1 p-3">
        <Column
          isFirst
          label={t("picker.hours")}
          options={HOURS}
          start={FIRST_HOUR}
          value={hour}
          onPick={(h) => onChange(`${h}:${minute || "00"}`)}
        />
        <Column
          label={t("picker.minutes")}
          options={minutes}
          start="00"
          value={minute}
          onPick={(m) => {
            onChange(`${hour || FIRST_HOUR}:${m}`);
            setIsOpen(false);
          }}
        />
      </div>
    </PickerField>
  );
}
