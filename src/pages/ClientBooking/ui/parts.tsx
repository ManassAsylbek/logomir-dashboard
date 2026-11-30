/**
 * Small building blocks of the "Записать клиента" wizard. Local on purpose:
 * the kit has no stepper / selectable card yet — promote them if another
 * screen needs the same pattern.
 */
import type { ReactNode } from "react";

import { cn } from "@heroui/theme";
import { Check } from "lucide-react";

/* ─── Step indicator ─────────────────────────────────────────────────── */

export const StepIndicator = ({
  steps,
  current,
  label,
}: {
  steps: string[];
  current: number;
  label?: string;
}) => (
  <ol
    aria-label={label}
    className="flex items-start rounded-2xl border border-black/[0.06] bg-white px-3 py-4 shadow-card sm:px-6"
  >
    {steps.map((label, i) => {
      const done = i < current;
      const active = i === current;

      return (
        <li
          key={label}
          aria-current={active ? "step" : undefined}
          className="relative flex flex-1 flex-col items-center gap-2"
        >
          {/* Connector to the previous step */}
          {i > 0 && (
            <span
              aria-hidden
              className={cn(
                "absolute right-1/2 top-4 h-0.5 w-full -translate-y-1/2 rounded-full transition-colors",
                i <= current ? "bg-brand-500" : "bg-gray-200",
              )}
            />
          )}
          <span
            className={cn(
              "relative z-10 flex h-8 w-8 items-center justify-center rounded-full text-[13px] font-semibold tabular-nums transition-all",
              done && "bg-brand-500 text-white",
              active && "bg-ink text-white ring-4 ring-brand-100",
              !done && !active && "bg-gray-100 text-gray-400",
            )}
          >
            {done ? <Check size={15} strokeWidth={3} /> : i + 1}
          </span>
          <span
            className={cn(
              "text-center text-[11px] font-medium leading-tight sm:text-xs",
              active ? "text-ink" : done ? "text-brand-700" : "text-gray-400",
            )}
          >
            {label}
          </span>
        </li>
      );
    })}
  </ol>
);

/* ─── Selectable card ────────────────────────────────────────────────── */

export const ChoiceCard = ({
  selected,
  onSelect,
  disabled,
  compact,
  className,
  children,
}: {
  selected: boolean;
  onSelect: () => void;
  disabled?: boolean;
  /** Small chip-like variant (time slots). */
  compact?: boolean;
  className?: string;
  children: ReactNode;
}) => (
  <button
    aria-pressed={selected}
    className={cn(
      "group relative w-full rounded-2xl border bg-white text-left transition-all",
      "focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2",
      compact ? "rounded-xl px-3 py-2 text-center text-sm" : "p-4",
      selected
        ? "border-brand-500 bg-brand-50/60 ring-1 ring-brand-500"
        : "border-black/[0.08] hover:border-black/20 hover:shadow-card",
      disabled && "pointer-events-none opacity-50",
      className,
    )}
    disabled={disabled}
    type="button"
    onClick={onSelect}
  >
    {!compact && (
      <span
        aria-hidden
        className={cn(
          "absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full border transition-colors",
          selected
            ? "border-brand-500 bg-brand-500 text-white"
            : "border-black/15 bg-white text-transparent",
        )}
      >
        <Check size={12} strokeWidth={3} />
      </span>
    )}
    {children}
  </button>
);

/* ─── Field group ────────────────────────────────────────────────────── */

/** fieldset + legend so a group of choice cards is announced as one field. */
export const ChoiceGroup = ({
  legend,
  hint,
  children,
}: {
  legend: ReactNode;
  hint?: ReactNode;
  children: ReactNode;
}) => (
  <fieldset className="flex min-w-0 flex-col gap-2.5">
    <legend className="mb-2.5 flex w-full items-baseline justify-between gap-2 text-sm font-medium text-gray-700">
      {legend}
      {hint && (
        <span className="text-xs font-normal text-gray-400">{hint}</span>
      )}
    </legend>
    {children}
  </fieldset>
);

/** Muted one-line note inside a group ("Сначала выберите…", "Нет слотов"). */
export const GroupNote = ({ children }: { children: ReactNode }) => (
  <p className="rounded-xl border border-dashed border-black/10 bg-gray-50/60 px-4 py-3 text-sm text-gray-500">
    {children}
  </p>
);

/** Footer bar glued to the bottom of a (non-flush) Panel. */
export const PanelFooter = ({ children }: { children: ReactNode }) => (
  <div className="-mx-5 -mb-5 mt-6 flex flex-col-reverse gap-3 border-t border-black/[0.06] bg-gray-50/50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
    {children}
  </div>
);
