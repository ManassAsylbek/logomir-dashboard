import { Input, Textarea } from "@heroui/input";
import { Spinner } from "@heroui/spinner";
import { cn } from "@heroui/theme";
import { Award, Check, Trophy } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { Select, SelectItem } from "@/shared/ui/Select";
import { Achievement } from "@/shared/api/achievements/types";
import { useAchievements } from "@/shared/services/achievements/useAchievements";
import { useCreateUserAchievement } from "@/shared/services/achievements/useCreateUserAchievement";
import { useUserAchievements } from "@/shared/services/achievements/useUserAchievements";
import { useStudents } from "@/shared/services/students/useStudents";
import { AppModal, Btn, IconTile } from "@/shared/ui/kit";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  /** Pre-pick a student (when opened from a row action) */
  initialStudentId?: number | null;
  /** Pre-pick an achievement (when opened from a catalog row "Grant") */
  initialAchievement?: Achievement | null;
}

export default function GrantAchievementModal({
  isOpen,
  onClose,
  initialStudentId,
  initialAchievement,
}: Props) {
  const { t } = useTranslation();
  const [studentId, setStudentId] = useState<number | null>(null);
  const [achievementId, setAchievementId] = useState<number | null>(null);
  const [lessonId, setLessonId] = useState<string>("");
  const [comment, setComment] = useState("");

  const { data: studentsData } = useStudents();
  const { data: achievements = [], isLoading: achievementsLoading } =
    useAchievements();
  const { data: userAchievements = [] } = useUserAchievements(
    { user: studentId ?? undefined },
    Boolean(studentId) && isOpen,
  );

  const grant = useCreateUserAchievement();

  useEffect(() => {
    if (!isOpen) return;
    setStudentId(initialStudentId ?? null);
    setAchievementId(initialAchievement?.id ?? null);
    setLessonId("");
    setComment("");
  }, [isOpen, initialStudentId, initialAchievement]);

  const grantedIds = useMemo(
    () => new Set(userAchievements.map((ua) => ua.achievement)),
    [userAchievements],
  );

  const availableAchievements = useMemo(
    () => achievements.filter((a) => !grantedIds.has(a.id)),
    [achievements, grantedIds],
  );

  const handleSubmit = () => {
    if (!studentId || !achievementId) return;
    grant.mutate(
      {
        user: studentId,
        achievement: achievementId,
        ...(lessonId ? { lesson: Number(lessonId) } : {}),
        ...(comment.trim() ? { comment: comment.trim() } : {}),
      },
      { onSuccess: () => onClose() },
    );
  };

  return (
    <AppModal
      footer={
        <>
          <Btn tone="ghost" onPress={onClose}>
            {t("achievements.grant.cancel")}
          </Btn>
          <Btn
            isDisabled={!studentId || !achievementId}
            isLoading={grant.isPending}
            startContent={grant.isPending ? undefined : <Award size={16} />}
            tone="dark"
            onPress={handleSubmit}
          >
            {t("achievements.grant.submit")}
          </Btn>
        </>
      }
      icon={<Award size={20} />}
      iconTone="amber"
      isOpen={isOpen}
      size="2xl"
      subtitle={t("achievements.grant.subtitle")}
      title={t("achievements.grant.title")}
      onClose={onClose}
    >
      <div className="flex flex-col gap-5">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <Select
            label={t("achievements.grant.studentLabel")}
            labelPlacement="outside"
            placeholder={t("achievements.selectStudent")}
            selectedKeys={studentId ? [String(studentId)] : []}
            variant="bordered"
            onSelectionChange={(keys) => {
              const key = keys === "all" ? undefined : Array.from(keys)[0];

              setStudentId(key ? Number(key) : null);
              setAchievementId(null);
            }}
          >
            {(studentsData?.results ?? []).map((s) => (
              <SelectItem key={String(s.id)}>
                {s.full_name || s.username}
              </SelectItem>
            ))}
          </Select>

          <Input
            label={t("achievements.grant.lessonLabel")}
            labelPlacement="outside"
            placeholder={t("achievements.grant.lessonPlaceholder")}
            type="number"
            value={lessonId}
            variant="bordered"
            onValueChange={setLessonId}
          />
        </div>

        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium text-ink">
            {t("achievements.grant.achievementLabel")}{" "}
            {studentId && grantedIds.size > 0 && (
              <span className="text-xs font-normal text-gray-500">
                {t("achievements.grant.hiddenGranted", {
                  count: grantedIds.size,
                })}
              </span>
            )}
          </p>
          {achievementsLoading ? (
            <div className="flex justify-center py-6">
              <Spinner color="primary" size="sm" />
            </div>
          ) : availableAchievements.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-black/10 px-4 py-6 text-center text-sm text-gray-500">
              {studentId
                ? t("achievements.grant.allGranted")
                : t("achievements.grant.emptyCatalog")}
            </p>
          ) : (
            <div className="grid max-h-[280px] grid-cols-1 gap-2 overflow-auto p-0.5 xs:grid-cols-2 sm:grid-cols-3">
              {availableAchievements.map((a) => {
                const active = achievementId === a.id;

                return (
                  <button
                    key={a.id}
                    aria-pressed={active}
                    className={cn(
                      "relative flex items-center gap-2.5 rounded-xl border p-2 text-left transition-colors",
                      active
                        ? "border-brand-500 bg-brand-50 ring-1 ring-brand-500"
                        : "border-black/[0.08] bg-white hover:border-black/20",
                    )}
                    type="button"
                    onClick={() => setAchievementId(a.id)}
                  >
                    {a.icon ? (
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gray-50">
                        <img
                          alt={a.name}
                          className="h-full w-full object-contain"
                          src={a.icon}
                        />
                      </span>
                    ) : (
                      <IconTile tone="amber">
                        <Trophy size={18} />
                      </IconTile>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium text-ink">
                        {a.name}
                      </div>
                      <div className="text-xs text-gray-500 tabular-nums">
                        {a.points} {t("achievements.pointsShort")}
                      </div>
                    </div>
                    {active && (
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-500 text-white">
                        <Check size={12} strokeWidth={3} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <Textarea
          label={t("achievements.grant.commentLabel")}
          labelPlacement="outside"
          minRows={2}
          placeholder={t("achievements.grant.commentPlaceholder")}
          value={comment}
          variant="bordered"
          onValueChange={setComment}
        />
      </div>
    </AppModal>
  );
}
