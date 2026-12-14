import type { CreateLessonRequest } from "@/shared/api/lessons/types";

import { Input } from "@heroui/input";
import { Select, SelectItem } from "@heroui/select";
import { Spinner } from "@heroui/spinner";
import { CalendarPlus } from "lucide-react";
import { useEffect } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { useBranches } from "@/shared/services/branches/useBranches";
import { useCreateLesson } from "@/shared/services/lessons/useCreateLesson";
import { useSpecialists } from "@/shared/services/specialists/useSpecialists";
import { useStudents } from "@/shared/services/students/useStudents";
import { useTimeSlots } from "@/shared/services/timeSlots/useTimeSlots";
import { useAccess } from "@/shared/services/user/useAccess";
import { AppModal, Btn } from "@/shared/ui/kit";

interface FormData {
  name: string;
  user: string;
  specialist: string;
  lesson_type: "online" | "offline";
  description: string;
  user_tariff: string;
  time_slot: string;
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
      time_slot: "",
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
  const { data: slotsData, isLoading: slotsLoading } = useTimeSlots(
    {
      specialist: specialistNum,
      is_booked: false,
    },
    Boolean(specialistNum) && isOpen,
  );

  useEffect(() => {
    if (!isOpen) reset();
  }, [isOpen, reset]);

  useEffect(() => {
    if (isOpen && !seesAll) {
      setValue("specialist", mySpecialist ? String(mySpecialist) : "");
    }
  }, [isOpen, seesAll, mySpecialist, setValue]);

  useEffect(() => {
    setValue("time_slot", "");
  }, [specialistId, setValue]);

  const isOffline = lessonType === "offline";

  const onSubmit = (data: FormData) => {
    const payload: CreateLessonRequest = {
      name: data.name,
      user: Number(data.user),
      lesson_type: data.lesson_type,
      ...(data.description && { description: data.description }),
      ...(data.user_tariff && { user_tariff: Number(data.user_tariff) }),
      ...(data.time_slot && { time_slot: Number(data.time_slot) }),
      ...(isOffline && data.branch && { branch: Number(data.branch) }),
    };

    createLesson(payload, {
      onSuccess: () => {
        reset();
        onClose();
      },
    });
  };

  const slots = slotsData?.results ?? [];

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

        {/* Слот времени — выбор из списка по специалисту */}
        <div className="flex flex-col gap-1.5 md:col-span-2">
          {!specialistNum || slotsLoading || slots.length === 0 ? (
            <>
              <span className="text-small font-medium text-foreground">
                {t("lessons.createModal.timeSlot")}
              </span>
              <div className="flex min-h-10 items-center gap-2 rounded-medium border border-dashed border-black/10 px-3 text-sm text-gray-500">
                {noProfile ? (
                  t("access.noProfile")
                ) : !specialistNum ? (
                  t("lessons.createModal.selectSpecialist")
                ) : slotsLoading ? (
                  <>
                    <Spinner size="sm" />
                    {t("lessons.createModal.loadingSlots")}
                  </>
                ) : (
                  t("lessons.createModal.noSlots")
                )}
              </div>
            </>
          ) : (
            <Controller
              control={control}
              name="time_slot"
              render={({ field }) => (
                <Select
                  {...FIELD}
                  label={t("lessons.createModal.timeSlot")}
                  name={field.name}
                  placeholder={t("lessons.createModal.selectSlot")}
                  selectedKeys={field.value ? [field.value] : []}
                  onBlur={field.onBlur}
                  onChange={field.onChange}
                >
                  {slots.map((slot) => (
                    <SelectItem key={String(slot.id)}>
                      {formatSlot(slot.start_time, slot.end_time)}
                    </SelectItem>
                  ))}
                </Select>
              )}
            />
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
