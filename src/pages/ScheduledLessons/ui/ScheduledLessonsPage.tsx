import type { Lesson, LessonsListParams } from "@/shared/api/lessons/types";

import { cn } from "@heroui/theme";
import {
  Building2,
  CalendarDays,
  Download,
  FileText,
  MonitorPlay,
  NotebookPen,
  Plus,
  Settings2,
  Video,
} from "lucide-react";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import AddCommentModal from "./AddCommentModal";
import { CreateLessonModal } from "./CreateLessonModal";
import ManageLessonModal from "./ManageLessonModal";

import { useDebouncedValue } from "@/shared/lib/useDebouncedValue";
import { useLessons } from "@/shared/services/lessons/useLessons";
import {
  formatTimeRange,
  formatWeekdayDate,
  isSameDay,
} from "@/shared/lib/date";
import {
  AccentIcon,
  Btn,
  Panel,
  SURFACE,
  SearchInput,
  Segmented,
  StatusBadge,
  Toolbar,
  type Tone,
} from "@/shared/ui/kit";
import { PageHeader } from "@/shared/ui/PageHeader";
import { Pager } from "@/shared/ui/Pager";
import { QueryState } from "@/shared/ui/QueryState";
import { UserAvatar } from "@/shared/ui/UserAvatar";

type Period = "upcoming" | "past" | "all";
type TypeFilter = "all" | "online" | "offline";

/** Lesson status → tone (docs/DESIGN.md). */
const STATUS_TONE: Record<string, Tone> = {
  scheduled: "sky",
  completed: "green",
  active: "brand",
  cancelled: "rose",
  available: "gray",
};

function DateBadge({ iso }: { iso: string | null }) {
  const { t } = useTranslation();

  if (!iso) return <span className="text-xs text-gray-400">—</span>;
  const d = new Date(iso);
  const tomorrow = new Date();

  tomorrow.setDate(tomorrow.getDate() + 1);

  if (isSameDay(d, new Date())) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-500 px-2.5 py-1 text-xs font-semibold text-white">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
        {t("lessons.today")}
      </span>
    );
  }
  if (isSameDay(d, tomorrow)) {
    return <StatusBadge tone="amber">{t("lessons.tomorrow")}</StatusBadge>;
  }

  return (
    <StatusBadge className="capitalize" dot={false} tone="gray">
      {formatWeekdayDate(iso)}
    </StatusBadge>
  );
}

function LessonCard({
  lesson,
  onNote,
  onManage,
}: {
  lesson: Lesson;
  onNote: () => void;
  onManage: () => void;
}) {
  const { t } = useTranslation();
  const studentName =
    lesson.user_name ||
    (lesson.user ? `${t("lessons.student")} #${lesson.user}` : "—");
  const isOnline = lesson.lesson_type === "online";
  const status = lesson.lesson_status ?? "";
  const hasProgress =
    typeof lesson.lessons_used === "number" &&
    typeof lesson.lessons_total === "number";

  return (
    <article
      className={cn(
        SURFACE,
        "flex h-full flex-col transition-shadow hover:shadow-card-hover",
      )}
    >
      <div className="flex flex-1 flex-col gap-4 p-5">
        {/* When & where */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 flex-col items-start gap-2">
            <DateBadge iso={lesson.start_time} />
            <span className="text-xl font-semibold tracking-tight text-ink tabular-nums">
              {formatTimeRange(lesson.start_time, lesson.end_time) || "—"}
            </span>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-1.5">
            <StatusBadge dot={false} tone={isOnline ? "violet" : "orange"}>
              {isOnline ? <Video size={12} /> : <Building2 size={12} />}
              {isOnline ? t("lessons.onlineShort") : t("lessons.offlineShort")}
            </StatusBadge>
            {status && (
              <StatusBadge tone={STATUS_TONE[status] ?? "gray"}>
                {t(`lessons.status.${status}`, { defaultValue: status })}
              </StatusBadge>
            )}
          </div>
        </div>

        {/* Who */}
        <div className="flex items-center gap-3">
          <UserAvatar name={lesson.user_name || String(lesson.user ?? "?")} />
          <div className="min-w-0">
            <div className="truncate font-medium text-ink">{studentName}</div>
            <div className="truncate text-xs text-gray-500">
              {lesson.name || `${t("lessons.lesson")} #${lesson.id}`}
              {lesson.branch_name && !isOnline
                ? ` · ${lesson.branch_name}`
                : ""}
              {lesson.specialist_name ? ` · ${lesson.specialist_name}` : ""}
            </div>
          </div>
        </div>

        {lesson.description && (
          <div className="flex gap-2 rounded-xl bg-canvas px-3 py-2 text-sm text-gray-600">
            <FileText className="mt-0.5 shrink-0 text-gray-400" size={14} />
            <p className="line-clamp-2">{lesson.description}</p>
          </div>
        )}

        {hasProgress && (
          <div className="flex items-center gap-3 text-xs text-gray-500">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-gray-100">
              <div
                className="stripes h-full rounded-full bg-brand-500"
                style={{
                  width: `${Math.min(100, ((lesson.lessons_used ?? 0) / Math.max(1, lesson.lessons_total ?? 1)) * 100)}%`,
                }}
              />
            </div>
            <span className="tabular-nums">
              {lesson.lessons_used}/{lesson.lessons_total}
            </span>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-2 border-t border-black/[0.05] px-5 py-3">
        {isOnline && lesson.meet_link && (
          <Btn
            as="a"
            href={lesson.meet_link}
            rel="noopener noreferrer"
            size="sm"
            startContent={<MonitorPlay size={15} />}
            target="_blank"
            tone="brand"
          >
            {t("lessons.joinMeet")}
          </Btn>
        )}
        {lesson.record_file && (
          <Btn
            as="a"
            href={lesson.record_file}
            rel="noopener noreferrer"
            size="sm"
            startContent={<Download size={15} />}
            target="_blank"
            tone="outline"
          >
            {t("lessons.record")}
          </Btn>
        )}
        <Btn
          size="sm"
          startContent={<NotebookPen size={15} />}
          tone="outline"
          onPress={onNote}
        >
          {lesson.description ? t("lessons.note.edit") : t("lessons.addNote")}
        </Btn>
        <Btn
          isIconOnly
          aria-label={t("lessons.manage.openButton")}
          className="ml-auto"
          size="sm"
          title={t("lessons.manage.openButton")}
          tone="ghost"
          onPress={onManage}
        >
          <Settings2 size={16} />
        </Btn>
      </div>
    </article>
  );
}

export default function ScheduledLessonsPage() {
  const { t } = useTranslation();
  const [noteLesson, setNoteLesson] = useState<Lesson | null>(null);
  const [manageLesson, setManageLesson] = useState<Lesson | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [period, setPeriod] = useState<Period>("upcoming");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [page, setPage] = useState(1);
  const searchDebounced = useDebouncedValue(search.trim());

  // "now" is fixed per filter change so the query key stays stable.
  const params = useMemo<LessonsListParams>(() => {
    const now = new Date().toISOString();
    const p: LessonsListParams = { page };

    if (period === "upcoming") {
      p.time_slot__start_time__gte = now;
      p.ordering = "time_slot__start_time";
    } else if (period === "past") {
      p.time_slot__start_time__lte = now;
      p.ordering = "-time_slot__start_time";
    }
    if (typeFilter !== "all") p.lesson_type = typeFilter;
    // Server-side search on the updated backend; ignored by the old one.
    if (searchDebounced) p.search = searchDebounced;

    return p;
  }, [page, period, typeFilter, searchDebounced]);

  const { data, isLoading, isError, isFetching, refetch } = useLessons(params);

  // Also filter the loaded page locally (old backend has no lesson search).
  const lessons = useMemo(() => {
    const list = [...(data?.results ?? [])];
    const dir = period === "past" ? -1 : 1;

    list.sort(
      (a, b) =>
        dir *
        ((a.start_time ? Date.parse(a.start_time) : 0) -
          (b.start_time ? Date.parse(b.start_time) : 0)),
    );
    const q = search.trim().toLowerCase();

    if (!q) return list;

    return list.filter((l) =>
      [l.name, l.branch_name, l.user_name, l.specialist_name]
        .filter(Boolean)
        .some((v) => v!.toLowerCase().includes(q)),
    );
  }, [data, search, period]);

  const changeFilter =
    <T,>(setter: (v: T) => void) =>
    (v: T) => {
      setter(v);
      setPage(1);
    };

  return (
    <>
      <div className="flex flex-col gap-6">
        <PageHeader
          actions={
            <Btn
              endContent={
                <AccentIcon>
                  <Plus size={16} />
                </AccentIcon>
              }
              tone="dark"
              onPress={() => setIsCreateOpen(true)}
            >
              {t("lessons.addLesson")}
            </Btn>
          }
          subtitle={
            typeof data?.count === "number"
              ? t("common.totalItems", { count: data.count })
              : undefined
          }
          title={t("lessons.title")}
        />

        <Toolbar>
          <SearchInput
            aria-label={t("lessons.searchPlaceholder")}
            className="lg:max-w-sm"
            placeholder={t("lessons.searchPlaceholder")}
            value={search}
            onClear={() => setSearch("")}
            onValueChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
          />
          <div className="flex min-w-0 flex-wrap gap-2">
            <Segmented<Period>
              options={[
                { key: "upcoming", label: t("lessons.period.upcoming") },
                { key: "past", label: t("lessons.period.past") },
                { key: "all", label: t("lessons.period.all") },
              ]}
              value={period}
              onChange={changeFilter(setPeriod)}
            />
            <Segmented<TypeFilter>
              options={[
                { key: "all", label: t("lessons.typeAll") },
                { key: "online", label: t("lessons.onlineShort") },
                { key: "offline", label: t("lessons.offlineShort") },
              ]}
              value={typeFilter}
              onChange={changeFilter(setTypeFilter)}
            />
          </div>
        </Toolbar>

        {isLoading || isError || lessons.length === 0 ? (
          <Panel>
            <QueryState
              emptyAction={
                !search && (
                  <Btn
                    size="sm"
                    startContent={<Plus size={14} />}
                    tone="outline"
                    onPress={() => setIsCreateOpen(true)}
                  >
                    {t("lessons.addLesson")}
                  </Btn>
                )
              }
              emptyIcon={<CalendarDays size={22} />}
              emptyText={search ? t("lessons.searchHint") : undefined}
              emptyTitle={t("lessons.notFound")}
              isEmpty={lessons.length === 0}
              isError={isError}
              isLoading={isLoading}
              onRetry={() => refetch()}
            >
              {null}
            </QueryState>
          </Panel>
        ) : (
          <div
            className={cn(
              "grid grid-cols-1 gap-4 transition-opacity md:grid-cols-2 2xl:grid-cols-3",
              isFetching && "opacity-60",
            )}
          >
            {lessons.map((lesson) => (
              <LessonCard
                key={lesson.id}
                lesson={lesson}
                onManage={() => setManageLesson(lesson)}
                onNote={() => setNoteLesson(lesson)}
              />
            ))}
          </div>
        )}

        <Pager
          hasNext={Boolean(data?.next)}
          hasPrev={Boolean(data?.previous)}
          isFetching={isFetching}
          page={page}
          pageItems={data?.results?.length}
          total={data?.count}
          onPageChange={setPage}
        />
      </div>

      <AddCommentModal
        isOpen={noteLesson !== null}
        lesson={noteLesson}
        onClose={() => setNoteLesson(null)}
      />

      <CreateLessonModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
      />

      <ManageLessonModal
        isOpen={manageLesson !== null}
        lesson={manageLesson}
        onClose={() => setManageLesson(null)}
      />
    </>
  );
}
