import type { LessonType } from "@/shared/api/lessons/types";
import type { Student } from "@/shared/api/students/types";

import { Input } from "@heroui/input";
import { Select, SelectItem } from "@heroui/select";
import { Spinner } from "@heroui/spinner";
import { cn } from "@heroui/theme";
import { CalendarPlus, Check, Wallet } from "lucide-react";
import { type ReactNode, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { buildBulkLessonsPayload } from "@/pages/Students/lib/buildBulkPayload";
import { formatTimeRange, formatWeekdayDate } from "@/shared/lib/date";
import { useBranches } from "@/shared/services/branches/useBranches";
import { useCreateLessonsBulk } from "@/shared/services/lessons/useCreateLessonsBulk";
import { useSpecialists } from "@/shared/services/specialists/useSpecialists";
import { useTariffs } from "@/shared/services/tariffs/useTariffs";
import { useTimeSlots } from "@/shared/services/timeSlots/useTimeSlots";
import { useCreateUserTariff } from "@/shared/services/userTariffs/useCreateUserTariff";
import { useUserTariffs } from "@/shared/services/userTariffs/useUserTariffs";
import { useAccess } from "@/shared/services/user/useAccess";
import { AppModal, Btn, SectionLabel, Segmented } from "@/shared/ui/kit";

type TabKey = "balance" | "lessons";

interface EnrollStudentModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: Student | null;
}

const FIELD = {
  labelPlacement: "outside",
  variant: "bordered",
} as const;

/** Selectable time slot (multi-select): weekday + date on top, time below. */
function SlotChip({
  start,
  end,
  active,
  onPress,
}: {
  start: string | null;
  end: string | null;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <button
      aria-pressed={active}
      className={cn(
        "relative flex flex-col items-start rounded-xl border px-3 py-2 text-left transition-colors",
        active
          ? "border-brand-500 bg-brand-50 text-brand-800 ring-1 ring-brand-500"
          : "border-black/10 bg-white text-ink hover:border-black/25",
      )}
      type="button"
      onClick={onPress}
    >
      {active && (
        <span className="absolute right-2 top-2 flex h-4 w-4 items-center justify-center rounded-full bg-brand-500 text-white">
          <Check size={10} strokeWidth={3} />
        </span>
      )}
      <span
        className={cn(
          "text-[11px] capitalize",
          active ? "text-brand-700" : "text-gray-500",
        )}
      >
        {formatWeekdayDate(start) || "—"}
      </span>
      <span className="text-sm font-semibold tabular-nums">
        {formatTimeRange(start, end) || "—"}
      </span>
    </button>
  );
}

const Hint = ({ children }: { children: ReactNode }) => (
  <p className="rounded-xl bg-canvas px-4 py-3 text-sm text-gray-500">
    {children}
  </p>
);

export default function EnrollStudentModal({
  isOpen,
  onClose,
  student,
}: EnrollStudentModalProps) {
  const { t } = useTranslation();
  // A speech therapist books only into their own slots and can't sell tariffs.
  const { seesAll, specialistId: mySpecialist } = useAccess();
  const [activeTab, setActiveTab] = useState<TabKey>("balance");

  // Issue-tariff state
  const [selectedTariff, setSelectedTariff] = useState<number | null>(null);

  // Booking state
  const [specialist, setSpecialist] = useState<number | null>(null);
  const [lessonType, setLessonType] = useState<LessonType>("online");
  const [branch, setBranch] = useState<number | null>(null);
  const [deductTariff, setDeductTariff] = useState<number | null>(null);
  const [name, setName] = useState("Курс");
  const [selectedSlots, setSelectedSlots] = useState<number[]>([]);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(seesAll ? "balance" : "lessons");
      setSelectedTariff(null);
      setSpecialist(seesAll ? null : mySpecialist);
      setLessonType("online");
      setBranch(null);
      setDeductTariff(null);
      setName("Курс");
      setSelectedSlots([]);
    }
  }, [isOpen, student, seesAll, mySpecialist]);

  const fromISO = useMemo(
    () => new Date().toISOString(),
    [isOpen, student?.id],
  );

  const { data: tariffs = [], isLoading: tariffsLoading } = useTariffs();
  const { data: balance = [], isLoading: balanceLoading } = useUserTariffs(
    student?.id,
  );
  const { data: specialistsData } = useSpecialists();
  const { data: branchesData, isLoading: branchesLoading } = useBranches();
  const { data: slotsData, isLoading: slotsLoading } = useTimeSlots(
    {
      specialist: specialist ?? undefined,
      is_booked: false,
      start_time__gte: fromISO,
    },
    Boolean(specialist) && isOpen,
  );

  const issueTariff = useCreateUserTariff();
  const bookLessons = useCreateLessonsBulk();

  const slots = slotsData?.results ?? [];
  const isOffline = lessonType === "offline";

  if (!student) return null;

  const toggleSlot = (id: number) => {
    setSelectedSlots((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id],
    );
  };

  const handleIssueTariff = () => {
    if (!selectedTariff) return;
    issueTariff.mutate(
      { user: student.id, tariff: selectedTariff },
      { onSuccess: () => setSelectedTariff(null) },
    );
  };

  const handleBook = () => {
    if (selectedSlots.length === 0) return;
    if (isOffline && !branch) return;

    bookLessons.mutate(
      buildBulkLessonsPayload({
        user: student.id,
        lessonType,
        branch,
        deductTariff,
        timeSlots: selectedSlots,
        name,
      }),
      { onSuccess: () => setSelectedSlots([]) },
    );
  };

  const tabs: { key: TabKey; label: string }[] = [
    { key: "balance", label: t("students.enrollModal.tabBalance") },
    { key: "lessons", label: t("students.enrollModal.tabLessons") },
  ];

  const idOrNull = (v: string) => (v ? Number(v) : null);

  return (
    <AppModal
      footer={
        <>
          <Btn tone="ghost" onPress={onClose}>
            {t("common.close")}
          </Btn>
          {activeTab === "balance" ? (
            seesAll && (
              <Btn
                isDisabled={!selectedTariff}
                isLoading={issueTariff.isPending}
                startContent={<Wallet size={16} />}
                tone="dark"
                onPress={handleIssueTariff}
              >
                {t("students.enrollModal.issueTariff")}
              </Btn>
            )
          ) : (
            <Btn
              isDisabled={
                !specialist ||
                selectedSlots.length === 0 ||
                (isOffline && !branch)
              }
              isLoading={bookLessons.isPending}
              startContent={<CalendarPlus size={16} />}
              tone="brand"
              onPress={handleBook}
            >
              {t("students.enrollModal.book", { count: selectedSlots.length })}
            </Btn>
          )}
        </>
      }
      icon={<CalendarPlus size={20} />}
      isOpen={isOpen}
      size="2xl"
      subtitle={t("students.enrollModal.subtitle")}
      title={student.full_name || student.username}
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

        {activeTab === "balance" && (
          <div className="flex flex-col gap-6">
            {/* Current balance */}
            <div className="flex flex-col gap-3">
              <SectionLabel>
                {t("students.enrollModal.currentBalance")}
              </SectionLabel>
              {balanceLoading ? (
                <div className="flex justify-center py-4">
                  <Spinner size="sm" />
                </div>
              ) : balance.length === 0 ? (
                <Hint>{t("students.enrollModal.noBalance")}</Hint>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {balance.map((ut) => {
                    const pct = ut.lessons_total
                      ? Math.min(
                          100,
                          (ut.lessons_left / ut.lessons_total) * 100,
                        )
                      : 0;

                    return (
                      <div
                        key={ut.id}
                        className="rounded-xl border border-black/[0.06] bg-white p-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-sm font-medium text-ink">
                            {ut.tariff_name ??
                              `${t("students.tariff")} #${ut.tariff}`}
                          </span>
                          <span className="shrink-0 text-xs text-gray-500 tabular-nums">
                            {t("students.enrollModal.leftOf", {
                              left: ut.lessons_left,
                              total: ut.lessons_total,
                            })}
                          </span>
                        </div>
                        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-gray-100">
                          <div
                            className="h-full rounded-full bg-brand-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Issue tariff — admin only (user-tariffs answers 403 otherwise) */}
            {seesAll && (
              <div className="flex flex-col gap-3 border-t border-black/[0.06] pt-5">
                <SectionLabel>
                  {t("students.enrollModal.issueTariff")}
                </SectionLabel>
                <Select
                  {...FIELD}
                  aria-label={t("students.enrollModal.issueTariff")}
                  isLoading={tariffsLoading}
                  placeholder={
                    tariffsLoading
                      ? t("common.loading")
                      : t("students.enrollModal.selectTariff")
                  }
                  selectedKeys={selectedTariff ? [String(selectedTariff)] : []}
                  onChange={(e) => setSelectedTariff(idOrNull(e.target.value))}
                >
                  {tariffs.map((tr) => (
                    <SelectItem key={String(tr.id)}>
                      {t("students.enrollModal.tariffOption", {
                        name: tr.name,
                        lessons: tr.lesson_count,
                        price: tr.price,
                      })}
                    </SelectItem>
                  ))}
                </Select>
              </div>
            )}
          </div>
        )}

        {activeTab === "lessons" && (
          <div className="flex flex-col gap-6">
            <div className="grid grid-cols-1 gap-x-4 gap-y-6 pt-2 md:grid-cols-2">
              <Select
                {...FIELD}
                isDisabled={!seesAll}
                label={t("students.enrollModal.specialist")}
                placeholder={t("students.enrollModal.selectSpecialist")}
                selectedKeys={specialist ? [String(specialist)] : []}
                onChange={(e) => {
                  setSpecialist(idOrNull(e.target.value));
                  setSelectedSlots([]);
                }}
              >
                {(specialistsData?.results ?? [])
                  .filter((sp) => seesAll || sp.id === mySpecialist)
                  .map((sp) => (
                    <SelectItem key={String(sp.id)}>
                      {[sp.name, sp.last_name].filter(Boolean).join(" ") ||
                        `#${sp.id}`}
                    </SelectItem>
                  ))}
              </Select>

              <Select
                {...FIELD}
                disallowEmptySelection
                label={t("students.enrollModal.lessonType")}
                placeholder={t("students.enrollModal.lessonType")}
                selectedKeys={[lessonType]}
                onChange={(e) => setLessonType(e.target.value as LessonType)}
              >
                <SelectItem key="online">
                  {t("lessons.createModal.online")}
                </SelectItem>
                <SelectItem key="offline">
                  {t("lessons.createModal.offline")}
                </SelectItem>
              </Select>

              {isOffline && (
                <Select
                  {...FIELD}
                  isLoading={branchesLoading}
                  label={t("students.enrollModal.branch")}
                  placeholder={
                    branchesLoading
                      ? t("common.loading")
                      : t("students.enrollModal.selectBranch")
                  }
                  selectedKeys={branch ? [String(branch)] : []}
                  onChange={(e) => setBranch(idOrNull(e.target.value))}
                >
                  {(branchesData?.results ?? []).map((b) => (
                    <SelectItem key={String(b.id)}>
                      {b.name ?? `Филиал #${b.id}`}
                    </SelectItem>
                  ))}
                </Select>
              )}

              <Select
                {...FIELD}
                label={t("students.enrollModal.deductTariff")}
                placeholder={t("students.enrollModal.noDeduct")}
                selectedKeys={deductTariff ? [String(deductTariff)] : []}
                onChange={(e) => setDeductTariff(idOrNull(e.target.value))}
              >
                {balance.map((ut) => (
                  <SelectItem key={String(ut.id)}>
                    {t("students.enrollModal.deductOption", {
                      name:
                        ut.tariff_name ??
                        `${t("students.tariff")} #${ut.tariff}`,
                      left: ut.lessons_left,
                    })}
                  </SelectItem>
                ))}
              </Select>

              <Input
                {...FIELD}
                className={cn(isOffline && "md:col-span-2")}
                label={t("students.enrollModal.name")}
                placeholder={t("students.enrollModal.name")}
                value={name}
                onValueChange={setName}
              />
            </div>

            {/* Slots */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <SectionLabel>
                  {t("students.enrollModal.freeSlots")}
                </SectionLabel>
                {selectedSlots.length > 0 && (
                  <span className="text-xs font-medium text-brand-700 tabular-nums">
                    {t("students.enrollModal.selected", {
                      count: selectedSlots.length,
                    })}
                  </span>
                )}
              </div>
              {!specialist ? (
                <Hint>
                  {seesAll
                    ? t("students.enrollModal.pickSpecialistFirst")
                    : t("access.noProfile")}
                </Hint>
              ) : slotsLoading ? (
                <div className="flex justify-center py-6">
                  <Spinner />
                </div>
              ) : slots.length === 0 ? (
                <Hint>{t("students.enrollModal.noSlots")}</Hint>
              ) : (
                <div className="grid max-h-[260px] grid-cols-2 gap-2 overflow-auto p-0.5 sm:grid-cols-3">
                  {slots.map((slot) => (
                    <SlotChip
                      key={slot.id}
                      active={selectedSlots.includes(slot.id)}
                      end={slot.end_time}
                      start={slot.start_time}
                      onPress={() => toggleSlot(slot.id)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </AppModal>
  );
}
