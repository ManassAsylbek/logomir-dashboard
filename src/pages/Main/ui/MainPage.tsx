import { cn } from "@heroui/theme";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  CalendarClock,
  CalendarDays,
  Clock,
  DollarSign,
  PieChart,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useSearchParams } from "react-router-dom";

import { DonutChart } from "./DonutChart";
import { RevenueModal } from "./RevenueModal";

import { formatRu, monthLabel, weekdayLabel } from "@/pages/Main/lib/format";
import { getRouteScheduledLessons } from "@/shared/const/router";
import { formatTime, formatWeekdayDate } from "@/shared/lib/date";
import { useDashboardAnalytics } from "@/shared/services/analytics/useDashboardAnalytics";
import { usePaymentsAnalytics } from "@/shared/services/analytics/usePaymentsAnalytics";
import { DateRangeFilter } from "@/shared/ui/DateRangeFilter";
import { Btn, DeltaBadge, Panel, StatCard, StatusBadge } from "@/shared/ui/kit";
import { PageHeader } from "@/shared/ui/PageHeader";
import { QueryState } from "@/shared/ui/QueryState";
import { UserAvatar } from "@/shared/ui/UserAvatar";

/** KPI footer: delta pill + "vs previous period". */
function KpiDelta({ delta, percent }: { delta: number; percent?: boolean }) {
  const { t } = useTranslation();

  return (
    <span className="flex flex-wrap items-center gap-1.5">
      <DeltaBadge suffix={percent ? "%" : ""} value={delta} />
      <span>{t("dashboard.vsPrevious")}</span>
    </span>
  );
}

export default function MainPage() {
  const { t } = useTranslation();
  const [revenueOpen, setRevenueOpen] = useState(false);
  const [searchParams] = useSearchParams();

  const params = {
    date_from: searchParams.get("start_date") ?? undefined,
    date_to: searchParams.get("end_date") ?? undefined,
  };

  const {
    data: dashboard,
    isLoading: dashboardLoading,
    isError: dashboardError,
    refetch: refetchDashboard,
  } = useDashboardAnalytics(params);
  const {
    data: payments,
    isLoading: paymentsLoading,
    isError: paymentsError,
    refetch: refetchPayments,
  } = usePaymentsAnalytics(params);

  const kpi = dashboard?.kpi;
  const lessonTypes = dashboard?.lesson_types ?? [];
  const upcoming = dashboard?.upcoming_lessons ?? [];
  const weekly = dashboard?.weekly_activity ?? [];
  const maxWeekly = Math.max(...weekly.map((d) => d.lessons_count), 1);
  const weeklyTotal = weekly.reduce((sum, d) => sum + d.lessons_count, 0);

  const monthly = payments?.monthly ?? [];
  const maxMonthlySom = Math.max(...monthly.map((d) => d.som), 1);

  const isInitialLoading = dashboardLoading || paymentsLoading;

  return (
    <div className="flex flex-col gap-6">
      <RevenueModal
        open={revenueOpen}
        payments={payments}
        onClose={() => setRevenueOpen(false)}
      />
      <PageHeader
        actions={<DateRangeFilter />}
        subtitle={t("dashboard.subtitle")}
        title={t("dashboard.title")}
      />

      {isInitialLoading ? (
        <QueryState isLoading isEmpty={false} isError={false}>
          {null}
        </QueryState>
      ) : dashboardError && paymentsError ? (
        <Panel>
          <QueryState
            isError
            isEmpty={false}
            isLoading={false}
            onRetry={() => {
              refetchDashboard();
              refetchPayments();
            }}
          >
            {null}
          </QueryState>
        </Panel>
      ) : (
        <>
          {/* KPI */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
            <StatCard
              footer={<KpiDelta percent delta={kpi?.success_rate.delta ?? 0} />}
              icon={<TrendingUp size={16} />}
              label={t("dashboard.successRate")}
              tone="brand"
              value={`${kpi?.success_rate.value ?? 0}%`}
            />
            <StatCard
              footer={<KpiDelta delta={kpi?.upcoming_lessons.delta ?? 0} />}
              icon={<CalendarDays size={16} />}
              label={t("dashboard.upcomingLessons")}
              tone="sky"
              value={kpi?.upcoming_lessons.value ?? 0}
            />
            <StatCard
              footer={<KpiDelta delta={kpi?.active_students.delta ?? 0} />}
              icon={<Users size={16} />}
              label={t("dashboard.activeStudents")}
              tone="violet"
              value={kpi?.active_students.value ?? 0}
            />
            <StatCard
              footer={<KpiDelta percent delta={kpi?.revenue_usd.delta ?? 0} />}
              icon={<DollarSign size={16} />}
              label={t("dashboard.revenue")}
              tone="amber"
              value={`$${((kpi?.revenue_usd.value ?? 0) / 1000).toFixed(1)}k`}
            />
          </div>

          {/* Revenue hero + lesson types */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <section className="relative overflow-hidden rounded-2xl bg-ink p-5 text-white shadow-card sm:p-6 lg:col-span-2">
              <div
                aria-hidden
                className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-brand-500/20 blur-3xl"
              />
              <div className="relative flex h-full flex-col gap-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-brand-300">
                      <Wallet size={18} />
                    </span>
                    <div className="min-w-0">
                      <h2 className="truncate text-[15px] font-semibold">
                        {t("dashboard.revenueCard")}
                      </h2>
                      <p className="truncate text-xs text-white/50">
                        {t("dashboard.revenueSubtitle")}
                      </p>
                    </div>
                  </div>
                  <Btn
                    className="shrink-0 border border-white/15 bg-white/10 text-white data-[hover=true]:bg-white/20"
                    endContent={<ArrowUpRight size={14} />}
                    size="sm"
                    tone="ghost"
                    onPress={() => setRevenueOpen(true)}
                  >
                    {t("dashboard.details")}
                  </Btn>
                </div>

                <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
                  <div className="min-w-0">
                    <div className="text-4xl font-bold leading-none tracking-tight tabular-nums sm:text-5xl">
                      ${formatRu(payments?.totals.total_usd ?? 0)}
                    </div>
                    <div className="mt-2 text-sm text-white/50 tabular-nums">
                      {formatRu(payments?.totals.total_som ?? 0)} сом
                    </div>
                  </div>
                  <dl className="flex gap-6">
                    <div>
                      <dt className="text-xs text-white/50">
                        {t("dashboard.revenueModal.transactions")}
                      </dt>
                      <dd className="mt-0.5 text-lg font-semibold tabular-nums">
                        {formatRu(payments?.totals.transactions_count ?? 0)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-white/50">
                        {t("dashboard.revenueModal.avgPayment")}
                      </dt>
                      <dd className="mt-0.5 text-lg font-semibold tabular-nums">
                        {formatRu(payments?.totals.avg_payment_som ?? 0)} с
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-auto">
                  <div className="flex h-20 items-end gap-1 sm:gap-1.5">
                    {monthly.map((d, i) => (
                      <div
                        key={d.month}
                        className={cn(
                          "flex-1 rounded-t-md transition-colors",
                          i === monthly.length - 1
                            ? "bg-brand-400"
                            : "bg-white/15 hover:bg-white/25",
                        )}
                        style={{
                          height: `${Math.max((d.som / maxMonthlySom) * 100, 4)}%`,
                        }}
                        title={`${monthLabel(d.month)}: ${formatRu(d.som)} сом`}
                      />
                    ))}
                  </div>
                  {monthly.length > 0 && (
                    <div className="mt-2 flex gap-1 sm:gap-1.5">
                      {monthly.map((d) => (
                        <span
                          key={d.month}
                          className="flex-1 truncate text-center text-[10px] text-white/40"
                        >
                          {monthLabel(d.month)}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </section>

            <Panel
              icon={<PieChart size={16} />}
              iconTone="violet"
              title={t("dashboard.lessonTypes")}
            >
              <DonutChart
                segments={lessonTypes}
                successRate={kpi?.success_rate.value ?? 0}
              />
            </Panel>
          </div>

          {/* Upcoming lessons + weekly activity */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
            <Panel
              flush
              actions={
                <Btn
                  as={Link}
                  endContent={<ArrowRight size={14} />}
                  size="sm"
                  tone="ghost"
                  // Btn is typed as a button; `as={Link}` forwards `to`.
                  {...{ to: getRouteScheduledLessons() }}
                >
                  {t("dashboard.all")}
                </Btn>
              }
              className="lg:col-span-3"
              icon={<CalendarClock size={16} />}
              iconTone="sky"
              title={t("dashboard.upcomingList")}
            >
              <QueryState
                emptyIcon={<CalendarDays size={22} />}
                emptyTitle={t("dashboard.notFound")}
                isEmpty={upcoming.length === 0}
                isError={false}
                isLoading={false}
              >
                <ul>
                  {upcoming.map((lesson) => (
                    <li
                      key={lesson.id}
                      className="flex items-center gap-3 border-t border-black/[0.05] px-5 py-3.5 transition-colors first:border-t-0 hover:bg-gray-50/60"
                    >
                      <UserAvatar name={lesson.student_name} size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-medium text-ink">
                          {lesson.student_name ?? "—"}
                        </div>
                        <div className="mt-0.5 flex items-center gap-1.5 text-xs text-gray-500">
                          <Clock className="shrink-0" size={12} />
                          <span className="truncate capitalize">
                            {formatWeekdayDate(lesson.start_time) || "—"}
                          </span>
                          {lesson.start_time && (
                            <span className="shrink-0 tabular-nums">
                              · {formatTime(lesson.start_time)}
                            </span>
                          )}
                        </div>
                      </div>
                      {lesson.lesson_type && (
                        <StatusBadge
                          tone={
                            lesson.lesson_type === "online"
                              ? "violet"
                              : "orange"
                          }
                        >
                          {t(`dashboard.${lesson.lesson_type}`)}
                        </StatusBadge>
                      )}
                    </li>
                  ))}
                </ul>
              </QueryState>
            </Panel>

            <Panel
              className="lg:col-span-2"
              icon={<Activity size={16} />}
              iconTone="brand"
              subtitle={t("dashboard.weeklyTotal", { count: weeklyTotal })}
              title={t("dashboard.weeklyActivity")}
            >
              <div className="flex h-44 items-end gap-2 sm:gap-3">
                {weekly.map((d) => {
                  const isPeak = d.lessons_count === maxWeekly && maxWeekly > 0;

                  return (
                    <div
                      key={d.day}
                      className="flex h-full flex-1 flex-col items-center justify-end gap-1.5"
                    >
                      <span
                        className={cn(
                          "text-[11px] font-semibold tabular-nums",
                          isPeak ? "text-brand-700" : "text-gray-400",
                        )}
                      >
                        {d.lessons_count}
                      </span>
                      <div
                        className={cn(
                          "w-full max-w-10 rounded-lg transition-colors",
                          isPeak
                            ? "bg-brand-500"
                            : "bg-brand-100 hover:bg-brand-200",
                        )}
                        style={{
                          height: `${Math.max((d.lessons_count / maxWeekly) * 82, 4)}%`,
                        }}
                      />
                    </div>
                  );
                })}
              </div>
              <div className="mt-2 flex gap-2 sm:gap-3">
                {weekly.map((d) => (
                  <span
                    key={d.day}
                    className="flex-1 text-center text-xs text-gray-400"
                  >
                    {weekdayLabel(d.day)}
                  </span>
                ))}
              </div>
            </Panel>
          </div>
        </>
      )}
    </div>
  );
}
