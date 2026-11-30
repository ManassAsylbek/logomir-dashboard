import type { ReactNode } from "react";

import { Checkbox } from "@heroui/checkbox";
import { Input } from "@heroui/input";
import { Spinner } from "@heroui/spinner";
import { Progress } from "@heroui/progress";
import { useMemo, useState } from "react";
import { toast } from "react-hot-toast";
import { useTranslation } from "react-i18next";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarClock,
  Check,
  CheckCircle2,
  MapPin,
  Phone,
  Plus,
  RotateCcw,
  UserPlus,
  Video,
  Wallet,
} from "lucide-react";

import {
  ChoiceCard,
  ChoiceGroup,
  GroupNote,
  PanelFooter,
  StepIndicator,
} from "./parts";

import { getStudents } from "@/shared/api/students/getStudents";
import { Student } from "@/shared/api/students/types";
import { Tariff } from "@/shared/api/tariffs/types";
import { LessonType } from "@/shared/api/lessons/types";
import { useRegister } from "@/shared/services/auth/useRegister";
import { useTariffs } from "@/shared/services/tariffs/useTariffs";
import { useUserTariffs } from "@/shared/services/userTariffs/useUserTariffs";
import { useBranches } from "@/shared/services/branches/useBranches";
import { useSpecialists } from "@/shared/services/specialists/useSpecialists";
import { useTimeSlots } from "@/shared/services/timeSlots/useTimeSlots";
import { useCreatePayment } from "@/shared/services/payments/useCreatePayment";
import { useConfirmPayment } from "@/shared/services/payments/useConfirmPayment";
import { useCreateLesson } from "@/shared/services/lessons/useCreateLesson";
import {
  PHONE_COUNTRY_CODE,
  displayPhone,
  formatPhonePretty,
  isValidPhone,
  normalizePhone,
} from "@/shared/lib/phone";
import { formatTimeRange, formatWeekdayDate } from "@/shared/lib/date";
import { PageHeader } from "@/shared/ui/PageHeader";
import { UserAvatar } from "@/shared/ui/UserAvatar";
import {
  AccentIcon,
  Btn,
  IconTile,
  Panel,
  SectionLabel,
  Segmented,
  StatusBadge,
} from "@/shared/ui/kit";

type Step =
  | "phone"
  | "register"
  | "existing"
  | "tariff"
  | "balance_book"
  | "done";

interface DoneResult {
  message: string;
  lessonName?: string | null;
  startTime?: string | null;
  endTime?: string | null;
  meetLink?: string | null;
  branchName?: string | null;
}

const digitsOnly = (raw: string) => raw.replace(/\D/g, "");

async function findStudentByPhone(phone: string): Promise<Student | null> {
  const target = digitsOnly(phone);
  let page = 1;

  while (page <= 10) {
    // `phone` / `page_size` are honoured by the updated backend (one request);
    // the old one ignores them and we keep paging and matching locally.
    const { data } = await getStudents(page, undefined, {
      phone: target,
      page_size: 100,
    });
    const found = data.results.find((s) => {
      const p = digitsOnly(s.phone_number ?? "");
      const u = digitsOnly(s.username ?? "");

      return p === target || u === target;
    });

    if (found) return found;
    if (!data.next) return null;
    page += 1;
  }

  return null;
}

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

/** Wizard stage shown in the step indicator. */
const STAGE_OF: Record<Step, number> = {
  phone: 0,
  register: 1,
  existing: 1,
  tariff: 2,
  balance_book: 2,
  done: 3,
};

const FIELD_CLASSES = {
  label: "text-sm font-medium text-gray-700",
  inputWrapper:
    "bg-white border-black/10 data-[hover=true]:border-black/20 group-data-[focus=true]:border-brand-500",
};

/** Panel titles may wrap on phones instead of being cut with an ellipsis. */
const Wrap = ({ children }: { children: ReactNode }) => (
  <span className="whitespace-normal">{children}</span>
);

const specialistName = (sp: {
  id: number;
  name: string | null;
  last_name: string | null;
}) => [sp.name, sp.last_name].filter(Boolean).join(" ") || `#${sp.id}`;

/** Free slots grouped by calendar day, in the order the API returned them. */
function groupSlotsByDay<T extends { start_time: string | null }>(slots: T[]) {
  const groups: { key: string; label: string; items: T[] }[] = [];

  for (const slot of slots) {
    const d = slot.start_time ? new Date(slot.start_time) : null;
    const key = d && !Number.isNaN(d.getTime()) ? d.toDateString() : "—";
    let group = groups.find((g) => g.key === key);

    if (!group) {
      group = {
        key,
        label: key === "—" ? "—" : formatWeekdayDate(slot.start_time),
        items: [],
      };
      groups.push(group);
    }
    group.items.push(slot);
  }

  return groups;
}

const STEP_TITLES: Record<Step, string> = {
  phone: "Шаг 1. Телефон клиента",
  register: "Шаг 2. Данные клиента",
  existing: "Клиент найден",
  tariff: "Выбор тарифа и оплата",
  balance_book: "Запись из текущего тарифа",
  done: "Готово",
};

export default function ClientBookingPage() {
  const { t } = useTranslation();
  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState(PHONE_COUNTRY_CODE);
  const [userId, setUserId] = useState<number | null>(null);
  const [foundStudent, setFoundStudent] = useState<Student | null>(null);
  const [lookupPending, setLookupPending] = useState(false);

  const [newUser, setNewUser] = useState({
    full_name: "",
    password: "",
    age: "",
    gender: "Male" as "Male" | "Female",
    is_child: true,
  });

  const [selectedTariff, setSelectedTariff] = useState<number | null>(null);
  const [lessonType, setLessonType] = useState<LessonType>("online");
  const [branchId, setBranchId] = useState<number | null>(null);
  const [specialistId, setSpecialistId] = useState<number | null>(null);
  const [slotId, setSlotId] = useState<number | null>(null);
  const [userTariffId, setUserTariffId] = useState<number | null>(null);

  const [result, setResult] = useState<DoneResult | null>(null);

  const register = useRegister();
  const createPayment = useCreatePayment();
  const confirmPayment = useConfirmPayment();
  const createLesson = useCreateLesson();

  const isOffline = lessonType === "offline";

  const { data: balance = [], isLoading: balanceLoading } = useUserTariffs(
    userId ?? undefined,
  );
  const { data: tariffsList = [], isLoading: tariffsLoading } = useTariffs();
  const { data: branchesData, isLoading: branchesLoading } = useBranches();
  const specialistsParams = useMemo(
    () => (isOffline && branchId ? { branch: branchId } : {}),
    [isOffline, branchId],
  );
  const { data: specialistsData } = useSpecialists(specialistsParams);
  const { data: slotsData, isLoading: slotsLoading } = useTimeSlots(
    { specialist: specialistId ?? undefined, is_booked: false },
    Boolean(specialistId),
  );

  const tariffsArr: Tariff[] = useMemo(
    () => (Array.isArray(tariffsList) ? tariffsList : []),
    [tariffsList],
  );
  const slots = slotsData?.results ?? [];
  const branches = branchesData?.results ?? [];
  const specialists = specialistsData?.results ?? [];
  const availableTariffs = balance.filter((b) => b.lessons_left > 0);

  const resetSelections = () => {
    setSelectedTariff(null);
    setLessonType("online");
    setBranchId(null);
    setSpecialistId(null);
    setSlotId(null);
    setUserTariffId(null);
  };

  const resetAll = () => {
    setStep("phone");
    setPhone(PHONE_COUNTRY_CODE);
    setUserId(null);
    setFoundStudent(null);
    setNewUser({
      full_name: "",
      password: "",
      age: "",
      gender: "Male",
      is_child: true,
    });
    resetSelections();
    setResult(null);
  };

  // ── Handlers ─────────────────────────────────────────────────────────

  /**
   * Phone step.
   * Backend no longer requires OTP for staff registration, so we just look
   * the client up in /accounts/children/. If found → existing flow; if not
   * → register form. Conflict on submit (number already taken) is handled
   * inside handleRegister as a fallback.
   */
  const handlePhoneSubmit = async () => {
    if (!isValidPhone(phone)) {
      toast.error("Введите номер в формате +996 XXX XXX XXX");

      return;
    }
    setLookupPending(true);
    try {
      const student = await findStudentByPhone(phone);

      if (student) {
        setFoundStudent(student);
        setUserId(student.id);
        setStep("existing");
      } else {
        setStep("register");
      }
    } catch {
      toast.error("Не удалось проверить клиента, попробуйте ещё раз");
    } finally {
      setLookupPending(false);
    }
  };

  const handleRegister = () => {
    if (!newUser.full_name.trim()) {
      toast.error("Укажите имя клиента");

      return;
    }
    if (newUser.password.length < 6) {
      toast.error("Пароль не короче 6 символов");

      return;
    }

    register.mutate(
      {
        username: phone.trim(),
        password: newUser.password,
        full_name: newUser.full_name.trim(),
        age: newUser.age ? Number(newUser.age) : undefined,
        gender: newUser.gender,
        is_child: newUser.is_child,
      },
      {
        onSuccess: async (res) => {
          let id: number | null = res.data.id ?? null;

          if (!id) {
            const student = await findStudentByPhone(phone);

            id = student?.id ?? null;
          }
          if (!id) {
            toast.error("Не удалось получить id клиента — попробуйте ещё раз");

            return;
          }
          setUserId(id);
          resetSelections();
          setStep("tariff");
          toast.success("Клиент создан");
        },
        onError: async (e: any) => {
          const data = e?.response?.data;

          // Updated backend: 409 {code: "user_exists", user_id}.
          if (data?.code === "user_exists" && data?.user_id) {
            setUserId(Number(data.user_id));
            resetSelections();
            setStep("tariff");
            toast(t("clientBooking.userExists"), { icon: "ℹ️" });

            return;
          }
          const usernameErr = Array.isArray(data?.username)
            ? data.username[0]
            : data?.username;

          // Treat duplicate-number response as "user already exists" and
          // pivot into the existing-client flow.
          if (
            typeof usernameErr === "string" &&
            (usernameErr.includes("уже существует") ||
              usernameErr.toLowerCase().includes("логин"))
          ) {
            try {
              const student = await findStudentByPhone(phone);

              if (student) {
                setFoundStudent(student);
                setUserId(student.id);
                setStep("existing");
                toast("Клиент уже существует — открыли его профиль", {
                  icon: "ℹ️",
                });

                return;
              }
            } catch {
              // fall through to generic toast
            }
          }

          const passwordErr = Array.isArray(data?.password)
            ? data.password[0]
            : data?.password;
          const msg =
            usernameErr ??
            passwordErr ??
            data?.non_field_errors?.[0] ??
            data?.detail ??
            "Ошибка регистрации";

          toast.error(typeof msg === "string" ? msg : "Ошибка регистрации");
        },
      },
    );
  };

  const handleConfirmTariff = () => {
    if (!userId || !selectedTariff || !specialistId || !slotId) {
      toast.error("Заполните все поля");

      return;
    }
    if (isOffline && !branchId) {
      toast.error("Для оффлайн-урока нужно указать филиал");

      return;
    }
    const tariff = tariffsArr.find((t) => t.id === selectedTariff);

    if (!tariff) return;

    createPayment.mutate(
      {
        user: userId,
        tariff: selectedTariff,
        specialist: specialistId,
        first_slot: slotId,
        amount: tariff.price,
        lesson_type: lessonType,
        status: "pending",
        ...(isOffline && branchId ? { branch: branchId } : {}),
      },
      {
        onSuccess: (payRes) => {
          confirmPayment.mutate(payRes.data.id, {
            onSuccess: (confRes) => {
              const l = confRes.data.lesson;

              setResult({
                message: "Оплата подтверждена, занятие создано",
                lessonName: l?.name ?? null,
                startTime: l?.start_time ?? null,
                endTime: l?.end_time ?? null,
                meetLink: l?.meet_link ?? null,
                branchName: l?.branch_name ?? null,
              });
              setStep("done");
            },
            onError: (e: any) =>
              toast.error(
                e?.response?.data?.detail ?? "Не удалось подтвердить оплату",
              ),
          });
        },
        onError: (e: any) => {
          const d = e?.response?.data;
          const msg =
            d?.detail ??
            d?.first_slot ??
            d?.non_field_errors?.[0] ??
            "Не удалось создать платёж";

          toast.error(
            typeof msg === "string" ? msg : "Не удалось создать платёж",
          );
        },
      },
    );
  };

  const handleBookFromBalance = () => {
    if (!userId || !userTariffId || !specialistId || !slotId) {
      toast.error("Заполните все поля");

      return;
    }
    if (isOffline && !branchId) {
      toast.error("Для оффлайн-урока нужно указать филиал");

      return;
    }

    createLesson.mutate(
      {
        user: userId,
        user_tariff: userTariffId,
        lesson_type: lessonType,
        time_slot: slotId,
        ...(isOffline ? { branch: branchId as number } : {}),
        name: "Урок",
      },
      {
        onSuccess: (lesson) => {
          setResult({
            message: "Занятие создано из баланса",
            lessonName: lesson.name,
            startTime: lesson.start_time,
            endTime: lesson.end_time,
            meetLink: lesson.meet_link ?? null,
            branchName: lesson.branch_name ?? null,
          });
          setStep("done");
        },
      },
    );
  };

  // ── Render helpers ───────────────────────────────────────────────────

  const clientName =
    foundStudent?.full_name || foundStudent?.username || newUser.full_name;
  const clientPhone = displayPhone(foundStudent?.phone_number || phone);
  const chosenTariff = tariffsArr.find((tr) => tr.id === selectedTariff);
  const slotGroups = groupSlotsByDay(slots);

  const backButton = (onPress: () => void) => (
    <Btn
      className="w-full sm:w-auto"
      startContent={<ArrowLeft size={16} />}
      tone="ghost"
      onPress={onPress}
    >
      {t("clientBooking.back")}
    </Btn>
  );

  const renderBookingFormFields = () => (
    <>
      <ChoiceGroup legend="Тип урока">
        <div className="grid grid-cols-2 gap-3">
          {(
            [
              {
                key: "online",
                label: "Онлайн",
                icon: <Video size={16} />,
                tone: "violet",
              },
              {
                key: "offline",
                label: "Оффлайн",
                icon: <MapPin size={16} />,
                tone: "orange",
              },
            ] as const
          ).map((opt) => (
            <ChoiceCard
              key={opt.key}
              selected={lessonType === opt.key}
              onSelect={() => {
                // Same as the old <select>: only a real change resets the rest.
                if (lessonType === opt.key) return;
                setLessonType(opt.key);
                setSpecialistId(null);
                setSlotId(null);
              }}
            >
              <span className="flex items-center gap-3 pr-6">
                <IconTile size="sm" tone={opt.tone}>
                  {opt.icon}
                </IconTile>
                <span className="font-medium text-ink">{opt.label}</span>
              </span>
            </ChoiceCard>
          ))}
        </div>
      </ChoiceGroup>

      {isOffline && (
        <ChoiceGroup legend="Филиал">
          {branchesLoading ? (
            <GroupNote>Загрузка…</GroupNote>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {branches.map((b) => (
                <ChoiceCard
                  key={b.id}
                  selected={branchId === b.id}
                  onSelect={() => {
                    if (branchId === b.id) return;
                    setBranchId(b.id);
                    setSpecialistId(null);
                    setSlotId(null);
                  }}
                >
                  <span className="flex items-start gap-3 pr-6">
                    <IconTile size="sm" tone="orange">
                      <MapPin size={16} />
                    </IconTile>
                    <span className="min-w-0">
                      <span className="block truncate font-medium text-ink">
                        {b.name ?? `Филиал #${b.id}`}
                      </span>
                      {(b.address || b.city) && (
                        <span className="block truncate text-xs text-gray-500">
                          {[b.city, b.address].filter(Boolean).join(", ")}
                        </span>
                      )}
                    </span>
                  </span>
                </ChoiceCard>
              ))}
            </div>
          )}
        </ChoiceGroup>
      )}

      <ChoiceGroup legend="Специалист">
        {isOffline && !branchId ? (
          <GroupNote>Сначала выберите филиал</GroupNote>
        ) : specialists.length === 0 ? (
          <GroupNote>{t("clientBooking.noSpecialists")}</GroupNote>
        ) : (
          <div className="grid max-h-[340px] gap-3 overflow-y-auto p-0.5 sm:grid-cols-2">
            {specialists.map((sp) => (
              <ChoiceCard
                key={sp.id}
                selected={specialistId === sp.id}
                onSelect={() => {
                  if (specialistId === sp.id) return;
                  setSpecialistId(sp.id);
                  setSlotId(null);
                }}
              >
                <span className="flex items-center gap-3 pr-6">
                  <UserAvatar name={specialistName(sp)} src={sp.image} />
                  <span className="min-w-0">
                    <span className="block truncate font-medium text-ink">
                      {specialistName(sp)}
                    </span>
                    {sp.description && (
                      <span className="block truncate text-xs text-gray-500">
                        {sp.description}
                      </span>
                    )}
                  </span>
                </span>
              </ChoiceCard>
            ))}
          </div>
        )}
      </ChoiceGroup>

      <ChoiceGroup
        hint={
          specialistId && slots.length > 0
            ? t("clientBooking.slotsCount", { count: slots.length })
            : undefined
        }
        legend="Слот"
      >
        {!specialistId ? (
          <GroupNote>Сначала выберите специалиста</GroupNote>
        ) : slotsLoading ? (
          <div className="flex justify-center py-6">
            <Spinner color="primary" />
          </div>
        ) : slots.length === 0 ? (
          <GroupNote>Нет свободных слотов</GroupNote>
        ) : (
          <div className="flex max-h-[320px] flex-col gap-4 overflow-y-auto rounded-2xl border border-black/[0.06] bg-gray-50/50 p-3 sm:p-4">
            {slotGroups.map((group) => (
              <div key={group.key} className="flex flex-col gap-2">
                <SectionLabel className="first-letter:uppercase">
                  {group.label}
                </SectionLabel>
                <div className="grid grid-cols-2 gap-2 xs:grid-cols-3 sm:grid-cols-4">
                  {group.items.map((slot) => (
                    <ChoiceCard
                      key={slot.id}
                      compact
                      selected={slotId === slot.id}
                      onSelect={() => setSlotId(slot.id)}
                    >
                      <span
                        className={`font-medium tabular-nums ${
                          slotId === slot.id ? "text-brand-700" : "text-ink"
                        }`}
                      >
                        {formatTimeRange(slot.start_time, slot.end_time) ||
                          formatSlot(slot.start_time, slot.end_time)}
                      </span>
                    </ChoiceCard>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </ChoiceGroup>
    </>
  );

  // ── Render ───────────────────────────────────────────────────────────

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <PageHeader
        actions={
          step !== "phone" && step !== "done" ? (
            <Btn
              size="sm"
              startContent={<RotateCcw size={14} />}
              tone="ghost"
              onPress={resetAll}
            >
              {t("clientBooking.restart")}
            </Btn>
          ) : undefined
        }
        subtitle={STEP_TITLES[step]}
        title="Запись клиента"
      />

      <StepIndicator
        current={STAGE_OF[step]}
        label={t("clientBooking.stepsLabel")}
        steps={[
          t("clientBooking.stepPhone"),
          t("clientBooking.stepClient"),
          t("clientBooking.stepBooking"),
          t("clientBooking.stepDone"),
        ]}
      />

      {/* PHONE */}
      {step === "phone" && (
        <Panel
          icon={<Phone size={16} />}
          iconTone="brand"
          title={<Wrap>Введите номер телефона клиента</Wrap>}
        >
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              handlePhoneSubmit();
            }}
          >
            <Input
              classNames={FIELD_CLASSES}
              description={t("clientBooking.phoneHint")}
              inputMode="tel"
              label={t("clientBooking.phoneLabel")}
              labelPlacement="outside"
              placeholder="+996 700 000 000"
              size="lg"
              type="tel"
              value={phone}
              variant="bordered"
              onValueChange={(v) => setPhone(normalizePhone(v))}
            />
            <PanelFooter>
              <span className="hidden sm:block" />
              <Btn
                className="w-full sm:w-auto"
                endContent={
                  !lookupPending && (
                    <AccentIcon>
                      <ArrowRight size={14} />
                    </AccentIcon>
                  )
                }
                isLoading={lookupPending}
                tone="dark"
                type="submit"
              >
                Продолжить
              </Btn>
            </PanelFooter>
          </form>
        </Panel>
      )}

      {/* REGISTER */}
      {step === "register" && (
        <Panel
          icon={<UserPlus size={16} />}
          iconTone="brand"
          subtitle={formatPhonePretty(phone)}
          title={<Wrap>Данные нового клиента</Wrap>}
        >
          <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
            <Input
              className="sm:col-span-2"
              classNames={FIELD_CLASSES}
              label="ФИО"
              labelPlacement="outside"
              placeholder="Имя клиента"
              value={newUser.full_name}
              variant="bordered"
              onValueChange={(v) => setNewUser((u) => ({ ...u, full_name: v }))}
            />
            <Input
              autoComplete="new-password"
              classNames={FIELD_CLASSES}
              label="Пароль (минимум 6 символов)"
              labelPlacement="outside"
              placeholder="••••••"
              type="password"
              value={newUser.password}
              variant="bordered"
              onValueChange={(v) => setNewUser((u) => ({ ...u, password: v }))}
            />
            <Input
              classNames={FIELD_CLASSES}
              inputMode="numeric"
              label="Возраст"
              labelPlacement="outside"
              placeholder="7"
              type="number"
              value={newUser.age}
              variant="bordered"
              onValueChange={(v) => setNewUser((u) => ({ ...u, age: v }))}
            />
            <ChoiceGroup legend="Пол">
              <Segmented<"Male" | "Female">
                className="w-fit"
                options={[
                  { key: "Male", label: "Мужской" },
                  { key: "Female", label: "Женский" },
                ]}
                value={newUser.gender}
                onChange={(gender) => setNewUser((u) => ({ ...u, gender }))}
              />
            </ChoiceGroup>
            <div className="flex items-end pb-1">
              <Checkbox
                color="primary"
                isSelected={newUser.is_child}
                onValueChange={(is_child) =>
                  setNewUser((u) => ({ ...u, is_child }))
                }
              >
                <span className="text-sm text-gray-700">Учётка ребёнка</span>
              </Checkbox>
            </div>
          </div>
          <PanelFooter>
            {backButton(() => setStep("phone"))}
            <Btn
              className="w-full sm:w-auto"
              endContent={
                !register.isPending && (
                  <AccentIcon>
                    <ArrowRight size={14} />
                  </AccentIcon>
                )
              }
              isLoading={register.isPending}
              tone="dark"
              onPress={handleRegister}
            >
              Создать клиента
            </Btn>
          </PanelFooter>
        </Panel>
      )}

      {/* EXISTING — balance + choice */}
      {step === "existing" && (
        <Panel>
          <div className="flex flex-col gap-6">
            <div className="flex items-center gap-4">
              <UserAvatar
                className="ring-4 ring-brand-50"
                name={clientName}
                size="lg"
                src={foundStudent?.avatar}
              />
              <div className="min-w-0 flex-1">
                <div className="truncate text-lg font-semibold text-ink">
                  {clientName}
                </div>
                <div className="truncate text-sm text-gray-500 tabular-nums">
                  {clientPhone}
                </div>
              </div>
              <StatusBadge className="hidden sm:inline-flex" tone="brand">
                Клиент найден
              </StatusBadge>
            </div>

            <div className="flex flex-col gap-3">
              <SectionLabel>Баланс</SectionLabel>
              {balanceLoading ? (
                <div className="flex justify-center py-4">
                  <Spinner color="primary" size="sm" />
                </div>
              ) : balance.length === 0 ? (
                <GroupNote>У клиента ещё нет тарифов</GroupNote>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {balance.map((ut) => (
                    <div
                      key={ut.id}
                      className="flex flex-col gap-2.5 rounded-2xl border border-black/[0.06] bg-gray-50/50 p-4"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="min-w-0 truncate text-sm font-medium text-ink">
                          {ut.tariff_name ?? `Тариф #${ut.tariff}`}
                        </span>
                        <span className="shrink-0 text-sm text-gray-500 tabular-nums">
                          осталось{" "}
                          <span className="font-semibold text-ink">
                            {ut.lessons_left}
                          </span>
                          /{ut.lessons_total}
                        </span>
                      </div>
                      <Progress
                        aria-label={ut.tariff_name ?? `Тариф #${ut.tariff}`}
                        color="primary"
                        size="sm"
                        value={
                          ut.lessons_total
                            ? (ut.lessons_left / ut.lessons_total) * 100
                            : 0
                        }
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-col gap-3">
              <SectionLabel>{t("clientBooking.whatNext")}</SectionLabel>
              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  className="group flex items-start gap-3 rounded-2xl border border-black/[0.08] bg-white p-4 text-left transition-all hover:border-brand-500 hover:shadow-card-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 disabled:pointer-events-none disabled:opacity-50"
                  disabled={availableTariffs.length === 0}
                  type="button"
                  onClick={() => {
                    resetSelections();
                    if (availableTariffs.length === 1) {
                      setUserTariffId(availableTariffs[0].id);
                    }
                    setStep("balance_book");
                  }}
                >
                  <IconTile tone="brand">
                    <Wallet size={18} />
                  </IconTile>
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium text-ink">
                      Записать из текущего тарифа
                    </span>
                    <span className="mt-0.5 block text-xs text-gray-500">
                      {availableTariffs.length === 0
                        ? t("clientBooking.noLessonsLeft")
                        : t("clientBooking.fromBalanceHint")}
                    </span>
                  </span>
                  <ArrowRight
                    className="mt-1 shrink-0 text-gray-300 transition-colors group-hover:text-brand-500"
                    size={16}
                  />
                </button>
                <button
                  className="group flex items-start gap-3 rounded-2xl border border-black/[0.08] bg-white p-4 text-left transition-all hover:border-brand-500 hover:shadow-card-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                  type="button"
                  onClick={() => {
                    resetSelections();
                    setStep("tariff");
                  }}
                >
                  <IconTile tone="sky">
                    <Plus size={18} />
                  </IconTile>
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium text-ink">
                      Новый тариф
                    </span>
                    <span className="mt-0.5 block text-xs text-gray-500">
                      {t("clientBooking.newTariffHint")}
                    </span>
                  </span>
                  <ArrowRight
                    className="mt-1 shrink-0 text-gray-300 transition-colors group-hover:text-brand-500"
                    size={16}
                  />
                </button>
              </div>
            </div>
          </div>
          <PanelFooter>{backButton(() => setStep("phone"))}</PanelFooter>
        </Panel>
      )}

      {/* TARIFF + payment */}
      {step === "tariff" && (
        <Panel
          icon={<Wallet size={16} />}
          iconTone="brand"
          subtitle={[clientName, clientPhone].filter(Boolean).join(" · ")}
          title={<Wrap>Выбор тарифа и оплата</Wrap>}
        >
          <div className="flex flex-col gap-7">
            <ChoiceGroup legend="Тариф">
              {tariffsLoading ? (
                <GroupNote>Загрузка…</GroupNote>
              ) : tariffsArr.length === 0 ? (
                <GroupNote>{t("clientBooking.noTariffs")}</GroupNote>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {tariffsArr.map((tr) => (
                    <ChoiceCard
                      key={tr.id}
                      selected={selectedTariff === tr.id}
                      onSelect={() => setSelectedTariff(tr.id)}
                    >
                      <span className="flex h-full flex-col gap-3">
                        <span className="min-w-0 pr-7">
                          <span className="block font-semibold text-ink">
                            {tr.name}
                          </span>
                          {tr.description && (
                            <span className="mt-0.5 line-clamp-2 text-xs text-gray-500">
                              {tr.description}
                            </span>
                          )}
                        </span>
                        <span className="mt-auto flex items-end justify-between gap-2">
                          <StatusBadge dot={false} tone="gray">
                            <BookOpen size={12} />
                            {tr.lesson_count} зан.
                          </StatusBadge>
                          <span className="text-lg font-bold leading-none text-ink tabular-nums">
                            {tr.price}
                            <span className="ml-1 text-xs font-medium text-gray-500">
                              сом
                            </span>
                          </span>
                        </span>
                      </span>
                    </ChoiceCard>
                  ))}
                </div>
              )}
            </ChoiceGroup>

            {renderBookingFormFields()}
          </div>

          <PanelFooter>
            {foundStudent ? (
              backButton(() => setStep("existing"))
            ) : (
              <span className="hidden sm:block" />
            )}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              {chosenTariff && (
                <span className="text-sm text-gray-500 sm:text-right">
                  {t("clientBooking.total")}{" "}
                  <span className="font-semibold text-ink tabular-nums">
                    {chosenTariff.price} сом
                  </span>
                </span>
              )}
              <Btn
                className="w-full sm:w-auto"
                isDisabled={
                  !selectedTariff ||
                  !specialistId ||
                  !slotId ||
                  (isOffline && !branchId)
                }
                isLoading={createPayment.isPending || confirmPayment.isPending}
                startContent={
                  !(createPayment.isPending || confirmPayment.isPending) && (
                    <Check size={16} />
                  )
                }
                tone="brand"
                onPress={handleConfirmTariff}
              >
                Оплатить и записать
              </Btn>
            </div>
          </PanelFooter>
        </Panel>
      )}

      {/* BALANCE_BOOK */}
      {step === "balance_book" && (
        <Panel
          icon={<Wallet size={16} />}
          iconTone="brand"
          subtitle={[clientName, clientPhone].filter(Boolean).join(" · ")}
          title={<Wrap>Запись из баланса</Wrap>}
        >
          <div className="flex flex-col gap-7">
            <ChoiceGroup legend="Списать с тарифа">
              <div className="grid gap-3 sm:grid-cols-2">
                {availableTariffs.map((ut) => (
                  <ChoiceCard
                    key={ut.id}
                    selected={userTariffId === ut.id}
                    onSelect={() => setUserTariffId(ut.id)}
                  >
                    <span className="flex flex-col gap-2.5">
                      <span className="min-w-0 pr-7">
                        <span className="block truncate font-semibold text-ink">
                          {ut.tariff_name ?? `Тариф #${ut.tariff}`}
                        </span>
                        <span className="block text-xs text-gray-500 tabular-nums">
                          осталось {ut.lessons_left}
                          {ut.lessons_total ? ` / ${ut.lessons_total}` : ""}
                        </span>
                      </span>
                      <Progress
                        aria-label={ut.tariff_name ?? `Тариф #${ut.tariff}`}
                        color="primary"
                        size="sm"
                        value={
                          ut.lessons_total
                            ? (ut.lessons_left / ut.lessons_total) * 100
                            : 0
                        }
                      />
                    </span>
                  </ChoiceCard>
                ))}
              </div>
            </ChoiceGroup>

            {renderBookingFormFields()}
          </div>

          <PanelFooter>
            {foundStudent ? (
              backButton(() => setStep("existing"))
            ) : (
              <span className="hidden sm:block" />
            )}
            <Btn
              className="w-full sm:w-auto"
              isDisabled={
                !userTariffId ||
                !specialistId ||
                !slotId ||
                (isOffline && !branchId)
              }
              isLoading={createLesson.isPending}
              startContent={!createLesson.isPending && <Check size={16} />}
              tone="brand"
              onPress={handleBookFromBalance}
            >
              Записать
            </Btn>
          </PanelFooter>
        </Panel>
      )}

      {/* DONE */}
      {step === "done" && result && (
        <Panel>
          <div className="flex animate-fade-up flex-col items-center gap-6 px-1 py-6 text-center sm:py-10">
            <div className="relative">
              <span
                aria-hidden
                className="absolute inset-0 -m-4 rounded-full bg-brand-100/60 blur-lg"
              />
              <span className="relative flex h-20 w-20 items-center justify-center rounded-full bg-brand-50 ring-8 ring-brand-50/60">
                <CheckCircle2 className="text-brand-500" size={44} />
              </span>
            </div>

            <div className="flex flex-col gap-1.5">
              <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
                {result.message}
              </h2>
              {clientName && (
                <p className="text-sm text-gray-500">
                  {t("clientBooking.doneFor", { name: clientName })}
                </p>
              )}
            </div>

            {(result.lessonName ||
              result.startTime ||
              result.endTime ||
              result.branchName) && (
              <ul className="flex w-full max-w-sm flex-col divide-y divide-black/[0.05] rounded-2xl border border-black/[0.06] bg-gray-50/60 text-left text-sm">
                {result.lessonName && (
                  <li className="flex items-center gap-3 px-4 py-3">
                    <BookOpen className="shrink-0 text-gray-400" size={16} />
                    <span className="min-w-0 truncate text-ink">
                      {result.lessonName}
                    </span>
                  </li>
                )}
                {(result.startTime || result.endTime) && (
                  <li className="flex items-center gap-3 px-4 py-3">
                    <CalendarClock
                      className="shrink-0 text-gray-400"
                      size={16}
                    />
                    <span className="text-ink tabular-nums">
                      {formatSlot(
                        result.startTime ?? null,
                        result.endTime ?? null,
                      )}
                    </span>
                  </li>
                )}
                {result.branchName && (
                  <li className="flex items-center gap-3 px-4 py-3">
                    <MapPin className="shrink-0 text-gray-400" size={16} />
                    <span className="min-w-0 truncate text-ink">
                      Филиал: {result.branchName}
                    </span>
                  </li>
                )}
              </ul>
            )}

            <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
              {result.meetLink && (
                <Btn
                  as="a"
                  href={result.meetLink}
                  rel="noopener noreferrer"
                  startContent={<Video size={16} />}
                  target="_blank"
                  tone="brand"
                >
                  Открыть Google Meet
                </Btn>
              )}
              <Btn
                endContent={
                  <AccentIcon>
                    <Plus size={14} />
                  </AccentIcon>
                }
                tone="dark"
                onPress={resetAll}
              >
                Записать ещё одного
              </Btn>
            </div>
          </div>
        </Panel>
      )}
    </div>
  );
}
