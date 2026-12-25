import type { CreateLessonRequest } from "@/shared/api/lessons/types";
import type { TimeSlot } from "@/shared/api/timeSlots/types";

import { Input } from "@heroui/input";
import { CalendarPlus } from "lucide-react";
import { useEffect, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { Select, SelectItem } from "@/shared/ui/Select";
import { useBranches } from "@/shared/services/branches/useBranches";
import { useCreateLesson } from "@/shared/services/lessons/useCreateLesson";
import { useSpecialists } from "@/shared/services/specialists/useSpecialists";
import { useStudents } from "@/shared/services/students/useStudents";
import { useAccess } from "@/shared/services/user/useAccess";
import { FreeSlotPicker } from "@/shared/ui/FreeSlotPicker";
import { AppModal, Btn } from "@/shared/ui/kit";

interface FormData {
  name: string;
  user: string;
  specialist: string;
  lesson_type: "online" | "offline";
  description: string;
  user_tariff: string;
  branch: string;
}

interface CreateLessonModalProps {
  isOpen: boolean;
  onClose: () => void;
}

/** Shared look for every field in the form (docs/DESIGN.md → «Формы»). */
const FIELD = {
  labelPlacement: "outside",
  variant: "bordered",
} as const;

export function CreateLessonModal({ isOpen, onClose }: CreateLessonModalProps) {
  const { t } = useTranslation();
  // A speech therapist creates lessons only in their own slots (else 403).
  const { seesAll, specialistId: mySpecialist } = useAccess();
  const noProfile = !seesAll && !mySpecialist;
  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<FormData>({
    defaultValues: {
      name: "",
      user: "",
      specialist: "",
      lesson_type: "online",
      description: "",
      user_tariff: "",
      branch: "",
    },
  });

  const lessonType = useWatch({ control, name: "lesson_type" });
  const specialistId = useWatch({ control, name: "specialist" });

  const { mutate: createLesson, isPending } = useCreateLesson();
  const { data: studentsData } = useStudents();
  const { data: specialistsData } = useSpecialists();
  const { data: branchesData, isLoading: branchesLoading } = useBranches();
  const specialistNum = specialistId ? Number(specialistId) : undefined;
  const [slot, setSlot] = useState<TimeSlot | null>(null);

  useEffect(() => {
    if (!isOpen) reset();
  }, [isOpen, reset]);

  useEffect(() => {
    if (isOpen && !seesAll) {
      setValue("specialist", mySpecialist ? String(mySpecialist) : "");
    }
  }, [isOpen, seesAll, mySpecialist, setValue]);

  useEffect(() => {
    setSlot(null);
  }, [specialistId, isOpen]);

  const isOffline = lessonType === "offline";

  const onSubmit = (data: FormData) => {
    const payload: CreateLessonRequest = {
      name: data.name,
      user: Number(data.user),
      lesson_type: data.lesson_type,
      ...(data.description && { description: data.description }),
      ...(data.user_tariff && { user_tariff: Number(data.user_tariff) }),
      ...(slot && { time_slot: slot.id }),
      ...(isOffline && data.branch && { branch: Number(data.branch) }),
    };

    createLesson(payload, {
      onSuccess: () => {
        reset();
        onClose();
      },
    });
  };

  return (
    <AppModal
      footer={
        <>
          <Btn tone="ghost" onPress={onClose}>
            {t("lessons.createModal.cancel")}
          </Btn>
          <Btn
            isDisabled={noProfile}
            isLoading={isPending}
            tone="dark"
            onPress={() => handleSubmit(onSubmit)()}
          >
            {t("lessons.createModal.submit")}
          </Btn>
        </>
      }
      icon={<CalendarPlus size={20} />}
      isOpen={isOpen}
      size="2xl"
      title={t("lessons.createModal.title")}
      onClose={onClose}
    >
      <div className="grid grid-cols-1 gap-x-4 gap-y-6 pt-2 md:grid-cols-2">
        {/* Название */}
        <Controller
          control={control}
          name="name"
          render={({ field }) => (
            <Input
              {...field}
              {...FIELD}
              className="md:col-span-2"
              errorMessage={errors.name?.message}
              isInvalid={!!errors.name}
              label={t("lessons.createModal.name")}
              placeholder={t("lessons.createModal.namePlaceholder")}
            />
          )}
          rules={{ required: t("lessons.createModal.nameRequired") }}
        />

        {/* Ученик */}
        <Controller
          control={control}
          name="user"
          render={({ field }) => (
            <Select
              {...FIELD}
              errorMessage={errors.user?.message}
              isInvalid={!!errors.user}
              label={t("lessons.createModal.student")}
              name={field.name}
              placeholder={t("lessons.createModal.selectStudent")}
              selectedKeys={field.value ? [field.value] : []}
              onBlur={field.onBlur}
              onChange={field.onChange}
            >
              {(studentsData?.results ?? []).map((s) => (
                <SelectItem key={String(s.id)}>
                  {s.full_name || s.username}
                </SelectItem>
              ))}
            </Select>
          )}
          rules={{ required: t("lessons.createModal.studentRequired") }}
        />

        {/* Специалист */}
        <Controller
          control={control}
          name="specialist"
          render={({ field }) => (
            <Select
              {...FIELD}
              isDisabled={!seesAll}
              label={t("lessons.createModal.specialist")}
              name={field.name}
              placeholder={t("lessons.createModal.selectSpecialist")}
              selectedKeys={field.value ? [field.value] : []}
              onBlur={field.onBlur}
              onChange={field.onChange}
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
          )}
        />

        {/* Тип урока */}
        <Controller
          control={control}
          name="lesson_type"
          render={({ field }) => (
            <Select
              {...FIELD}
              disallowEmptySelection
              label={t("lessons.createModal.lessonType")}
              name={field.name}
              placeholder={t("lessons.createModal.lessonType")}
              selectedKeys={[field.value]}
              onBlur={field.onBlur}
              onChange={field.onChange}
            >
              <SelectItem key="online">
                {t("lessons.createModal.online")}
              </SelectItem>
              <SelectItem key="offline">
                {t("lessons.createModal.offline")}
              </SelectItem>
            </Select>
          )}
        />

        {/* Филиал — только для оффлайн */}
        {isOffline && (
          <Controller
            control={control}
            name="branch"
            render={({ field }) => (
              <Select
                {...FIELD}
                errorMessage={errors.branch?.message}
                isInvalid={!!errors.branch}
                isLoading={branchesLoading}
                label={t("lessons.createModal.branch")}
                name={field.name}
                placeholder={
                  branchesLoading
                    ? t("lessons.manage.loading")
                    : t("lessons.createModal.selectBranch")
                }
                selectedKeys={field.value ? [field.value] : []}
                onBlur={field.onBlur}
                onChange={field.onChange}
              >
                {(branchesData?.results ?? []).map((b) => (
                  <SelectItem key={String(b.id)}>
                    {b.name ?? `Филиал #${b.id}`}
                  </SelectItem>
                ))}
              </Select>
            )}
            rules={{
              validate: (v) =>
                !isOffline || !!v || t("lessons.createModal.branchRequired"),
            }}
          />
        )}

        {/* Слот времени — сначала день, потом время */}
        <div className="flex flex-col gap-1.5 md:col-span-2">
          <span className="text-small font-medium text-foreground">
            {t("lessons.createModal.timeSlot")}
          </span>
          {specialistNum ? (
            <FreeSlotPicker
              key={specialistNum}
              selected={slot ? [slot] : []}
              specialist={specialistNum}
              onToggle={(next) =>
                setSlot((prev) => (prev?.id === next.id ? null : next))
              }
            />
          ) : (
            <div className="flex min-h-10 items-center rounded-medium border border-dashed border-black/10 px-3 text-sm text-gray-500">
              {noProfile
                ? t("access.noProfile")
                : t("lessons.createModal.selectSpecialist")}
            </div>
          )}
        </div>

        {/* Описание */}
        <Controller
          control={control}
          name="description"
          render={({ field }) => (
            <Input
              {...field}
              {...FIELD}
              label={t("lessons.createModal.description")}
              placeholder={t("lessons.createModal.descriptionPlaceholder")}
            />
          )}
        />

        {/* Тариф */}
        <Controller
          control={control}
          name="user_tariff"
          render={({ field }) => (
            <Input
              {...field}
              {...FIELD}
              label={t("lessons.createModal.tariff")}
              placeholder={t("lessons.createModal.tariffPlaceholder")}
              type="number"
            />
          )}
        />
      </div>
    </AppModal>
  );
}
