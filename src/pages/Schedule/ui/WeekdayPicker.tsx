import { cn } from "@heroui/theme";

import { addDays, formatDay } from "@/shared/lib/centerTime";

/** Any Monday: only the weekday names are taken from it. */
const MONDAY = "2024-01-01";
const WEEKDAYS = [1, 2, 3, 4, 5, 6, 7];

interface WeekdayPickerProps {
  label: string;
  /** 1 — Monday … 7 — Sunday. */
  value: number[];
  onChange: (value: number[]) => void;
  hint?: string;
  error?: string;
}

export function WeekdayPicker({
  label,
  value,
  onChange,
  hint,
  error,
}: WeekdayPickerProps) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-sm text-ink">{label}</legend>
      <div className="flex flex-wrap gap-1.5">
        {WEEKDAYS.map((day) => {
          const active = value.includes(day);
          const date = addDays(MONDAY, day - 1);

          return (
            <button
              key={day}
              aria-label={formatDay(date, { weekday: "long" })}
              aria-pressed={active}
              className={cn(
                "h-10 min-w-10 rounded-xl border px-2 text-sm font-medium capitalize transition-colors",
                active
                  ? "border-transparent bg-pastel-sky font-bold text-deep-sky"
                  : "border-black/10 bg-white text-gray-600 hover:border-black/25",
              )}
              type="button"
              onClick={() =>
                onChange(
                  active
                    ? value.filter((d) => d !== day)
                    : [...value, day].sort((a, b) => a - b),
                )
              }
            >
              {formatDay(date, { weekday: "short" })}
            </button>
          );
        })}
      </div>
      {error ? (
        <p className="text-xs text-danger">{error}</p>
      ) : (
        hint && <p className="text-xs text-gray-500">{hint}</p>
      )}
    </fieldset>
  );
}
