import type { Lesson, LessonType } from "@/shared/api/lessons/types";
import type { TimeSlot } from "@/shared/api/timeSlots/types";
import type { ReactNode } from "react";

import { Checkbox } from "@heroui/checkbox";
import { AlertTriangle, Clock, Settings2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { Select, SelectItem } from "@/shared/ui/Select";
import { formatDayTime, formatTime, isSameDay } from "@/shared/lib/date";
import {
  isRescheduleClosed,
  isRescheduleTooLate,
} from "@/shared/lib/reschedule";
import { isAdminUser } from "@/shared/lib/session";
import { useBranches } from "@/shared/services/branches/useBranches";
import { useChangeLessonBranch } from "@/shared/services/lessons/useChangeLessonBranch";
import { useChangeLessonType } from "@/shared/services/lessons/useChangeLessonType";
import { useDeleteLesson } from "@/shared/services/lessons/useDeleteLesson";
import { useRescheduleLesson } from "@/shared/services/lessons/useRescheduleLesson";
import useUser from "@/shared/services/user/useUser";
import { ConfirmModal } from "@/shared/ui/ConfirmModal";
import { FreeSlotPicker } from "@/shared/ui/FreeSlotPicker";
import { AppModal, Btn, Segmented } from "@/shared/ui/kit";

type TabKey = "reschedule" | "type" | "branch" | "delete";

interface ManageLessonModalProps {
  isOpen: boolean;
  onClose: () => void;
  lesson: Lesson | null;
}

const FIELD = {
  labelPlacement: "outside",
  variant: "bordered",
} as const;

function formatSlot(start: string | null, end: string | null): string {
  if (!start) return "—";
  const s = new Date(start);
  const date = s.toLocaleDateString("ru-RU", {
    day: "2-digit",
    month: "2-digit",
  });
  const startStr = s.toLocaleTimeString("ru-RU", {
    hour: "2-digit",
    minute: "2-digit",
  });
  const endStr = end
    ? new Date(end).toLocaleTimeString("ru-RU", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

  return endStr ? `${date} ${startStr}–${endStr}` : `${date} ${startStr}`;
}

/** "14:00" for today, "24 дек., 14:00" for another day. */
const formatDeadline = (iso: string) =>
  isSameDay(new Date(iso), new Date()) ? formatTime(iso) : formatDayTime(iso);

/** Calm text block for "nothing to choose" states. */
const Hint = ({ children }: { children: ReactNode }) => (
  <p className="rounded-xl bg-canvas px-4 py-3 text-sm text-gray-500">
    {children}
  </p>
);

export default function ManageLessonModal({
  isOpen,
  onClose,
  lesson,
}: ManageLessonModalProps) {
  const { t } = useTranslation();

  const specialistId = lesson?.specialist_id ?? undefined;

  const [activeTab, setActiveTab] = useState<TabKey>("reschedule");
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [newType, setNewType] = useState<LessonType>("online");
  const [typeBranch, setTypeBranch] = useState<number | null>(null);
  const [newBranch, setNewBranch] = useState<number | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmForce, setConfirmForce] = useState(false);
  // The server refused with reschedule_too_late: the lesson prop is stale.
  const [refusedLate, setRefusedLate] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  const { data: me } = useUser();
  const canForce = isAdminUser(me);

  useEffect(() => {
    if (lesson) {
      setActiveTab("reschedule");
      setNewType((lesson.lesson_type as LessonType) ?? "online");
      setTypeBranch(lesson.branch ?? null);
      setNewBranch(lesson.branch ?? null);
      setSelectedSlot(null);
      setConfirmDelete(false);
      setConfirmForce(false);
      setRefusedLate(false);
    }
  }, [lesson]);

  // The deadline may pass while the modal is open.
  useEffect(() => {
    if (!isOpen) return;
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 15_000);

    return () => window.clearInterval(id);
  }, [isOpen]);

  const { data: branchesData, isLoading: branchesLoading } = useBranches();

  const branches = branchesData?.results ?? [];

  const reschedule = useRescheduleLesson();
  const changeType = useChangeLessonType();
  const changeBranch = useChangeLessonBranch();
  const remove = useDeleteLesson();

  const isOffline = newType === "offline";

  if (!lesson) return null;

  const isClosed = refusedLate || isRescheduleClosed(lesson, now);
  // Nothing to choose when the choice can't be applied.
  const showSlots = !isClosed || canForce;

  const handleReschedule = (force = false) => {
    if (!selectedSlot) return;
    reschedule.mutate(
      {
        id: lesson.id,
        time_slot: selectedSlot.id,
        ...(force ? { force: true as const } : {}),
      },
      {
        onSuccess: onClose,
        onError: (error) => {
          setConfirmForce(false);
          if (isRescheduleTooLate(error)) setRefusedLate(true);
        },
      },
    );
  };

  const handleChangeType = () => {
    if (newType === "offline" && !typeBranch) return;

    const payload =
      newType === "offline"
        ? {
            id: lesson.id,
            lesson_type: newType,
            branch: typeBranch as number,
          }
        : { id: lesson.id, lesson_type: newType };

    changeType.mutate(payload, { onSuccess: onClose });
  };

  const handleChangeBranch = () => {
    if (!newBranch) return;
    changeBranch.mutate(
      { id: lesson.id, branch: newBranch },
      { onSuccess: onClose },
    );
  };

  const handleDelete = () => {
    remove.mutate(lesson.id, { onSuccess: onClose });
  };

  const tabs: { key: TabKey; label: string }[] = [
    { key: "reschedule", label: t("lessons.manage.reschedule") },
    { key: "type", label: t("lessons.manage.changeType") },
    { key: "branch", label: t("lessons.manage.changeBranch") },
    { key: "delete", label: t("lessons.manage.delete") },
  ];

  const branchSelect = (
    value: number | null,
    onChange: (v: number | null) => void,
  ) => (
    <Select
      {...FIELD}
      isLoading={branchesLoading}
      label={t("lessons.manage.branch")}
      placeholder={
        branchesLoading
          ? t("lessons.manage.loading")
          : t("lessons.manage.selectBranch")
      }
      selectedKeys={value ? [String(value)] : []}
      onChange={(e) => onChange(e.target.value ? Number(e.target.value) : null)}
    >
      {branches.map((b) => (
        <SelectItem key={String(b.id)}>
          {b.name ?? `Филиал #${b.id}`}
        </SelectItem>
      ))}
    </Select>
  );

  // The main action follows the active tab and lives in the modal footer.
  const mainAction = (() => {
    switch (activeTab) {
      case "reschedule":
        return (
          <Btn
            isDisabled={!selectedSlot || (isClosed && !canForce)}
            isLoading={reschedule.isPending}
            tone="dark"
            onPress={() =>
              isClosed ? setConfirmForce(true) : handleReschedule()
            }
          >
            {isClosed && canForce
              ? t("lessons.manage.forceReschedule")
              : t("lessons.manage.applyReschedule")}
          </Btn>
        );
      case "type":
        return (
          <Btn
            isDisabled={isOffline && !typeBranch}
            isLoading={changeType.isPending}
            tone="dark"
            onPress={handleChangeType}
          >
            {t("lessons.manage.applyType")}
          </Btn>
        );
      case "branch":
        return lesson.lesson_type === "offline" ? (
          <Btn
            isDisabled={!newBranch || newBranch === lesson.branch}
            isLoading={changeBranch.isPending}
            tone="dark"
            onPress={handleChangeBranch}
          >
            {t("lessons.manage.applyBranch")}
          </Btn>
        ) : null;
      case "delete":
        return (
          <Btn
            isDisabled={!confirmDelete}
            isLoading={remove.isPending}
            tone="danger"
            onPress={handleDelete}
          >
            {t("lessons.manage.deleteAction")}
          </Btn>
        );
    }
  })();

  const typeLabel =
    lesson.lesson_type === "online"
      ? t("lessons.onlineShort")
      : lesson.lesson_type === "offline"
        ? t("lessons.offlineShort")
        : lesson.lesson_type;

  return (
    <>
      <AppModal
        footer={
          <>
            <Btn tone="ghost" onPress={onClose}>
              {t("lessons.createModal.cancel")}
            </Btn>
            {mainAction}
          </>
        }
        icon={<Settings2 size={20} />}
        iconTone="gray"
        isOpen={isOpen}
        size="2xl"
        subtitle={
          <>
            {formatSlot(lesson.start_time, lesson.end_time)}
            {lesson.branch_name ? ` · ${lesson.branch_name}` : ""}
            {typeLabel ? ` · ${typeLabel}` : ""}
          </>
        }
        title={lesson.name ?? `${t("lessons.lesson")} #${lesson.id}`}
        onClose={onClose}
      >
        <div className="flex flex-col gap-5">
          <Segmented<TabKey>
            className="self-start"
            options={tabs}
            size="sm"
            value={activeTab}
            onChange={setActiveTab}
          />

          {activeTab === "reschedule" && (
            <div className="flex flex-col gap-3">
              {isClosed ? (
                <div className="flex gap-3 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
                  <AlertTriangle className="mt-0.5 shrink-0" size={16} />
                  <p>
                    {t("lessons.manage.rescheduleClosed")}
                    {canForce && ` ${t("lessons.manage.forceHint")}`}
                  </p>
                </div>
              ) : (
                lesson.reschedule_deadline && (
                  <p className="flex items-center gap-2 text-sm text-gray-500">
                    <Clock className="shrink-0" size={16} />
                    {t("lessons.manage.rescheduleUntil", {
                      time: formatDeadline(lesson.reschedule_deadline),
                    })}
                  </p>
                )
              )}
              {showSlots && !specialistId && (
                <Hint>{t("lessons.manage.noSpecialist")}</Hint>
              )}
              {showSlots && specialistId && (
                <FreeSlotPicker
                  key={`${lesson.id}-${specialistId}`}
                  selected={selectedSlot ? [selectedSlot] : []}
                  specialist={specialistId}
                  onToggle={(slot) =>
                    setSelectedSlot((prev) =>
                      prev?.id === slot.id ? null : slot,
                    )
                  }
                />
              )}
            </div>
          )}

          {activeTab === "type" && (
            <div className="grid grid-cols-1 gap-x-4 gap-y-6 pt-2 md:grid-cols-2">
              <Select
                {...FIELD}
                disallowEmptySelection
                label={t("lessons.createModal.lessonType")}
                placeholder={t("lessons.createModal.lessonType")}
                selectedKeys={[newType]}
                onChange={(e) => setNewType(e.target.value as LessonType)}
              >
                <SelectItem key="online">
                  {t("lessons.createModal.online")}
                </SelectItem>
                <SelectItem key="offline">
                  {t("lessons.createModal.offline")}
                </SelectItem>
              </Select>

              {isOffline && branchSelect(typeBranch, setTypeBranch)}
            </div>
          )}

          {activeTab === "branch" && (
            <div className="flex flex-col gap-3">
              {lesson.lesson_type !== "offline" ? (
                <Hint>{t("lessons.manage.onlyOffline")}</Hint>
              ) : (
                <div className="pt-2 md:max-w-sm">
                  {branchSelect(newBranch, setNewBranch)}
                </div>
              )}
            </div>
          )}

          {activeTab === "delete" && (
            <div className="flex flex-col gap-4 rounded-2xl border border-rose-100 bg-rose-50/60 p-4">
              <div className="flex gap-3">
                <AlertTriangle
                  className="mt-0.5 shrink-0 text-rose-500"
                  size={18}
                />
                <p className="text-sm text-gray-700">
                  {t("lessons.manage.deleteWarning")}
                </p>
              </div>
              <Checkbox
                color="danger"
                isSelected={confirmDelete}
                size="sm"
                onValueChange={setConfirmDelete}
              >
                <span className="text-sm">
                  {t("lessons.manage.deleteConfirm")}
                </span>
              </Checkbox>
            </div>
          )}
        </div>
      </AppModal>
      <ConfirmModal
        confirmText={t("lessons.manage.forceReschedule")}
        isLoading={reschedule.isPending}
        isOpen={confirmForce}
        message={t("lessons.manage.forceMessage")}
        title={t("lessons.manage.forceTitle")}
        type="warning"
        onClose={() => setConfirmForce(false)}
        onConfirm={() => handleReschedule(true)}
      />
    </>
  );
}
