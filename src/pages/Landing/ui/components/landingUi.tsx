import type { ReactNode } from "react";

import { useEffect, useRef } from "react";
import { cn } from "@heroui/theme";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import { useTranslation } from "react-i18next";

/*
 * Small design primitives shared by the public landing and the student
 * cabinet. The admin has its own kit (src/shared/ui/kit); the landing keeps a
 * softer, friendlier look but follows the same idea: one style per role.
 *
 * Green text/CTA colour is #15803d (5:1 on white) — the lighter brand greens
 * (#3cb96a, #22bb79) are used only for decoration, never for text on white.
 */

/* ─── Layout & typography ──────────────────────────────────────────────── */

/** Every landing section: same max-width, side gutters and vertical rhythm. */
export const SECTION =
  "relative mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 md:px-16 md:py-24";

/** Inner column that keeps long lines readable inside a section. */
export const INNER = "mx-auto w-full max-w-5xl";

/** White rounded "sheet" floating on the page gradient. */
export const SHEET = "bg-white rounded-[32px] md:rounded-[48px]";

/** Section title — the only h2 style on the landing. */
export const TITLE =
  "text-3xl md:text-5xl font-bold tracking-tight text-ink leading-[1.12] text-balance";

/** Second-level heading inside a section. */
export const SUBHEADING =
  "text-2xl md:text-3xl font-bold tracking-tight text-ink leading-tight text-balance";

/** Section subtitle / lead paragraph. */
export const SUBTITLE =
  "text-base md:text-xl text-gray-500 leading-relaxed text-pretty";

/** Accessible green for text on white and light surfaces. */
export const ACCENT_TEXT = "text-[#15803d]";

/* ─── Surfaces ─────────────────────────────────────────────────────────── */

export const CARD = "rounded-3xl bg-white ring-1 ring-black/5 shadow-card";

export const CARD_HOVER =
  "transition-[transform,box-shadow] duration-300 ease-out hover:shadow-card-hover motion-safe:hover:-translate-y-1 motion-reduce:transition-none";

export const ICON_TILE =
  "flex shrink-0 items-center justify-center rounded-2xl ring-1 ring-black/5";

/** Keyboard focus ring for custom clickable surfaces. */
export const FOCUS_RING =
  "outline-none focus-visible:ring-2 focus-visible:ring-[#15803d] focus-visible:ring-offset-2";

/* ─── Buttons ──────────────────────────────────────────────────────────── */

const BTN_BASE =
  "inline-flex items-center justify-center gap-2 rounded-full font-semibold text-center select-none cursor-pointer transition-[background-color,color,box-shadow,transform] duration-200 outline-none focus-visible:ring-2 focus-visible:ring-[#15803d] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 motion-safe:active:scale-[0.98]";

const BTN_VARIANT = {
  /** The one main action: white on #15803d (5:1). */
  primary:
    "bg-[#15803d] text-white shadow-[0_8px_20px_-8px_rgba(21,128,61,0.55)] hover:bg-[#166534] hover:shadow-[0_12px_24px_-8px_rgba(21,128,61,0.6)]",
  /** Secondary: white pill with green text and a soft ring. */
  secondary:
    "bg-white text-[#15803d] ring-1 ring-inset ring-[#15803d]/25 hover:bg-[#f0fdf4] hover:ring-[#15803d]/45",
  /** Tertiary (Back, Cancel). */
  ghost: "text-gray-600 hover:bg-gray-100 hover:text-ink",
} as const;

const BTN_SIZE = {
  sm: "min-h-10 px-4 text-sm",
  md: "min-h-12 px-6 text-base",
  lg: "min-h-14 px-8 text-lg md:min-h-16 md:px-10 md:text-xl",
} as const;

export type BtnVariant = keyof typeof BTN_VARIANT;
export type BtnSize = keyof typeof BTN_SIZE;

/** Class names for a landing button (works on <button>, <a>, HeroUI Button). */
export const btn = (
  variant: BtnVariant = "primary",
  size: BtnSize = "md",
  className?: string,
) => cn(BTN_BASE, BTN_VARIANT[variant], BTN_SIZE[size], className);

/* ─── Section heading ──────────────────────────────────────────────────── */

export function Eyebrow({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#127546] shadow-sm ring-1 ring-[#3cb96a]/25",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="h-1.5 w-1.5 rounded-full bg-[#22bb79]"
      />
      {children}
    </span>
  );
}

interface SectionHeadingProps {
  title: ReactNode;
  eyebrow?: ReactNode;
  subtitle?: ReactNode;
  align?: "center" | "start";
  className?: string;
}

export function SectionHeading({
  title,
  eyebrow,
  subtitle,
  align = "center",
  className,
}: SectionHeadingProps) {
  const centered = align === "center";

  return (
    <div
      className={cn(
        "mb-10 flex flex-col gap-4 md:mb-14",
        centered
          ? "mx-auto max-w-3xl items-center text-center"
          : "items-center text-center md:items-start md:text-left",
        className,
      )}
    >
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <h2 className={TITLE}>{title}</h2>
      {subtitle && (
        <p className={cn(SUBTITLE, centered && "max-w-2xl")}>{subtitle}</p>
      )}
    </div>
  );
}

/* ─── Form fields ──────────────────────────────────────────────────────── */

export const FIELD_LABEL = "mb-1.5 block text-sm font-medium text-gray-700";

/** 48px tall, 16px text (no iOS zoom), brand-green focus ring. */
export const INPUT =
  "block h-12 w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 text-base text-ink placeholder:text-gray-400 outline-none transition-[border-color,background-color,box-shadow] duration-150 hover:border-gray-300 focus:border-[#15803d] focus:bg-white focus:ring-4 focus:ring-[#15803d]/15";

export const INPUT_INVALID =
  "border-rose-300 bg-rose-50/60 hover:border-rose-400 focus:border-rose-500 focus:ring-rose-500/15";

export const FIELD_ERROR = "mt-1.5 text-xs font-medium text-rose-600";

/** Selectable option tile (booking format / branch, tariff plan). */
export const OPTION =
  "relative rounded-2xl border-2 bg-white text-left transition-[border-color,background-color,box-shadow] duration-150 outline-none focus-visible:ring-4 focus-visible:ring-[#15803d]/20";

export const OPTION_IDLE = "border-gray-200 hover:border-gray-300";

export const OPTION_SELECTED =
  "border-[#15803d] bg-[#f0fdf4] shadow-[0_6px_16px_-10px_rgba(21,128,61,0.6)]";

/* ─── Modal ────────────────────────────────────────────────────────────── */

const MODAL_SIZE = {
  sm: "max-w-md",
  md: "max-w-lg",
  lg: "max-w-2xl",
} as const;

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([tabindex="-1"]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

interface LandingModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
  size?: keyof typeof MODAL_SIZE;
  /** id of the element that names the dialog (its h2). */
  labelledBy?: string;
  /** No inner padding — for media-first panels (news). */
  flush?: boolean;
  /** "overlay" puts the close button on a frosted chip (over images). */
  closeTone?: "soft" | "overlay";
  className?: string;
}

/**
 * Modal shell for the landing: rounded-3xl panel, close button with an
 * aria-label, Esc to close, body scroll lock, focus moved in and restored,
 * Tab kept inside the panel. Children are frozen by AnimatePresence while the
 * panel fades out, so wizards can reset their state on close without a flash.
 */
export function LandingModal({
  isOpen,
  onClose,
  children,
  size = "md",
  labelledBy,
  flush,
  closeTone = "soft",
  className,
}: LandingModalProps) {
  const { t } = useTranslation();
  const reduceMotion = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);

  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const { overflow, paddingRight } = document.body.style;
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;

    document.body.style.overflow = "hidden";
    if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onCloseRef.current();

        return;
      }
      const panel = panelRef.current;

      if (e.key !== "Tab" || !panel) return;
      const nodes = Array.from(
        panel.querySelectorAll<HTMLElement>(FOCUSABLE),
      ).filter((el) => el.getClientRects().length > 0);

      if (!nodes.length) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      const active = document.activeElement;

      if (e.shiftKey && (active === first || active === panel)) {
        e.preventDefault();
        last.focus();
      } else if (
        !e.shiftKey &&
        (active === last || !panel.contains(active as Node))
      ) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKey);
    const raf = requestAnimationFrame(() =>
      panelRef.current?.focus({ preventScroll: true }),
    );

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      document.body.style.paddingRight = paddingRight;
      previouslyFocused?.focus?.({ preventScroll: true });
    };
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="landing-modal"
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-50 overflow-y-auto overscroll-contain"
          exit={{ opacity: 0 }}
          initial={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <div
            aria-hidden="true"
            className="fixed inset-0 bg-ink/55 backdrop-blur-[2px]"
            onClick={onClose}
          />
          <div className="pointer-events-none relative flex min-h-full items-center justify-center p-3 sm:p-6">
            <motion.div
              ref={panelRef}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              aria-labelledby={labelledBy}
              aria-modal="true"
              className={cn(
                "pointer-events-auto relative w-full overflow-hidden rounded-3xl bg-white shadow-pop ring-1 ring-black/5 outline-none",
                !flush && "p-6 sm:p-8",
                MODAL_SIZE[size],
                className,
              )}
              exit={
                reduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: 8, scale: 0.98 }
              }
              initial={
                reduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: 16, scale: 0.98 }
              }
              role="dialog"
              tabIndex={-1}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              <button
                aria-label={t("landing.common.close", {
                  defaultValue: t("landing.news.close"),
                })}
                className={cn(
                  "absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[#15803d] focus-visible:ring-offset-2",
                  closeTone === "overlay"
                    ? "bg-white/90 text-gray-700 shadow-sm backdrop-blur hover:bg-white"
                    : "bg-gray-100 text-gray-500 hover:bg-gray-200 hover:text-ink",
                )}
                type="button"
                onClick={onClose}
              >
                <X aria-hidden="true" size={18} strokeWidth={2.25} />
              </button>
              {children}
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface ModalHeaderProps {
  id?: string;
  title: ReactNode;
  subtitle?: ReactNode;
  icon?: ReactNode;
  /** Rendered above the title (e.g. the booking step indicator). */
  top?: ReactNode;
  className?: string;
}

export function ModalHeader({
  id,
  title,
  subtitle,
  icon,
  top,
  className,
}: ModalHeaderProps) {
  return (
    <div className={cn("mb-6 pr-12", className)}>
      {top}
      {icon && (
        <div
          className={cn(
            ICON_TILE,
            "mb-4 h-12 w-12 bg-[#f0fdf4] text-[#15803d]",
          )}
        >
          {icon}
        </div>
      )}
      <h2
        className="text-2xl font-bold tracking-tight text-ink leading-tight text-balance"
        id={id}
      >
        {title}
      </h2>
      {subtitle && (
        <p className="mt-1.5 text-[15px] text-gray-500 leading-relaxed text-pretty">
          {subtitle}
        </p>
      )}
    </div>
  );
}
