import type { Lesson } from "@/shared/api/lessons/types";
import type { ChildHistoryItem } from "@/shared/api/students/types";
import type { UserTariff } from "@/shared/api/userTariffs/types";
import type { ReactNode } from "react";

import { cn } from "@heroui/theme";
import {
  BarChart3,
  Building2,
  Cake,
  CalendarCheck,
  CalendarDays,
  CalendarPlus,
  FileText,
  Phone,
  Receipt,
  Repeat,
  Trophy,
  UserRound,
  Video,
  Wallet,
} from "lucide-react";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation, useParams } from "react-router-dom";

import { ErrorPage } from "@/widgets/ErrorPage";
import {
  formatAttendance,
  normalizeGender,
  type Student,
} from "@/shared/api/students/types";
import { ChangeTariffModal } from "@/pages/Students/ui/ChangeTariffModal";
import EnrollStudentModal from "@/pages/Students/ui/EnrollStudentModal";
import { getRouteStudents } from "@/shared/const/router";
import {
  formatDate,
  formatTimeRange,
  formatWeekdayDate,
} from "@/shared/lib/date";
import { displayPhone } from "@/shared/lib/phone";
import { useUserAchievements } from "@/shared/services/achievements/useUserAchievements";
import { useLessons } from "@/shared/services/lessons/useLessons";
import ManageLessonModal from "@/pages/ScheduledLessons/ui/ManageLessonModal";
import {
  useStudent,
  useStudentHistory,
} from "@/shared/services/students/useStudents";
import { useUserTariffs } from "@/shared/services/userTariffs/useUserTariffs";
import {
  AccentIcon,
  Btn,
  DataTable,
  IconTile,
  MobileCard,
  MobileList,
  Panel,
  StatCard,
  StatusBadge,
  Td,
  Th,
  Row,
  TR,
  type Tone,
} from "@/shared/ui/kit";
import { PageHeader } from "@/shared/ui/PageHeader";
import { Pager } from "@/shared/ui/Pager";
import { QueryState } from "@/shared/ui/QueryState";
import { UserAvatar } from "@/shared/ui/UserAvatar";
import { useAccess } from "@/shared/services/user/useAccess";

/** Lesson status → tone (docs/DESIGN.md). */
const STATUS_TONE: Record<string, Tone> = {
  scheduled: "sky",
  completed: "brand",
  active: "brand",
  cancelled: "rose",
};

/** Icon + small label + value, used in the profile summary. */
function InfoItem({
  icon,
  label,
  children,
}: {
  icon: ReactNode;
  label: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <IconTile size="sm" tone="gray">
        {icon}
      </IconTile>
      <div className="min-w-0">
        <div className="text-xs text-gray-500">{label}</div>
        <div className="truncate text-sm font-medium text-ink">{children}</div>
      </div>
    </div>
  );
}

/** Values shared by the lesson table row (md+) and the phone card. */
function useLessonView(lesson: Lesson) {
  const { t } = useTranslation();
  const status = lesson.lesson_status ?? "";
  const isOnline = lesson.lesson_type === "online";

  return {
    date: formatWeekdayDate(lesson.start_time) || "—",
    time: formatTimeRange(lesson.start_time, lesson.end_time),
    title: lesson.name || `${t("lessons.lesson")} #${lesson.id}`,
    people: [lesson.specialist_name, lesson.branch_name]
      .filter(Boolean)
      .join(" · "),
    formatBadge: (
      <StatusBadge dot={false} tone={isOnline ? "violet" : "orange"}>
        {isOnline ? <Video size={12} /> : <Building2 size={12} />}
        {isOnline ? t("lessons.onlineShort") : t("lessons.offlineShort")}
      </StatusBadge>
    ),
    statusBadge: status ? (
      <StatusBadge tone={STATUS_TONE[status] ?? "gray"}>
        {t(`lessons.status.${status}`, { defaultValue: status })}
      </StatusBadge>
    ) : null,
    meetButton:
      isOnline && lesson.meet_link ? (
        <Btn
          as="a"
          href={lesson.meet_link}
          rel="noopener noreferrer"
          size="sm"
          startContent={<Video size={14} />}
          target="_blank"
          tone="soft"
        >
          Meet
        </Btn>
      ) : null,
  };
}

interface LessonItemProps {
  lesson: Lesson;
  /** Opens the lesson in the same manage modal as the schedule. */
  onOpen: () => void;
}

function LessonTableRow({ lesson, onOpen }: LessonItemProps) {
  const v = useLessonView(lesson);

  return (
    <Row onOpen={onOpen}>
      <Td className="whitespace-nowrap">
        <div className="font-medium capitalize text-ink">{v.date}</div>
        <div className="text-xs text-gray-500 tabular-nums">{v.time}</div>
      </Td>
      <Td className="max-w-[280px]">
        <div className="truncate text-ink">{v.title}</div>
        {v.people && (
          <div className="truncate text-xs text-gray-500">{v.people}</div>
        )}
        {lesson.description && (
          <div className="mt-1 flex gap-1.5 text-xs text-gray-600">
            <FileText className="mt-0.5 shrink-0 text-gray-400" size={12} />
            <span className="line-clamp-2 whitespace-normal">
              {lesson.description}
            </span>
          </div>
        )}
      </Td>
      <Td>{v.formatBadge}</Td>
      <Td>{v.statusBadge ?? <span className="text-gray-400">—</span>}</Td>
      <Td className="text-right">{v.meetButton}</Td>
    </Row>
  );
}

function LessonCard({ lesson, onOpen }: LessonItemProps) {
  const { t } = useTranslation();
  const v = useLessonView(lesson);

  return (
    <MobileCard
      actions={v.meetButton ?? undefined}
      badge={v.statusBadge ?? undefined}
      leading={
        <IconTile size="sm" tone="sky">
          <CalendarDays size={15} />
        </IconTile>
      }
      meta={[
        { label: t("students.format"), value: v.formatBadge },
        ...(lesson.specialist_name
          ? [
              {
                label: t("students.enrollModal.specialist"),
                value: lesson.specialist_name,
              },
            ]
          : []),
        ...(lesson.branch_name
          ? [
              {
                label: t("students.enrollModal.branch"),
                value: lesson.branch_name,
              },
            ]
          : []),
      ]}
      subtitle={
        <>
          <span className="capitalize">{v.date}</span>
          {v.time && <span className="tabular-nums"> · {v.time}</span>}
        </>
      }
      title={v.title}
      onPress={onOpen}
    />
  );
}

/** Purchase values shared by the table row (md+) and the phone card. */
const purchaseView = (h: ChildHistoryItem) => ({
  date: formatDate(h.date) || h.date,
  amount: Number(h.amount_som)
    ? `${Math.round(Number(h.amount_som)).toLocaleString("ru-RU")} сом`
    : h.amount_som,
});

export default function StudentProfilePage() {
  const { t } = useTranslation();
  const { id: idParam } = useParams();
  const location = useLocation();
  const id = Number(idParam);
  const initial = (location.state as { student?: Student } | null)?.student;
  const [lessonsPage, setLessonsPage] = useState(1);
  const [isEnrollOpen, setIsEnrollOpen] = useState(false);
  const [manageLesson, setManageLesson] = useState<Lesson | null>(null);
  const [tariffToChange, setTariffToChange] = useState<UserTariff | null>(null);

  const student = useStudent(id, initial?.id === id ? initial : null);
  const tariffs = useUserTariffs(id);
  const achievements = useUserAchievements({ user: id }, Number.isFinite(id));
  const lessons = useLessons({
    user: id,
    page: lessonsPage,
    ordering: "-time_slot__start_time",
  });
  const [historyPage, setHistoryPage] = useState(1);
  const { seesAll } = useAccess();
  const history = useStudentHistory(id, historyPage, { enabled: seesAll });

  const s = student.data;
  const balance = useMemo(
    () =>
      (tariffs.data ?? []).reduce(
        (sum, ut) => sum + (Number(ut.lessons_left) || 0),
        0,
      ),
    [tariffs.data],
  );

  const back = { to: getRouteStudents(), label: t("students.title") };

  if (student.isLoading && !s) {
    return (
      <QueryState isLoading isEmpty={false} isError={false}>
        {null}
      </QueryState>
    );
  }

  // Unknown or malformed id in the URL → a proper "not found" with a way back.
  const status = (student.error as { response?: { status?: number } } | null)
    ?.response?.status;

  if (!s && (!Number.isFinite(id) || id <= 0 || status === 404)) {
    return (
      <ErrorPage
        embedded
        homeHref={getRouteStudents()}
        homeLabel={t("errors.toStudents")}
        text={t("errors.studentNotFoundText")}
        title={t("errors.studentNotFoundTitle")}
        variant="notFound"
      />
    );
  }

  if (!s) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader back={back} title={t("students.profile")} />
        <Panel>
          <QueryState
            isError
            isEmpty={false}
            isLoading={false}
            onRetry={() => student.refetch()}
          >
            {null}
          </QueryState>
          <p className="-mt-8 pb-6 text-center text-xs text-gray-400">
            {t("students.profileOpenFromList")}
          </p>
        </Panel>
      </div>
    );
  }

  const phone = s.phone_number || s.username;
  const gender = normalizeGender(s.gender);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        actions={
          <Btn
            endContent={
              <AccentIcon>
                <CalendarPlus size={15} />
              </AccentIcon>
            }
            tone="dark"
            onPress={() => setIsEnrollOpen(true)}
          >
            {t("students.enroll")}
          </Btn>
        }
        back={back}
        subtitle={t("students.profile")}
        title={s.full_name || s.username}
      />

      {/* Profile summary */}
      <Panel>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="relative w-fit shrink-0">
            <UserAvatar name={s.full_name} size="xl" src={s.avatar} />
            {s.is_active === true && (
              <span className="absolute bottom-0.5 right-0.5 h-4 w-4 rounded-full border-2 border-white bg-brand-500" />
            )}
          </div>
          <div className="grid min-w-0 flex-1 grid-cols-1 gap-4 xs:grid-cols-2 lg:grid-cols-4">
            <InfoItem icon={<Phone size={15} />} label={t("students.phone")}>
              {phone ? (
                <a
                  className="transition-colors hover:text-brand-700"
                  href={`tel:${phone}`}
                >
                  {displayPhone(phone)}
                </a>
              ) : (
                "—"
              )}
            </InfoItem>
            <InfoItem icon={<Cake size={15} />} label={t("students.age")}>
              {s.age ? `${s.age} ${t("students.years")}` : "—"}
            </InfoItem>
            <InfoItem
              icon={<UserRound size={15} />}
              label={t("students.gender")}
            >
              {gender === "Male"
                ? t("students.male")
                : gender === "Female"
                  ? t("students.female")
                  : "—"}
            </InfoItem>
            <InfoItem
              icon={<CalendarCheck size={15} />}
              label={t("students.status")}
            >
              <span className="flex items-center gap-2">
                {s.is_active === false && (
                  <StatusBadge tone="gray">
                    {t("students.inactive")}
                  </StatusBadge>
                )}
                {s.is_active === true && (
                  <StatusBadge tone="brand">{t("students.active")}</StatusBadge>
                )}
                {(s.joined_at ?? s.date_joined) ? (
                  <span className="truncate text-gray-500">
                    {t("students.since")}{" "}
                    {formatDate(s.joined_at ?? s.date_joined)}
                  </span>
                ) : (
                  s.is_active == null && "—"
                )}
              </span>
            </InfoItem>
          </div>
        </div>
      </Panel>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard
          icon={<Wallet size={16} />}
          label={t("students.kpi.lessonsLeft")}
          tone="brand"
          value={tariffs.isLoading ? "…" : balance}
        />
        <StatCard
          icon={<CalendarDays size={16} />}
          label={t("students.kpi.lessonsTotal")}
          tone="sky"
          value={lessons.data?.count ?? "…"}
        />
        <StatCard
          icon={<Trophy size={16} />}
          label={t("students.kpi.achievements")}
          tone="amber"
          value={achievements.data?.length ?? "…"}
        />
        <StatCard
          icon={<BarChart3 size={16} />}
          label={t("students.kpi.attendance")}
          tone="violet"
          value={formatAttendance(s.attendance)}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="flex min-w-0 flex-col gap-6 xl:col-span-2">
          {/* Lessons history */}
          <div className="flex flex-col gap-3">
            <Panel
              flush
              icon={<CalendarDays size={16} />}
              iconTone="sky"
              subtitle={
                typeof lessons.data?.count === "number"
                  ? t("common.totalItems", { count: lessons.data.count })
                  : undefined
              }
              title={t("students.lessonsHistory")}
            >
              <QueryState
                emptyIcon={<CalendarDays size={22} />}
                emptyTitle={t("students.noLessons")}
                isEmpty={(lessons.data?.results?.length ?? 0) === 0}
                isError={lessons.isError}
                isLoading={lessons.isLoading}
                onRetry={() => lessons.refetch()}
              >
                <DataTable
                  className={cn(
                    "hidden transition-opacity md:block",
                    lessons.isFetching && "opacity-60",
                  )}
                  minWidth={640}
                >
                  <thead>
                    <tr>
                      <Th>{t("students.date")}</Th>
                      <Th>{t("lessons.lesson")}</Th>
                      <Th>{t("students.format")}</Th>
                      <Th>{t("students.status")}</Th>
                      <Th>
                        <span className="sr-only">Meet</span>
                      </Th>
                    </tr>
                  </thead>
                  <tbody>
                    {lessons.data?.results.map((l) => (
                      <LessonTableRow
                        key={l.id}
                        lesson={l}
                        onOpen={() => setManageLesson(l)}
                      />
                    ))}
                  </tbody>
                </DataTable>
                <MobileList
                  className={cn(
                    "transition-opacity md:hidden",
                    lessons.isFetching && "opacity-60",
                  )}
                >
                  {lessons.data?.results.map((l) => (
                    <LessonCard
                      key={l.id}
                      lesson={l}
                      onOpen={() => setManageLesson(l)}
                    />
                  ))}
                </MobileList>
              </QueryState>
            </Panel>
            <Pager
              hasNext={Boolean(lessons.data?.next)}
              hasPrev={Boolean(lessons.data?.previous)}
              isFetching={lessons.isFetching}
              page={lessonsPage}
              pageItems={lessons.data?.results?.length}
              total={lessons.data?.count}
              onPageChange={setLessonsPage}
            />
          </div>

          {/* Purchases: GET /accounts/children/{id}/history/ — money, admin only */}
          {seesAll && (
            <div className="flex flex-col gap-3">
              <Panel
                flush
                icon={<Receipt size={16} />}
                iconTone="brand"
                title={t("students.purchases")}
              >
                <QueryState
                  emptyIcon={<Receipt size={22} />}
                  emptyTitle={t("students.noPurchases")}
                  isEmpty={(history.data?.results?.length ?? 0) === 0}
                  isError={history.isError}
                  isLoading={history.isLoading}
                  onRetry={() => history.refetch()}
                >
                  <DataTable
                    className={cn(
                      "hidden transition-opacity md:block",
                      history.isFetching && "opacity-60",
                    )}
                    minWidth={360}
                  >
                    <thead>
                      <tr>
                        <Th>{t("students.purchaseDate")}</Th>
                        <Th>{t("students.purchaseLessons")}</Th>
                        <Th className="text-right">
                          {t("students.purchaseAmount")}
                        </Th>
                      </tr>
                    </thead>
                    <tbody>
                      {history.data?.results.map((h) => {
                        const v = purchaseView(h);

                        return (
                          <tr key={h.id} className={TR}>
                            <Td className="whitespace-nowrap">{v.date}</Td>
                            <Td className="tabular-nums">{h.lessons_count}</Td>
                            <Td className="whitespace-nowrap text-right font-semibold text-ink tabular-nums">
                              {v.amount}
                            </Td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </DataTable>
                  <MobileList
                    className={cn(
                      "transition-opacity md:hidden",
                      history.isFetching && "opacity-60",
                    )}
                  >
                    {history.data?.results.map((h) => {
                      const v = purchaseView(h);

                      return (
                        <MobileCard
                          key={h.id}
                          leading={
                            <IconTile size="sm" tone="brand">
                              <Receipt size={15} />
                            </IconTile>
                          }
                          meta={[
                            {
                              label: t("students.purchaseDate"),
                              value: v.date,
                            },
                            {
                              label: t("students.purchaseLessons"),
                              value: h.lessons_count,
                            },
                          ]}
                          title={
                            <span className="font-semibold tabular-nums">
                              {v.amount}
                            </span>
                          }
                        />
                      );
                    })}
                  </MobileList>
                </QueryState>
              </Panel>
              <Pager
                hasNext={Boolean(history.data?.next)}
                hasPrev={Boolean(history.data?.previous)}
                isFetching={history.isFetching}
                page={historyPage}
                pageItems={history.data?.results?.length}
                total={history.data?.count}
                onPageChange={setHistoryPage}
              />
            </div>
          )}
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          {/* Tariffs */}
          <Panel
            icon={<Wallet size={16} />}
            iconTone="brand"
            title={t("students.tariffs")}
          >
            <QueryState
              emptyIcon={<Wallet size={22} />}
              emptyTitle={t("students.noTariffs")}
              isEmpty={(tariffs.data?.length ?? 0) === 0}
              isError={tariffs.isError}
              isLoading={tariffs.isLoading}
              onRetry={() => tariffs.refetch()}
            >
              <div className="flex flex-col gap-3">
                {tariffs.data?.map((ut) => {
                  const pct = ut.lessons_total
                    ? Math.min(100, (ut.lessons_used / ut.lessons_total) * 100)
                    : 0;
                  const left = Number(ut.lessons_left) || 0;

                  return (
                    <div
                      key={ut.id}
                      className="rounded-xl border border-black/[0.06] bg-canvas/60 p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-medium text-ink">
                          {ut.tariff_name ||
                            `${t("students.tariff")} #${ut.tariff}`}
                        </span>
                        <StatusBadge
                          dot={false}
                          tone={ut.lessons_left > 0 ? "brand" : "gray"}
                        >
                          {t("students.left", { count: left })}
                        </StatusBadge>
                      </div>
                      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-gray-200/70">
                        <div
                          className="h-full rounded-full bg-brand-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <div className="mt-2 flex justify-between text-[11px] text-gray-500 tabular-nums">
                        <span>
                          {ut.lessons_used}/{ut.lessons_total}
                        </span>
                        {ut.purchased_at && (
                          <span>{formatDate(ut.purchased_at)}</span>
                        )}
                      </div>
                      {seesAll && (
                        <Btn
                          className="mt-3"
                          size="sm"
                          startContent={<Repeat size={14} />}
                          tone="outline"
                          onPress={() => setTariffToChange(ut)}
                        >
                          {t("students.changeTariff.button")}
                        </Btn>
                      )}
                    </div>
                  );
                })}
              </div>
            </QueryState>
          </Panel>

          {/* Achievements */}
          <Panel
            icon={<Trophy size={16} />}
            iconTone="amber"
            title={t("students.achievements")}
          >
            <QueryState
              emptyIcon={<Trophy size={22} />}
              emptyTitle={t("students.noAchievements")}
              isEmpty={(achievements.data?.length ?? 0) === 0}
              isError={achievements.isError}
              isLoading={achievements.isLoading}
              onRetry={() => achievements.refetch()}
            >
              <ul className="flex flex-col gap-3">
                {achievements.data?.map((ua) => (
                  <li key={ua.id} className="flex items-center gap-3">
                    {ua.achievement_detail?.icon ? (
                      <img
                        alt=""
                        className="h-10 w-10 shrink-0 rounded-xl bg-amber-50 object-contain p-1"
                        loading="lazy"
                        src={ua.achievement_detail.icon}
                      />
                    ) : (
                      <IconTile tone="amber">
                        <Trophy size={16} />
                      </IconTile>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium text-ink">
                        {ua.achievement_detail?.name ?? `#${ua.achievement}`}
                      </div>
                      <div className="truncate text-[11px] text-gray-500">
                        {[
                          ua.awarded_at && formatDate(ua.awarded_at),
                          ua.specialist_name,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </div>
                    </div>
                    {ua.achievement_detail?.points ? (
                      <StatusBadge dot={false} tone="amber">
                        +{ua.achievement_detail.points}
                      </StatusBadge>
                    ) : null}
                  </li>
                ))}
              </ul>
            </QueryState>
          </Panel>
        </div>
      </div>

      <ChangeTariffModal
        isOpen={Boolean(tariffToChange)}
        userId={id}
        userTariff={tariffToChange}
        onClose={() => setTariffToChange(null)}
      />
      <EnrollStudentModal
        isOpen={isEnrollOpen}
        student={s}
        onClose={() => setIsEnrollOpen(false)}
      />
      <ManageLessonModal
        isOpen={manageLesson !== null}
        lesson={manageLesson}
        onClose={() => setManageLesson(null)}
      />
    </div>
  );
}
