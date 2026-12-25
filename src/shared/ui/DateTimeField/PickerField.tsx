import type { ReactNode } from "react";

import { Popover, PopoverContent, PopoverTrigger } from "@heroui/popover";
import { cn } from "@heroui/theme";
import { useId } from "react";

import { TOP_LAYER } from "@/shared/lib/topLayer";

interface PickerFieldProps {
  label?: string;
  /** Name for screen readers when there is no visible label. */
  "aria-label"?: string;
  /** Chosen value as text; empty — the placeholder is shown. */
  text: string;
  placeholder: string;
  icon: ReactNode;
  error?: string;
  isDisabled?: boolean;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  className?: string;
  triggerClassName?: string;
  children: ReactNode;
}

/** A field that looks like a HeroUI Select and opens a picker below it. */
export function PickerField({
  label,
  "aria-label": ariaLabel,
  text,
  placeholder,
  icon,
  error,
  isDisabled,
  isOpen,
  onOpenChange,
  className,
  triggerClassName,
  children,
}: PickerFieldProps) {
  const id = useId();

  return (
    // Events of the popover bubble here too. Escape closes only the picker, not
    // the dialog around it with everything typed there.
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions
    <div
      className={cn("flex min-w-0 flex-col", className)}
      onKeyDown={(e) => {
        if (!isOpen || e.key !== "Escape") return;
        e.stopPropagation();
        onOpenChange(false);
      }}
    >
      {label && (
        <span className="mb-1 truncate text-small text-foreground" id={id}>
          {label}
        </span>
      )}
      <Popover
        {...TOP_LAYER}
        classNames={{
          content: "rounded-3xl border border-black/[0.06] p-0 shadow-pop",
        }}
        isOpen={isOpen}
        offset={6}
        placement="bottom-start"
        onOpenChange={onOpenChange}
      >
        <PopoverTrigger>
          <button
            aria-describedby={error ? `${id}-error` : undefined}
            aria-label={
              label ? undefined : `${ariaLabel}: ${text || placeholder}`
            }
            aria-labelledby={label ? `${id} ${id}-value` : undefined}
            className={cn(
              "flex h-10 w-full min-w-0 items-center gap-2 rounded-medium border-medium bg-white px-3 text-left text-small shadow-xs transition-colors disabled:cursor-default disabled:opacity-50",
              error
                ? "border-danger"
                : isOpen
                  ? "border-default-foreground"
                  : "border-default-200 enabled:hover:border-default-400",
              triggerClassName,
            )}
            disabled={isDisabled}
            type="button"
          >
            <span
              className={cn(
                "min-w-0 flex-1 truncate tabular-nums first-letter:uppercase",
                text ? "text-default-foreground" : "text-foreground-500",
              )}
              id={`${id}-value`}
            >
              {text || placeholder}
            </span>
            <span className="shrink-0 text-gray-400">{icon}</span>
          </button>
        </PopoverTrigger>
        <PopoverContent>{children}</PopoverContent>
      </Popover>
      {error && (
        <span className="p-1 text-tiny text-danger" id={`${id}-error`}>
          {error}
        </span>
      )}
    </div>
  );
}
