import type { LessonType } from "@/shared/api/lessons/types";
import type { Student } from "@/shared/api/students/types";
import type { TimeSlot } from "@/shared/api/timeSlots/types";
import type { UserTariff } from "@/shared/api/userTariffs/types";

import { Input } from "@heroui/input";
import { Spinner } from "@heroui/spinner";
import { cn } from "@heroui/theme";
import { CalendarPlus, Repeat, Wallet } from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { ChangeTariffModal } from "./ChangeTariffModal";

import { Select, SelectItem } from "@/shared/ui/Select";
import { buildBulkLessonsPayload } from "@/pages/Students/lib/buildBulkPayload";
import { useBranches } from "@/shared/services/branches/useBranches";
import { useCreateLessonsBulk } from "@/shared/services/lessons/useCreateLessonsBulk";
import { useSpecialists } from "@/shared/services/specialists/useSpecialists";
import { useTariffs } from "@/shared/services/tariffs/useTariffs";
import { useCreateUserTariff } from "@/shared/services/userTariffs/useCreateUserTariff";
import { useUserTariffs } from "@/shared/services/userTariffs/useUserTariffs";
import { useAccess } from "@/shared/services/user/useAccess";
import { FreeSlotPicker } from "@/shared/ui/FreeSlotPicker";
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

  const [tariffToChange, setTariffToChange] = useState<UserTariff | null>(null);

  // Booking state
  const [specialist, setSpecialist] = useState<number | null>(null);
  const [lessonType, setLessonType] = useState<LessonType>("online");
  const [branch, setBranch] = useState<number | null>(null);
  const [deductTariff, setDeductTariff] = useState<number | null>(null);
  const [name, setName] = useState("Курс");
  const [selectedSlots, setSelectedSlots] = useState<TimeSlot[]>([]);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(seesAll ? "balance" : "lessons");
      setSelectedTariff(null);
      setTariffToChange(null);
      setSpecialist(seesAll ? null : mySpecialist);
      setLessonType("online");
      setBranch(null);
      setDeductTariff(null);
      setName("Курс");
      setSelectedSlots([]);
    }
  }, [isOpen, student, seesAll, mySpecialist]);

  const { data: tariffs = [], isLoading: tariffsLoading } = useTariffs();
  const { data: balance = [], isLoading: balanceLoading } = useUserTariffs(
    student?.id,
  );
  const { data: specialistsData } = useSpecialists();
  const { data: branchesData, isLoading: branchesLoading } = useBranches();
  const issueTariff = useCreateUserTariff();
  const bookLessons = useCreateLessonsBulk();

  const isOffline = lessonType === "offline";

  if (!student) return null;

  const toggleSlot = (slot: TimeSlot) => {
    setSelectedSlots((prev) =>
      prev.some((s) => s.id === slot.id)
        ? prev.filter((s) => s.id !== slot.id)
        : [...prev, slot],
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
        timeSlots: selectedSlots.map((slot) => slot.id),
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
    <>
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
                {t("students.enrollModal.book", {
                  count: selectedSlots.length,
                })}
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
                    selectedKeys={
                      selectedTariff ? [String(selectedTariff)] : []
                    }
                    onChange={(e) =>
                      setSelectedTariff(idOrNull(e.target.value))
                    }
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
                ) : (
                  <FreeSlotPicker
                    key={specialist}
                    selected={selectedSlots}
                    specialist={specialist}
                    onToggle={toggleSlot}
                  />
                )}
              </div>
            </div>
          )}
        </div>
      </AppModal>
      <ChangeTariffModal
        isOpen={Boolean(tariffToChange)}
        userId={student.id}
        userTariff={tariffToChange}
        onClose={() => setTariffToChange(null)}
      />
    </>
  );
}
