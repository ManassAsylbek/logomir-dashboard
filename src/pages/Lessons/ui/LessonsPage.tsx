import type { ReactNode } from "react";
import type { Lesson } from "../../../shared/api/lessons/types";

import { useMemo, useState } from "react";
import { cn } from "@heroui/theme";
import { MotionConfig } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  CalendarPlus,
  Clock,
  MapPin,
  MonitorPlay,
  PlayCircle,
  UserRound,
  Video,
} from "lucide-react";
import { useTranslation } from "react-i18next";

import { LandingNavbar } from "../../Landing/ui/components/LandingNavbar";
import { LandingFooter } from "../../Landing/ui/components/LandingFooter";
import { BookingModal } from "../../Landing/ui/components/BookingModal";
import {
  Band,
  CARD,
  CARD_HOVER,
  Eyebrow,
  ICON_TILE,
  btn,
} from "../../Landing/ui/components/landingUi";
import { useLessons } from "../../../shared/services/lessons/useLessons";
import { useKidTheme } from "../lib/useKidTheme";

import useUser from "@/shared/services/user/useUser";
import { useUserTariffs } from "@/shared/services/userTariffs/useUserTariffs";
import { getDateLocale } from "@/shared/lib/date";
import { Dolphin } from "@/shared/ui/brand";

// ─── helpers ────────────────────────────────────────────────────────────────

function formatTime(iso: string | null): string {
  if (!iso) return "—";

  return new Date(iso).toLocaleTimeString(getDateLocale(), {
    hour: "2-digit",
    minute: "2-digit",
  });
}

type LabelType = "today" | "tomorrow" | "date";

function getDateLabel(
  iso: string | null,
  t: (key: string) => string,
): { label: string; type: LabelType } {
  if (!iso) return { label: "—", type: "date" };
  const lessonDate = new Date(iso);
  const today = new Date();
  const tomorrow = new Date();

  tomorrow.setDate(today.getDate() + 1);

  const isSameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  if (isSameDay(lessonDate, today))
    return { label: t("landing.lessonsPage.today"), type: "today" };
  if (isSameDay(lessonDate, tomorrow))
    return { label: t("landing.lessonsPage.tomorrow"), type: "tomorrow" };

  const label = lessonDate.toLocaleDateString(getDateLocale(), {
    weekday: "short",
    day: "numeric",
    month: "long",
  });

  return { label, type: "date" };
}

// ─── badge component ─────────────────────────────────────────────────────────

const BADGE =
  "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold";

function LessonBadge({ label, type }: { label: string; type: LabelType }) {
  if (type === "today") {
    return (
      <span className={cn(BADGE, "bg-brand-500 text-white")}>
        <span
          aria-hidden="true"
          className="h-1.5 w-1.5 rounded-full bg-white motion-safe:animate-pulse"
        />
        {label}
      </span>
    );
  }
  if (type === "tomorrow") {
    return (
      <span className={cn(BADGE, "bg-pastel-yellow text-deep-yellow")}>
        <span
          aria-hidden="true"
          className="h-1.5 w-1.5 rounded-full bg-current"
        />
        {label}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-canvas px-3 py-1 text-xs font-semibold text-gray-600 first-letter:uppercase">
      <CalendarDays aria-hidden="true" size={13} />
      {label}
    </span>
  );
}

// ─── card component ───────────────────────────────────────────────────────────

function LessonCard({ lesson, isPast }: { lesson: Lesson; isPast?: boolean }) {
  const { t } = useTranslation();
  const { label, type } = getDateLabel(lesson.start_time, t);

  const timeRange =
    lesson.start_time && lesson.end_time
      ? `${formatTime(lesson.start_time)}–${formatTime(lesson.end_time)}`
      : "—";

  const displayName =
    lesson.name ?? `${t("landing.lessonsPage.lesson")} #${lesson.id}`;
  const isOnline = lesson.lesson_type === "online";
  const lessonTypeLabel = isOnline
    ? t("landing.lessonsPage.online")
    : t("landing.lessonsPage.offline");
  const branchLabel = lesson.branch_name ?? lessonTypeLabel;
  const canJoin = !isPast && isOnline && Boolean(lesson.meet_link);

  return (
    <article
      className={cn(
        "flex flex-col gap-5 rounded-[28px] p-5 md:p-6",
        isPast ? "bg-white/70" : cn("bg-white shadow-card", CARD_HOVER),
        type === "today" && !isPast && "ring-2 ring-brand-300",
      )}
    >
      {/* Top row: date + time */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <LessonBadge label={label} type={type} />
        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-600 tabular-nums">
          <Clock aria-hidden="true" size={14} />
          {timeRange}
        </span>
      </div>

      {/* Name */}
      <div className="flex items-start gap-4">
        <span
          className={cn(
            ICON_TILE,
            "h-14 w-14",
            isPast
              ? "bg-gray-100 text-gray-500"
              : isOnline
                ? "bg-pastel-cyan text-deep-cyan"
                : "bg-pastel-peach text-deep-peach",
          )}
        >
          {isOnline ? (
            <Video aria-hidden="true" size={22} />
          ) : (
            <MapPin aria-hidden="true" size={22} />
          )}
        </span>
        <div className="min-w-0 flex-1">
          <p className="mb-0.5 text-sm text-gray-500">{branchLabel}</p>
          <h3
            className={cn(
              "text-lg font-extrabold leading-snug tracking-tight md:text-xl",
              isPast ? "text-gray-600" : "text-ink",
            )}
          >
            {displayName}
          </h3>
          {lesson.specialist_name && (
            <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-gray-500">
              <UserRound aria-hidden="true" size={14} />
              {lesson.specialist_name}
            </p>
          )}
          {lesson.description && (
            <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-gray-500">
              {lesson.description}
            </p>
          )}
        </div>
      </div>

      {/* Actions */}
      {(canJoin || lesson.record_file || isPast) && (
        <div className="mt-auto flex flex-wrap items-center gap-3 border-t border-gray-100 pt-4">
          {canJoin && (
            <a
              className={btn("primary", "md", "w-full sm:w-auto")}
              href={lesson.meet_link ?? undefined}
              rel="noopener noreferrer"
              target="_blank"
            >
              <MonitorPlay aria-hidden="true" size={18} />
              {t("landing.lessonsPage.joinMeet")}
            </a>
          )}
          {lesson.record_file ? (
            <a
              className={btn("secondary", "sm", "group")}
              href={lesson.record_file}
              rel="noopener noreferrer"
              target="_blank"
            >
              <PlayCircle aria-hidden="true" size={16} />
              {t("landing.lessonsPage.recordLesson")}
              <ArrowRight
                aria-hidden="true"
                className="transition-transform duration-200 motion-safe:group-hover:translate-x-0.5"
                size={14}
              />
            </a>
          ) : isPast ? (
            <span className="text-sm text-gray-500">
              {t("landing.lessonsPage.recordUnavailable")}
            </span>
          ) : null}
        </div>
      )}
    </article>
  );
}

// ─── page ─────────────────────────────────────────────────────────────────────

function LessonsSection({
  title,
  lessons,
  isPast,
  empty,
}: {
  title: string;
  lessons: Lesson[];
  isPast?: boolean;
  /** Shown instead of the grid when the list is empty; section hidden if absent. */
  empty?: ReactNode;
}) {
  if (!lessons.length && !empty) return null;

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <h2 className="text-2xl font-extrabold tracking-tight text-ink md:text-3xl">
          {title}
        </h2>
        {lessons.length > 0 && (
          <span className="rounded-full bg-pastel-sky px-2.5 py-0.5 text-sm font-bold text-deep-sky tabular-nums">
            {lessons.length}
          </span>
        )}
      </div>
      {lessons.length ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5">
          {lessons.map((lesson) => (
            <LessonCard key={lesson.id} isPast={isPast} lesson={lesson} />
          ))}
        </div>
      ) : (
        empty
      )}
    </section>
  );
}

function LessonSkeleton() {
  return (
    <div
      aria-hidden="true"
      className={cn(CARD, "flex flex-col gap-5 p-5 md:p-6")}
    >
      <div className="flex justify-between">
        <div className="h-6 w-24 rounded-full bg-gray-100 motion-safe:animate-pulse" />
        <div className="h-4 w-28 rounded-full bg-gray-100 motion-safe:animate-pulse" />
      </div>
      <div className="flex gap-4">
        <div className="h-12 w-12 rounded-2xl bg-gray-100 motion-safe:animate-pulse" />
        <div className="flex-1 space-y-2">
          <div className="h-3 w-1/3 rounded bg-gray-100 motion-safe:animate-pulse" />
          <div className="h-5 w-2/3 rounded bg-gray-200 motion-safe:animate-pulse" />
        </div>
      </div>
      <div className="h-12 w-40 rounded-full bg-gray-100 motion-safe:animate-pulse" />
    </div>
  );
}

export default function LessonsPage() {
  const { t } = useTranslation();
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const { data: user } = useUser();
  const isGirl = useKidTheme(user?.gender);
  const { data: tariffs } = useUserTariffs(user?.id);
  const { data, isLoading, isError } = useLessons();

  // Upcoming first (soonest on top), then the history (latest on top).
  const { upcoming, past } = useMemo(() => {
    const now = Date.now();
    const list = data?.results ?? [];
    const ts = (l: Lesson) => (l.start_time ? Date.parse(l.start_time) : 0);
    const isOver = (l: Lesson) =>
      (l.end_time ? Date.parse(l.end_time) : ts(l)) < now;

    return {
      upcoming: list.filter((l) => !isOver(l)).sort((a, b) => ts(a) - ts(b)),
      past: list.filter(isOver).sort((a, b) => ts(b) - ts(a)),
    };
  }, [data]);

  const lessonsLeft = (tariffs ?? []).reduce(
    (sum, ut) => sum + (Number(ut.lessons_left) || 0),
    0,
  );
  const lessonsTotal = (tariffs ?? []).reduce(
    (sum, ut) => sum + (Number(ut.lessons_total) || 0),
    0,
  );
  const hasLessons = upcoming.length + past.length > 0;
  const openBooking = () => setIsBookingOpen(true);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen overflow-x-clip bg-canvas font-sans text-gray-800 flex flex-col">
        <BookingModal
          isOpen={isBookingOpen}
          onClose={() => setIsBookingOpen(false)}
        />

        {/* Navbar */}
        <LandingNavbar onOpenModal={openBooking} />

        {/* Content */}
        <main className="max-w-6xl mx-auto w-full px-5 sm:px-8 md:px-16 pb-16 flex-1 flex flex-col gap-10">
          <Band
            className="-mb-2 pb-12 pt-28 md:pb-16 md:pt-32"
            edges="bottom"
            tone="cyan"
          >
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div className="flex flex-col items-start gap-4">
                <Eyebrow className="bg-white text-current">
                  {t("landing.lessonsPage.breadcrumb")}
                </Eyebrow>
                <h1 className="text-[34px] font-black leading-[1.1] tracking-tight text-ink text-balance md:text-5xl">
                  {user?.full_name
                    ? t("landing.lessonsPage.greeting", {
                        name: user.full_name.split(" ")[0],
                      })
                    : t("landing.lessonsPage.title")}
                </h1>
                {hasLessons && (
                  <button
                    className={btn("primary", "md")}
                    type="button"
                    onClick={openBooking}
                  >
                    <CalendarPlus aria-hidden="true" size={18} />
                    {t("landing.lessonsPage.book")}
                  </button>
                )}
              </div>
              {tariffs && tariffs.length > 0 && (
                <div className={cn(CARD, "w-full p-5 md:w-80")}>
                  <div className="flex items-baseline gap-2 text-gray-600">
                    <span className="text-4xl font-black leading-none tracking-tight text-ink tabular-nums">
                      {lessonsLeft}
                    </span>
                    <span className="text-[15px] font-medium">
                      {t("landing.lessonsPage.lessonsLeft")}
                    </span>
                  </div>
                  {lessonsTotal > 0 && (
                    <div className="mt-4 h-3 overflow-hidden rounded-full bg-gray-100">
                      <div
                        className="stripes h-full rounded-full bg-brand-500"
                        style={{
                          width: `${Math.min(100, (lessonsLeft / lessonsTotal) * 100)}%`,
                        }}
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          </Band>

          {isLoading && (
            <div
              className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5"
              role="status"
            >
              <span className="sr-only">
                {t("landing.lessonsPage.loading")}
              </span>
              <LessonSkeleton />
              <LessonSkeleton />
            </div>
          )}

          {isError && (
            <div
              className={cn(CARD, "flex items-center gap-4 p-5 text-rose-700")}
              role="alert"
            >
              <span
                className={cn(ICON_TILE, "h-11 w-11 bg-rose-100 text-rose-700")}
              >
                <AlertCircle aria-hidden="true" size={20} />
              </span>
              <span className="text-[15px]">
                {t("landing.lessonsPage.loadError")}
              </span>
            </div>
          )}

          {!isLoading && !isError && !hasLessons && (
            <div className="dots flex flex-col items-center gap-5 rounded-[32px] bg-pastel-cyan px-6 py-10 text-center text-deep-cyan md:py-14">
              <Dolphin
                accessory={isGirl ? "bow" : "cap"}
                className="w-40 motion-safe:animate-bob md:w-52"
              />
              <p className="max-w-sm text-lg font-bold leading-snug md:text-xl">
                {t("landing.lessonsPage.empty")}
              </p>
              <button
                className={btn("primary", "lg", "w-full max-w-sm")}
                type="button"
                onClick={openBooking}
              >
                {t("landing.lessonsPage.book")}
              </button>
            </div>
          )}

          {!isLoading && !isError && hasLessons && (
            <>
              <LessonsSection
                empty={
                  <div
                    className={cn(
                      CARD,
                      "flex flex-col items-start gap-4 p-5 sm:flex-row sm:items-center sm:justify-between md:p-6",
                    )}
                  >
                    <p className="text-[15px] font-medium text-gray-600">
                      {t(
                        "landing.lessonsPage.noUpcoming",
                        "Ближайших занятий пока нет.",
                      )}
                    </p>
                    <button
                      className={btn("primary", "sm")}
                      type="button"
                      onClick={openBooking}
                    >
                      {t("landing.lessonsPage.book")}
                      <ArrowRight aria-hidden="true" size={16} />
                    </button>
                  </div>
                }
                lessons={upcoming}
                title={t("landing.lessonsPage.upcoming")}
              />
              <LessonsSection
                isPast
                lessons={past}
                title={t("landing.lessonsPage.past")}
              />
            </>
          )}
        </main>

        {/* Footer */}
        <LandingFooter />
      </div>
    </MotionConfig>
  );
}
