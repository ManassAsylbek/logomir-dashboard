import { cn } from "@heroui/theme";
import {
  Award,
  CalendarDays,
  Pencil,
  Plus,
  Star,
  Trash2,
  Trophy,
  UserRound,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import CreateAchievementModal from "./CreateAchievementModal";
import GrantAchievementModal from "./GrantAchievementModal";

import { Select, SelectItem } from "@/shared/ui/Select";
import {
  Achievement,
  AchievementCategory,
  UserAchievement,
} from "@/shared/api/achievements/types";
import { formatDate } from "@/shared/lib/date";
import { useAchievements } from "@/shared/services/achievements/useAchievements";
import { useDeleteAchievement } from "@/shared/services/achievements/useDeleteAchievement";
import { useDeleteUserAchievement } from "@/shared/services/achievements/useDeleteUserAchievement";
import { useUserAchievements } from "@/shared/services/achievements/useUserAchievements";
import { useStudents } from "@/shared/services/students/useStudents";
import { ConfirmModal } from "@/shared/ui/ConfirmModal";
import {
  Btn,
  IconTile,
  SearchInput,
  Segmented,
  StatusBadge,
  SURFACE,
  Toolbar,
  type Tone,
} from "@/shared/ui/kit";
import { useAccess } from "@/shared/services/user/useAccess";
import { PageHeader } from "@/shared/ui/PageHeader";
import { QueryState } from "@/shared/ui/QueryState";

type Tab = "catalog" | "students";

const CATEGORIES: (AchievementCategory | "all")[] = [
  "all",
  "study",
  "behavior",
  "activity",
  "progress",
  "other",
];

const CATEGORY_TONE: Record<AchievementCategory, Tone> = {
  study: "sky",
  behavior: "violet",
  activity: "orange",
  progress: "brand",
  other: "gray",
};

/** Achievement picture on a soft tile, or a trophy when there is none. */
const AchievementIcon = ({
  src,
  alt,
  size = "lg",
}: {
  src?: string | null;
  alt: string;
  size?: "md" | "lg";
}) =>
  src ? (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gray-50",
        size === "lg" ? "h-14 w-14" : "h-11 w-11 rounded-xl",
      )}
    >
      <img alt={alt} className="h-full w-full object-contain p-1" src={src} />
    </span>
  ) : (
    <IconTile
      className={size === "lg" ? "h-14 w-14" : "h-11 w-11 rounded-xl"}
      size="lg"
      tone="amber"
    >
      <Trophy size={size === "lg" ? 24 : 20} />
    </IconTile>
  );

const PointsBadge = ({ points }: { points: number }) => {
  const { t } = useTranslation();

  return (
    <StatusBadge className="tabular-nums" dot={false} tone="amber">
      <Star className="fill-current" size={12} />
      {points} {t("achievements.pointsShort")}
    </StatusBadge>
  );
};

function AchievementCard({
  achievement,
  onEdit,
  onDelete,
  onGrant,
  canChange = true,
}: {
  achievement: Achievement;
  onEdit: (a: Achievement) => void;
  onDelete: (a: Achievement) => void;
  onGrant: (a: Achievement) => void;
  /** Edit and delete: admin, or the speech therapist who created it. */
  canChange?: boolean;
}) {
  const { t } = useTranslation();

  return (
    <article
      className={cn(
        SURFACE,
        "flex flex-col gap-3 p-5 transition-shadow hover:shadow-card-hover",
      )}
    >
      <div className="flex items-start gap-3">
        <AchievementIcon alt={achievement.name} src={achievement.icon} />
        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 font-semibold leading-snug text-ink">
            {achievement.name}
          </h3>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <StatusBadge tone={CATEGORY_TONE[achievement.category] ?? "gray"}>
              {achievement.category_display ??
                t(`achievements.categories.${achievement.category}`)}
            </StatusBadge>
            <PointsBadge points={achievement.points} />
          </div>
        </div>
      </div>
      {achievement.description && (
        <p className="line-clamp-3 text-sm leading-snug text-gray-500">
          {achievement.description}
        </p>
      )}
      <div className="mt-auto flex items-center justify-between gap-2 border-t border-black/[0.05] pt-3">
        <Btn
          size="sm"
          startContent={<Award size={14} />}
          tone="soft"
          onPress={() => onGrant(achievement)}
        >
          {t("achievements.card.grant")}
        </Btn>
        {canChange && (
          <div className="flex gap-1">
            <Btn
              isIconOnly
              aria-label={t("achievements.card.edit")}
              size="sm"
              tone="ghost"
              onPress={() => onEdit(achievement)}
            >
              <Pencil size={16} />
            </Btn>
            <Btn
              isIconOnly
              aria-label={t("achievements.card.delete")}
              className="text-rose-600"
              size="sm"
              tone="ghost"
              onPress={() => onDelete(achievement)}
            >
              <Trash2 size={16} />
            </Btn>
          </div>
        )}
      </div>
    </article>
  );
}

function GrantedCard({
  ua,
  onRevoke,
  canRevoke = true,
}: {
  ua: UserAchievement;
  onRevoke: (ua: UserAchievement) => void;
  /** Admin, or the speech therapist who gave it. */
  canRevoke?: boolean;
}) {
  const { t } = useTranslation();
  const a = ua.achievement_detail;

  return (
    <article className={cn(SURFACE, "flex items-start gap-3 p-4")}>
      <AchievementIcon alt={a?.name ?? ""} size="md" src={a?.icon} />
      <div className="min-w-0 flex-1">
        <div className="text-sm font-semibold leading-snug text-ink">
          {a?.name ?? `#${ua.achievement}`}
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-1.5">
          {a?.points != null && <PointsBadge points={a.points} />}
          {ua.awarded_at && (
            <span className="inline-flex items-center gap-1 text-xs text-gray-400 tabular-nums">
              <CalendarDays size={12} />
              {formatDate(ua.awarded_at)}
            </span>
          )}
        </div>
        {ua.comment && (
          <p className="mt-1.5 line-clamp-2 text-xs italic text-gray-500">
            «{ua.comment}»
          </p>
        )}
      </div>
      {canRevoke && (
        <Btn
          isIconOnly
          aria-label={t("achievements.card.revoke")}
          className="-mr-1 -mt-1"
          size="sm"
          tone="ghost"
          onPress={() => onRevoke(ua)}
        >
          <X size={16} />
        </Btn>
      )}
    </article>
  );
}

const GRID = "grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3";

export default function AchievementsPage() {
  const { t } = useTranslation();
  const { seesAll, specialistId } = useAccess();
  const [tab, setTab] = useState<Tab>("catalog");

  // Catalog tab state
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<AchievementCategory | "all">("all");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Achievement | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Achievement | null>(null);

  // Grant modal state
  const [grantOpen, setGrantOpen] = useState(false);
  const [grantStudentId, setGrantStudentId] = useState<number | null>(null);
  const [grantInitial, setGrantInitial] = useState<Achievement | null>(null);

  // Students tab state
  const [selectedStudent, setSelectedStudent] = useState<number | null>(null);
  const [revokeTarget, setRevokeTarget] = useState<UserAchievement | null>(
    null,
  );

  const catalogParams = useMemo(
    () => ({
      ...(search.trim() ? { search: search.trim() } : {}),
      ...(category !== "all" ? { category } : {}),
    }),
    [search, category],
  );

  const {
    data: achievements = [],
    isLoading: catalogLoading,
    isError: catalogError,
    refetch: refetchCatalog,
  } = useAchievements(catalogParams);
  const removeAchievement = useDeleteAchievement();

  const { data: students } = useStudents();
  const {
    data: studentAwards = [],
    isLoading: awardsLoading,
    isError: awardsError,
    refetch: refetchAwards,
  } = useUserAchievements(
    { user: selectedStudent ?? undefined },
    Boolean(selectedStudent) && tab === "students",
  );
  const revokeAward = useDeleteUserAchievement();

  const openGrant = (
    achievement: Achievement | null,
    studentId?: number | null,
  ) => {
    setGrantInitial(achievement);
    setGrantStudentId(studentId ?? null);
    setGrantOpen(true);
  };

  const tabs: { key: Tab; label: string }[] = [
    { key: "catalog", label: t("achievements.tabs.catalog") },
    { key: "students", label: t("achievements.tabs.students") },
  ];

  const categoryLabel = (c: AchievementCategory | "all") =>
    c === "all"
      ? t("achievements.categoryAll")
      : t(`achievements.categories.${c}`);

  const isCatalogEmpty = achievements.length === 0;
  const isAwardsEmpty = !selectedStudent || studentAwards.length === 0;
  const showCatalogState = catalogLoading || catalogError || isCatalogEmpty;
  const showAwardsState =
    !selectedStudent || awardsLoading || awardsError || isAwardsEmpty;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        actions={
          tab === "catalog" ? (
            <Btn
              startContent={<Plus size={18} />}
              tone="dark"
              onPress={() => setIsCreateOpen(true)}
            >
              {t("achievements.createBtn")}
            </Btn>
          ) : (
            <Btn
              isDisabled={!selectedStudent}
              startContent={<Award size={18} />}
              tone="dark"
              onPress={() => openGrant(null, selectedStudent)}
            >
              {t("achievements.grantBtn")}
            </Btn>
          )
        }
        subtitle={t("achievements.subtitle")}
        title={t("achievements.title")}
      />

      <Segmented
        className="self-start"
        options={tabs}
        value={tab}
        onChange={setTab}
      />

      {/* CATALOG */}
      {tab === "catalog" && (
        <>
          <Toolbar>
            <SearchInput
              placeholder={t("achievements.search")}
              value={search}
              onValueChange={setSearch}
            />
            <Segmented
              options={CATEGORIES.map((c) => ({
                key: c,
                label: categoryLabel(c),
              }))}
              value={category}
              onChange={setCategory}
            />
          </Toolbar>

          <div className={cn(showCatalogState && SURFACE)}>
            <QueryState
              emptyIcon={<Trophy size={22} />}
              emptyTitle={t("achievements.notFound")}
              isEmpty={isCatalogEmpty}
              isError={catalogError}
              isLoading={catalogLoading}
              onRetry={() => refetchCatalog()}
            >
              <div className={GRID}>
                {achievements.map((a) => (
                  <AchievementCard
                    key={a.id}
                    achievement={a}
                    canChange={
                      seesAll ||
                      (specialistId != null && a.created_by === specialistId)
                    }
                    onDelete={setDeleteTarget}
                    onEdit={setEditTarget}
                    onGrant={(ach) => openGrant(ach, null)}
                  />
                ))}
              </div>
            </QueryState>
          </div>
        </>
      )}

      {/* STUDENTS */}
      {tab === "students" && (
        <>
          <Toolbar>
            <Select
              aria-label={t("achievements.grant.studentLabel")}
              className="w-full sm:max-w-xs"
              classNames={{
                trigger:
                  "bg-white border border-black/[0.08] shadow-card data-[hover=true]:border-black/20 data-[open=true]:border-brand-500 data-[focus=true]:border-brand-500",
              }}
              placeholder={t("achievements.selectStudent")}
              radius="full"
              selectedKeys={selectedStudent ? [String(selectedStudent)] : []}
              startContent={
                <UserRound className="shrink-0 text-gray-400" size={16} />
              }
              variant="bordered"
              onSelectionChange={(keys) => {
                const key = keys === "all" ? undefined : Array.from(keys)[0];

                setSelectedStudent(key ? Number(key) : null);
              }}
            >
              {(students?.results ?? []).map((s) => (
                <SelectItem key={String(s.id)}>
                  {s.full_name || s.username}
                </SelectItem>
              ))}
            </Select>
          </Toolbar>

          <div className={cn(showAwardsState && SURFACE)}>
            {!selectedStudent ? (
              <QueryState
                isEmpty
                emptyIcon={<UserRound size={22} />}
                emptyTitle={t("achievements.selectStudentHint")}
                isError={false}
                isLoading={false}
              >
                {null}
              </QueryState>
            ) : (
              <QueryState
                emptyIcon={<Award size={22} />}
                emptyTitle={t("achievements.studentNoAwards")}
                isEmpty={isAwardsEmpty}
                isError={awardsError}
                isLoading={awardsLoading}
                onRetry={() => refetchAwards()}
              >
                <div className={GRID}>
                  {studentAwards.map((ua) => (
                    <GrantedCard
                      key={ua.id}
                      canRevoke={
                        seesAll ||
                        (specialistId != null && ua.specialist === specialistId)
                      }
                      ua={ua}
                      onRevoke={setRevokeTarget}
                    />
                  ))}
                </div>
              </QueryState>
            )}
          </div>
        </>
      )}

      {/* Create */}
      <CreateAchievementModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
      />

      {/* Edit */}
      <CreateAchievementModal
        achievement={editTarget}
        isOpen={editTarget !== null}
        onClose={() => setEditTarget(null)}
      />

      {/* Delete confirm */}
      <ConfirmModal
        confirmText={t("achievements.deleteConfirm.confirm")}
        isLoading={removeAchievement.isPending}
        isOpen={deleteTarget !== null}
        message={t("achievements.deleteConfirm.message", {
          name: deleteTarget?.name ?? "",
        })}
        title={t("achievements.deleteConfirm.title")}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            removeAchievement.mutate(deleteTarget.id, {
              onSuccess: () => setDeleteTarget(null),
            });
          }
        }}
      />

      {/* Revoke confirm */}
      <ConfirmModal
        confirmText={t("achievements.revokeConfirm.confirm")}
        isLoading={revokeAward.isPending}
        isOpen={revokeTarget !== null}
        message={t("achievements.revokeConfirm.message", {
          name: revokeTarget?.achievement_detail?.name ?? "",
        })}
        title={t("achievements.revokeConfirm.title")}
        onClose={() => setRevokeTarget(null)}
        onConfirm={() => {
          if (revokeTarget) {
            revokeAward.mutate(revokeTarget.id, {
              onSuccess: () => setRevokeTarget(null),
            });
          }
        }}
      />

      {/* Grant */}
      <GrantAchievementModal
        initialAchievement={grantInitial}
        initialStudentId={grantStudentId}
        isOpen={grantOpen}
        onClose={() => setGrantOpen(false)}
      />
    </div>
  );
}
