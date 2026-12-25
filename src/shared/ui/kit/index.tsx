/**
 * Logomir UI kit — the small set of building blocks every admin screen uses.
 * Rules and examples: docs/DESIGN.md. Prefer these over hand-rolled classes so
 * pages stay consistent (radius, borders, shadows, colours, spacing).
 */
import type { ButtonProps } from "@heroui/button";
import type {
  HTMLAttributes,
  MouseEvent,
  ReactNode,
  TdHTMLAttributes,
  ThHTMLAttributes,
} from "react";

import { Button } from "@heroui/button";
import { Input, type InputProps } from "@heroui/input";
import {
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  type ModalProps,
} from "@heroui/modal";
import { cn } from "@heroui/theme";
import { Search } from "lucide-react";
import { forwardRef, useEffect, useRef } from "react";

import { TOP_LAYER_SELECTOR } from "@/shared/lib/topLayer";

/* ─── Tones ──────────────────────────────────────────────────────────── */

export type Tone =
  | "brand"
  | "green"
  | "sky"
  | "violet"
  | "amber"
  | "rose"
  | "orange"
  | "gray";

/** Pastel background + its deep text colour for chips, icon tiles, badges. */
export const TONE_SOFT: Record<Tone, string> = {
  brand: "bg-pastel-sky/45 text-deep-sky",
  green: "bg-pastel-green/60 text-deep-green",
  sky: "bg-pastel-cyan/45 text-deep-cyan",
  violet: "bg-pastel-peri/50 text-deep-peri",
  amber: "bg-pastel-yellow/50 text-deep-yellow",
  rose: "bg-rose-100 text-rose-700",
  orange: "bg-pastel-peach/50 text-deep-peach",
  gray: "bg-gray-100 text-gray-600",
};

/** Solid pastel block (KPI tiles), like the counters in the app's profile. */
const TONE_BLOCK: Record<Tone, string> = {
  brand: "bg-pastel-sky text-deep-sky",
  green: "bg-pastel-green text-deep-green",
  sky: "bg-pastel-cyan text-deep-cyan",
  violet: "bg-pastel-peri text-deep-peri",
  amber: "bg-pastel-yellow text-deep-yellow",
  rose: "bg-pastel-pink text-deep-pink",
  orange: "bg-pastel-peach text-deep-peach",
  gray: "bg-white text-gray-600",
};

const TONE_DOT: Record<Tone, string> = {
  brand: "bg-brand-500",
  green: "bg-success-500",
  sky: "bg-cyan-600",
  violet: "bg-indigo-500",
  amber: "bg-amber-500",
  rose: "bg-rose-500",
  orange: "bg-orange-500",
  gray: "bg-gray-400",
};

/* ─── Buttons ────────────────────────────────────────────────────────── */

export type BtnTone =
  | "dark"
  | "brand"
  | "outline"
  | "ghost"
  | "danger"
  | "soft";

/** The key goes down when pressed instead of HeroUI's shrinking. */
const PRESS =
  "data-[pressed=true]:scale-100 data-[pressed=true]:translate-y-[2px]";

const KEY = `${PRESS} bg-brand-500 text-white font-semibold shadow-key-sm data-[hover=true]:bg-brand-600 data-[pressed=true]:shadow-key-down`;

const BTN_TONES: Record<BtnTone, string> = {
  // Main action on a page and a confirmation: the blue key of the app.
  dark: KEY,
  brand: KEY,
  // Secondary action.
  outline: `${PRESS} bg-white text-ink ring-1 ring-inset ring-brand-100 shadow-key-light data-[hover=true]:bg-brand-50 data-[pressed=true]:shadow-key-light-down`,
  soft: "bg-pastel-sky/45 text-deep-sky data-[hover=true]:bg-pastel-sky/70",
  ghost: "bg-transparent text-gray-600 data-[hover=true]:bg-brand-50",
  danger: `${PRESS} bg-white text-rose-600 ring-1 ring-inset ring-rose-200 shadow-[0_3px_0_#fecdd3] data-[hover=true]:bg-rose-50 data-[pressed=true]:shadow-[0_1px_0_#fecdd3]`,
};

export type BtnProps = ButtonProps & { tone?: BtnTone };

/** HeroUI Button with the project's tones. Corners follow the size. */
export const Btn = forwardRef<HTMLButtonElement, BtnProps>(
  ({ tone = "outline", className, ...props }, ref) => (
    <Button
      ref={ref}
      className={cn("font-medium", BTN_TONES[tone], className)}
      {...props}
    />
  ),
);
Btn.displayName = "Btn";

/** Small light tile with an icon inside the main button. */
export const AccentIcon = ({ children }: { children: ReactNode }) => (
  <span className="-mr-1.5 ml-1 flex h-7 w-7 items-center justify-center rounded-[10px] bg-white/20 text-white">
    {children}
  </span>
);

/* ─── Surfaces ───────────────────────────────────────────────────────── */

export const SURFACE = "bg-white rounded-3xl shadow-card";

interface PanelProps {
  title?: ReactNode;
  subtitle?: ReactNode;
  icon?: ReactNode;
  iconTone?: Tone;
  actions?: ReactNode;
  children?: ReactNode;
  className?: string;
  bodyClassName?: string;
  /** No inner padding (tables that touch the edges). */
  flush?: boolean;
}

/** White card with an optional header row. The default content container. */
export const Panel = ({
  title,
  subtitle,
  icon,
  iconTone = "gray",
  actions,
  children,
  className,
  bodyClassName,
  flush,
}: PanelProps) => {
  const hasHeader = title || actions;

  return (
    <section className={cn(SURFACE, "overflow-hidden", className)}>
      {hasHeader && (
        <header
          className={cn(
            "flex items-center justify-between gap-3 px-5 pt-5",
            flush && "pb-4 border-b border-black/[0.05]",
          )}
        >
          <div className="flex min-w-0 items-center gap-3">
            {icon && (
              <IconTile size="sm" tone={iconTone}>
                {icon}
              </IconTile>
            )}
            <div className="min-w-0">
              {title && (
                <h2 className="truncate text-base font-bold text-ink">
                  {title}
                </h2>
              )}
              {subtitle && (
                <p className="truncate text-xs text-gray-500">{subtitle}</p>
              )}
            </div>
          </div>
          {actions && (
            <div className="flex shrink-0 items-center gap-2">{actions}</div>
          )}
        </header>
      )}
      <div
        className={cn(
          !flush && "p-5",
          hasHeader && !flush && "pt-4",
          bodyClassName,
        )}
      >
        {children}
      </div>
    </section>
  );
};

/** Rounded square holding an icon, tinted by tone. */
export const IconTile = ({
  children,
  tone = "gray",
  size = "md",
  className,
}: {
  children: ReactNode;
  tone?: Tone;
  size?: "sm" | "md" | "lg";
  className?: string;
}) => (
  <span
    className={cn(
      "flex shrink-0 items-center justify-center rounded-xl",
      size === "sm" && "h-8 w-8",
      size === "md" && "h-10 w-10",
      size === "lg" && "h-14 w-14 rounded-[20px]",
      TONE_SOFT[tone],
      className,
    )}
  >
    {children}
  </span>
);

/* ─── KPI ────────────────────────────────────────────────────────────── */

interface StatCardProps {
  label: ReactNode;
  value: ReactNode;
  icon?: ReactNode;
  tone?: Tone;
  /** Small text under the value: delta badge, hint, unit. */
  footer?: ReactNode;
  onClick?: () => void;
  className?: string;
}

export const StatCard = ({
  label,
  value,
  icon,
  tone = "brand",
  footer,
  onClick,
  className,
}: StatCardProps) => {
  const Comp = onClick ? "button" : "div";

  return (
    <Comp
      className={cn(
        "flex min-w-0 flex-col gap-3 rounded-3xl p-4 text-left transition-shadow sm:p-5",
        TONE_BLOCK[tone],
        onClick && "cursor-pointer hover:shadow-card-hover",
        className,
      )}
      type={onClick ? "button" : undefined}
      onClick={onClick}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[13px] font-semibold leading-tight">{label}</span>
        {icon && (
          <IconTile className="bg-white" size="sm" tone={tone}>
            {icon}
          </IconTile>
        )}
      </div>
      <div className="truncate text-[26px] font-extrabold leading-none tracking-tight text-ink tabular-nums sm:text-[32px]">
        {value}
      </div>
      {footer && <div className="text-xs font-medium">{footer}</div>}
    </Comp>
  );
};

/** "+12%" / "−3" pill for KPI deltas. */
export const DeltaBadge = ({
  value,
  suffix = "",
}: {
  value: number;
  suffix?: string;
}) => {
  const up = value >= 0;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 rounded-full bg-white px-2 py-0.5 text-[11px] font-bold tabular-nums",
        up ? "text-success-700" : "text-rose-600",
      )}
    >
      {up ? "↑" : "↓"} {Math.abs(value)}
      {suffix}
    </span>
  );
};

/* ─── Badges ─────────────────────────────────────────────────────────── */

export const StatusBadge = ({
  tone = "gray",
  children,
  dot = true,
  className,
}: {
  tone?: Tone;
  children: ReactNode;
  dot?: boolean;
  className?: string;
}) => (
  <span
    className={cn(
      "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold",
      TONE_SOFT[tone],
      className,
    )}
  >
    {dot && <span className={cn("h-1.5 w-1.5 rounded-full", TONE_DOT[tone])} />}
    {children}
  </span>
);

/* ─── Segmented control ─────────────────────────────────────────────── */

export function Segmented<T extends string>({
  value,
  onChange,
  options,
  size = "md",
  className,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { key: T; label: ReactNode; count?: number }[];
  size?: "sm" | "md";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "inline-flex max-w-full gap-0.5 overflow-x-auto rounded-[18px] bg-white p-1 shadow-card",
        className,
      )}
      role="tablist"
    >
      {options.map((o) => {
        const active = value === o.key;

        return (
          <button
            key={o.key}
            aria-selected={active}
            className={cn(
              "inline-flex items-center gap-1.5 whitespace-nowrap rounded-[14px] font-semibold transition-colors",
              size === "md"
                ? "px-3.5 py-1.5 text-sm"
                : "px-3 py-1.5 text-xs sm:py-1",
              active
                ? "bg-pastel-sky text-deep-sky"
                : "text-gray-600 hover:bg-brand-50 hover:text-ink",
            )}
            role="tab"
            type="button"
            onClick={() => onChange(o.key)}
          >
            {o.label}
            {typeof o.count === "number" && (
              <span
                className={cn(
                  "rounded-full px-1.5 text-[11px] tabular-nums",
                  active ? "bg-white/60" : "bg-black/[0.06]",
                )}
              >
                {o.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/* ─── Search ─────────────────────────────────────────────────────────── */

export const SearchInput = ({
  className,
  classNames,
  ...props
}: InputProps) => (
  <Input
    isClearable
    className={cn("w-full sm:max-w-xs", className)}
    classNames={{
      inputWrapper:
        "bg-white border border-transparent shadow-card data-[hover=true]:border-brand-200 group-data-[focus=true]:border-brand-500",
      ...classNames,
    }}
    startContent={<Search className="shrink-0 text-gray-400" size={16} />}
    variant="bordered"
    {...props}
  />
);

/** Search + filters row under the page header. */
export const Toolbar = ({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) => (
  <div
    className={cn(
      "flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-center",
      className,
    )}
  >
    {children}
  </div>
);

/* ─── Tables ─────────────────────────────────────────────────────────── */

/** Scroll wrapper + table. Put it inside <Panel flush>. */
export const DataTable = ({
  children,
  minWidth = 640,
  className,
}: {
  children: ReactNode;
  minWidth?: number;
  className?: string;
}) => (
  <div className={cn("overflow-x-auto", className)}>
    <table className="w-full text-sm" style={{ minWidth }}>
      {children}
    </table>
  </div>
);

export const Th = ({
  className,
  ...props
}: ThHTMLAttributes<HTMLTableCellElement>) => (
  <th
    className={cn(
      "bg-brand-50/60 px-5 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-gray-500 first:pl-5",
      className,
    )}
    {...props}
  />
);

export const Td = ({
  className,
  ...props
}: TdHTMLAttributes<HTMLTableCellElement>) => (
  <td
    className={cn("px-5 py-3.5 align-middle text-gray-700", className)}
    {...props}
  />
);

/** Row class: subtle divider + hover. */
export const TR =
  "border-t border-black/[0.05] transition-colors hover:bg-brand-50/50";

/** Controls inside a clickable row/card that keep their own click. */
const ROW_IGNORE =
  'a, button, input, select, textarea, label, [role="button"]:not([data-row-self]), [role="menuitem"], [role="checkbox"], [role="switch"], [data-row-ignore]';

/**
 * True when a click on a clickable row/card should open it: not on a nested
 * control, not from a portal (modals/menus opened from the row bubble through
 * React), and not the end of a text selection (copying a phone number).
 */
const isRowOpenClick = (e: MouseEvent<HTMLElement>) => {
  const target = e.target as HTMLElement;

  if (e.defaultPrevented || !e.currentTarget.contains(target)) return false;
  const control = target.closest(ROW_IGNORE);

  if (
    control &&
    e.currentTarget.contains(control) &&
    control !== e.currentTarget
  )
    return false;

  return !window.getSelection()?.toString();
};

interface RowProps extends HTMLAttributes<HTMLTableRowElement> {
  /**
   * Opens the record on a click anywhere in the row. Keyboard users keep the
   * row's own "Открыть"/edit button, so the row itself isn't a tab stop.
   * The event is passed for Cmd/Ctrl-click handling.
   */
  onOpen?: (e: MouseEvent<HTMLTableRowElement>) => void;
}

/** Table row; with `onOpen` the whole row opens the record. */
export const Row = ({ onOpen, className, onClick, ...props }: RowProps) => (
  <tr
    className={cn(
      TR,
      onOpen && "cursor-pointer hover:bg-brand-50/50",
      className,
    )}
    onClick={(e) => {
      onClick?.(e);
      if (onOpen && isRowOpenClick(e)) onOpen(e);
    }}
    {...props}
  />
);

/** Cmd/Ctrl/middle-click → new tab, otherwise `go()` (client-side navigation). */
export const openHref = (
  e: MouseEvent<HTMLElement> | undefined,
  href: string,
  go: () => void,
) => {
  if (e && (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1)) {
    window.open(href, "_blank", "noopener");
  } else {
    go();
  }
};

/* ─── Modal ──────────────────────────────────────────────────────────── */

interface AppModalProps extends Omit<ModalProps, "children" | "title"> {
  title: ReactNode;
  subtitle?: ReactNode;
  icon?: ReactNode;
  iconTone?: Tone;
  footer?: ReactNode;
  children: ReactNode;
}

/**
 * True while the last press was beside the dialog and a list or a calendar was
 * open over it: such a press only closes the list. The dialog doesn't know
 * about them (see TOP_LAYER) and would close too, losing what was typed.
 */
const usePressClosesLayer = () => {
  const closesLayer = useRef(false);

  useEffect(() => {
    const onPress = (e: Event) => {
      closesLayer.current =
        e.type === "pointerdown" &&
        !(e.target as Element).closest('[role="dialog"]') &&
        Boolean(document.querySelector(TOP_LAYER_SELECTOR));
    };

    document.addEventListener("pointerdown", onPress, true);
    document.addEventListener("keydown", onPress, true);

    return () => {
      document.removeEventListener("pointerdown", onPress, true);
      document.removeEventListener("keydown", onPress, true);
    };
  }, []);

  return closesLayer;
};

/** One modal look: icon + title + subtitle header, scrollable body, footer actions. */
export const AppModal = ({
  title,
  subtitle,
  icon,
  iconTone = "brand",
  footer,
  children,
  classNames,
  onClose,
  ...props
}: AppModalProps) => {
  const closesLayer = usePressClosesLayer();

  return (
    <Modal
      backdrop="blur"
      classNames={{
        base: "rounded-[28px]",
        backdrop: "bg-deep-sky/30",
        header: "px-6 pt-6 pb-2",
        body: "px-6 py-4",
        footer: "px-6 pb-6 pt-2",
        closeButton: "top-4 right-4",
        ...classNames,
      }}
      placement="auto"
      scrollBehavior="inside"
      {...props}
      onClose={() => {
        if (!closesLayer.current) onClose?.();
      }}
    >
      <ModalContent>
        <ModalHeader className="flex items-start gap-3">
          {icon && <IconTile tone={iconTone}>{icon}</IconTile>}
          <div className="min-w-0 pr-6">
            <div className="text-xl font-bold leading-tight text-ink">
              {title}
            </div>
            {subtitle && (
              <div className="mt-0.5 text-sm font-normal text-gray-500">
                {subtitle}
              </div>
            )}
          </div>
        </ModalHeader>
        <ModalBody>{children}</ModalBody>
        {footer && <ModalFooter className="gap-2">{footer}</ModalFooter>}
      </ModalContent>
    </Modal>
  );
};

/* ─── Misc ───────────────────────────────────────────────────────────── */

/** Small uppercase label above a group of fields or a list. */
export const SectionLabel = ({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) => (
  <div
    className={cn(
      "text-[11px] font-semibold uppercase tracking-wider text-gray-400",
      className,
    )}
  >
    {children}
  </div>
);

/* ─── Mobile list (tables → cards below md) ──────────────────────────── */

/**
 * Card used instead of a table row on phones. Pattern:
 *
 *   <div className="hidden md:block"><DataTable>…</DataTable></div>
 *   <MobileList className="md:hidden">
 *     {rows.map((r) => <MobileCard key={r.id} … />)}
 *   </MobileList>
 */
export const MobileList = ({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) => (
  <div className={cn("divide-y divide-black/[0.05]", className)}>
    {children}
  </div>
);

interface MobileCardProps {
  /** Avatar / icon on the left. */
  leading?: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  /** Status badge on the right of the title. */
  badge?: ReactNode;
  /** Label → value pairs shown as a compact 2-column grid. */
  meta?: { label: ReactNode; value: ReactNode }[];
  /** Buttons row at the bottom (full-width on phones). */
  actions?: ReactNode;
  /** Makes the whole card open the record (buttons and links stay clickable). */
  onPress?: () => void;
  className?: string;
}

export const MobileCard = ({
  leading,
  title,
  subtitle,
  badge,
  meta,
  actions,
  onPress,
  className,
}: MobileCardProps) => (
  // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- keyboard path is the focusable header below
  <div
    className={cn(
      "flex flex-col gap-3 px-4 py-4",
      onPress &&
        "cursor-pointer transition-colors hover:bg-brand-50/50 active:bg-brand-50",
      className,
    )}
    onClick={(e) => {
      if (onPress && isRowOpenClick(e)) onPress();
    }}
  >
    <div
      data-row-self
      className="flex items-start gap-3 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-brand"
      role={onPress ? "button" : undefined}
      tabIndex={onPress ? 0 : undefined}
      onKeyDown={(e) => {
        if (onPress && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onPress();
        }
      }}
    >
      {leading}
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 truncate font-semibold text-ink">{title}</div>
          {badge && <div className="shrink-0">{badge}</div>}
        </div>
        {subtitle && (
          <div className="truncate text-xs text-gray-500">{subtitle}</div>
        )}
      </div>
    </div>
    {meta && meta.length > 0 && (
      <dl className="grid grid-cols-2 gap-x-4 gap-y-2 rounded-2xl bg-brand-50/70 px-3 py-2.5">
        {meta.map((m, i) => (
          <div key={i} className="min-w-0">
            <dt className="text-[11px] text-gray-500">{m.label}</dt>
            <dd className="truncate text-sm text-ink tabular-nums">
              {m.value}
            </dd>
          </div>
        ))}
      </dl>
    )}
    {actions && (
      <div className="flex flex-wrap gap-2 [&>*]:flex-1">{actions}</div>
    )}
  </div>
);
