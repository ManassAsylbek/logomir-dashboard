import type { ReactNode } from "react";

import { useEffect, useRef } from "react";
import { cn } from "@heroui/theme";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import { useTranslation } from "react-i18next";

import { PASTEL_BG, PASTEL_TEXT, type PastelTone } from "@/shared/ui/brand";

/*
 * Small design primitives shared by the public landing and the student
 * cabinet, in the look of the mobile app: pastel blocks with deep text of the
 * same hue, white cards without borders, keys with a hard lower edge.
 * The admin has its own kit (src/shared/ui/kit) with the same colours.
 */

/* ─── Layout & typography ──────────────────────────────────────────────── */

/** Every landing section: same max-width, side gutters and vertical rhythm. */
export const SECTION =
  "relative mx-auto w-full max-w-6xl px-5 py-14 sm:px-8 md:px-16 md:py-20";

/** Inner column that keeps long lines readable inside a section. */
export const INNER = "mx-auto w-full max-w-5xl";

/** White rounded "sheet" on the pale page. */
export const SHEET = "bg-white rounded-[32px] md:rounded-[48px]";

/** Section title — the only h2 style on the landing. */
export const TITLE =
  "text-[32px] md:text-5xl font-extrabold tracking-tight text-ink leading-[1.12] text-balance";

/** Second-level heading inside a section. */
export const SUBHEADING =
  "text-2xl md:text-4xl font-extrabold tracking-tight text-ink leading-tight text-balance";

/** Section subtitle / lead paragraph. */
export const SUBTITLE =
  "text-base md:text-lg text-gray-600 leading-relaxed text-pretty";

/** Accent for text on white and light surfaces. */
export const ACCENT_TEXT = "text-brand-600";

/* ─── Surfaces ─────────────────────────────────────────────────────────── */

export const CARD = "rounded-[28px] bg-white shadow-card";

export const CARD_HOVER =
  "transition-[transform,box-shadow] duration-300 ease-out hover:shadow-card-hover motion-safe:hover:-translate-y-1 motion-reduce:transition-none";

export const ICON_TILE =
  "flex shrink-0 items-center justify-center rounded-[20px]";

/** Keyboard focus ring for custom clickable surfaces. */
export const FOCUS_RING =
  "outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2";

/* ─── Buttons ──────────────────────────────────────────────────────────── */

const BTN_BASE =
  "inline-flex items-center justify-center gap-2 font-bold text-center select-none cursor-pointer transition-[background-color,color,box-shadow,transform] duration-150 outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-500 disabled:cursor-not-allowed disabled:opacity-50";

const BTN_VARIANT = {
  /** The one main action: a blue key that goes down when pressed. */
  primary:
    "bg-brand-500 text-white shadow-key hover:bg-brand-600 active:translate-y-[3px] active:shadow-key-down",
  /** Secondary: a white key. */
  secondary:
    "bg-white text-ink ring-1 ring-inset ring-brand-100 shadow-key-light hover:bg-brand-50 active:translate-y-[2px] active:shadow-key-light-down",
  /** Tertiary (Back, Cancel). */
  ghost: "text-gray-600 hover:bg-brand-50 hover:text-ink",
} as const;

const BTN_SIZE = {
  sm: "min-h-10 rounded-xl px-4 text-sm",
  md: "min-h-12 rounded-2xl px-6 text-base",
  lg: "min-h-14 rounded-[20px] px-8 text-lg md:min-h-16 md:px-10 md:text-xl",
} as const;

export type BtnVariant = keyof typeof BTN_VARIANT;
export type BtnSize = keyof typeof BTN_SIZE;

/** Class names for a landing button (works on <button>, <a>, HeroUI Button). */
export const btn = (
  variant: BtnVariant = "primary",
  size: BtnSize = "md",
  className?: string,
) => cn(BTN_BASE, BTN_VARIANT[variant], BTN_SIZE[size], className);

/* ─── Coloured band ────────────────────────────────────────────────────── */

interface BandProps {
  tone: PastelTone;
  children: ReactNode;
  /** "bottom" — for a band that starts at the very top of the page. */
  edges?: "both" | "bottom";
  className?: string;
}

/**
 * Dotted pastel strip with torn edges across the whole window, like the
 * headers of the app. Works inside any column: the page cuts what sticks out
 * (overflow-x-clip on its root).
 */
export function Band({ tone, children, edges = "both", className }: BandProps) {
  return (
    <div className={cn("relative isolate", PASTEL_TEXT[tone], className)}>
      <div
        aria-hidden="true"
        className={cn(
          "dots absolute -inset-x-[100vw] inset-y-0 -z-10",
          edges === "both" ? "zigzag-y" : "zigzag-b",
          PASTEL_BG[tone],
        )}
      />
      {children}
    </div>
  );
}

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
        "inline-flex items-center rounded-full bg-pastel-sky/55 px-4 py-1.5 text-sm font-bold text-deep-sky",
        className,
      )}
    >
      {children}
    </span>
  );
}

interface SectionHeadingProps {
  title: ReactNode;
  eyebrow?: ReactNode;
  subtitle?: ReactNode;
  align?: "center" | "start";
  /** "band" — on a coloured strip: white chip, text in the strip's colour. */
  tone?: "page" | "band";
  className?: string;
}

export function SectionHeading({
  title,
  eyebrow,
  subtitle,
  align = "center",
  tone = "page",
  className,
}: SectionHeadingProps) {
  const centered = align === "center";
  const onBand = tone === "band";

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
      {eyebrow && (
        <Eyebrow className={cn(onBand && "bg-white text-current")}>
          {eyebrow}
        </Eyebrow>
      )}
      <h2 className={TITLE}>{title}</h2>
      {subtitle && (
        <p
          className={cn(
            SUBTITLE,
            centered && "max-w-2xl",
            onBand && "font-medium text-current",
          )}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}

/* ─── Form fields ──────────────────────────────────────────────────────── */

export const FIELD_LABEL = "mb-1.5 block text-sm font-medium text-gray-700";

/** 48px tall, 16px text (no iOS zoom), brand focus ring. */
export const INPUT =
  "block h-12 w-full rounded-2xl border border-transparent bg-canvas px-4 text-base text-ink placeholder:text-gray-400 outline-none transition-[border-color,background-color,box-shadow] duration-150 hover:border-brand-200 focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-500/15";

export const INPUT_INVALID =
  "border-rose-300 bg-rose-50/60 hover:border-rose-400 focus:border-rose-500 focus:ring-rose-500/15";

export const FIELD_ERROR = "mt-1.5 text-xs font-medium text-rose-600";

/** Selectable option tile (booking format / branch, tariff plan). */
export const OPTION =
  "relative rounded-2xl border-2 bg-white text-left transition-[border-color,background-color,box-shadow] duration-150 outline-none focus-visible:ring-4 focus-visible:ring-brand-500/20";

export const OPTION_IDLE =
  "border-transparent bg-canvas hover:border-brand-200";

export const OPTION_SELECTED = "border-brand-500 bg-pastel-sky/45";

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
            className="fixed inset-0 bg-deep-sky/45 backdrop-blur-[2px]"
            onClick={onClose}
          />
          <div className="pointer-events-none relative flex min-h-full items-center justify-center p-3 sm:p-6">
            <motion.div
              ref={panelRef}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              aria-labelledby={labelledBy}
              aria-modal="true"
              className={cn(
                "pointer-events-auto relative w-full overflow-hidden rounded-[32px] bg-white shadow-pop outline-none",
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
                  "absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-2xl transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2",
                  closeTone === "overlay"
                    ? "bg-white/90 text-gray-700 shadow-sm backdrop-blur hover:bg-white"
                    : "bg-canvas text-gray-600 hover:bg-brand-100 hover:text-ink",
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
            "mb-4 h-14 w-14 bg-pastel-sky text-deep-sky",
          )}
        >
          {icon}
        </div>
      )}
      <h2
        className="text-2xl font-extrabold tracking-tight text-ink leading-tight text-balance"
        id={id}
      >
        {title}
      </h2>
      {subtitle && (
        <p className="mt-1.5 text-[15px] text-gray-600 leading-relaxed text-pretty">
          {subtitle}
        </p>
      )}
    </div>
  );
}
