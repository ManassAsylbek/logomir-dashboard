import React, { useEffect, useId, useState } from "react";
import { cn } from "@heroui/theme";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Building2,
  Check,
  Laptop,
  MapPin,
  PartyPopper,
} from "lucide-react";
import { useTranslation } from "react-i18next";

import { BookingPreset } from "./TariffModal";
import {
  FIELD_ERROR,
  FIELD_LABEL,
  INPUT,
  INPUT_INVALID,
  LandingModal,
  ModalHeader,
  OPTION,
  OPTION_IDLE,
  OPTION_SELECTED,
  btn,
} from "./landingUi";

import { useBranches } from "@/shared/services/branches/useBranches";
import { useCreateConsultation } from "@/shared/services/consultations/useCreateConsultation";
import {
  ConsultationFormat,
  CreateConsultationRequest,
} from "@/shared/api/consultations/types";
import {
  PHONE_COUNTRY_CODE,
  isValidPhone,
  normalizePhone,
} from "@/shared/lib/phone";

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Tariff + plan chosen in TariffModal; prepended to the request message */
  preset?: BookingPreset | null;
}

/** "Тариф: Речевой шаг · Месячный — 6 400 сом" */
const presetLine = (p: BookingPreset) =>
  `Тариф: ${p.tariffLabel} · ${p.planLabel} — ${p.price}`;

type Step = "format" | "branch" | "datetime" | "data" | "success";

const slideVariants = {
  enter: { opacity: 0, x: 40 },
  center: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -40 },
};

/** Local datetime → ISO 8601 with timezone offset (e.g. 2026-06-05T11:00:00+06:00) */
const toIsoWithOffset = (local: string): string => {
  if (!local) return "";
  const d = new Date(local);

  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  const tz = -d.getTimezoneOffset();
  const sign = tz >= 0 ? "+" : "-";
  const hh = pad(Math.floor(Math.abs(tz) / 60));
  const mm = pad(Math.abs(tz) % 60);

  return (
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` +
    `T${pad(d.getHours())}:${pad(d.getMinutes())}:00${sign}${hh}:${mm}`
  );
};

/** local datetime-input min value = now (rounded down to current minute) */
const nowLocalInputValue = (): string => {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` +
    `T${pad(d.getHours())}:${pad(d.getMinutes())}`
  );
};

type WizardStep = Exclude<Step, "success">;

/** Fallback (ru) labels; translations live under landing.booking.steps.* */
const STEP_LABEL_FALLBACK: Record<WizardStep, string> = {
  format: "Формат",
  branch: "Филиал",
  datetime: "Дата и время",
  data: "Контакты",
};

function StepIndicator({
  steps,
  current,
}: {
  steps: WizardStep[];
  current: WizardStep;
}) {
  const { t } = useTranslation();
  const index = Math.max(steps.indexOf(current), 0);

  return (
    <div className="mb-5">
      <div className="mb-2 flex items-center justify-between gap-3 text-xs font-semibold">
        <span className="uppercase tracking-wider text-[#15803d]">
          {t("landing.booking.stepOf", {
            current: index + 1,
            total: steps.length,
            defaultValue: "Шаг {{current}} из {{total}}",
          })}
        </span>
        <span className="truncate text-gray-500">
          {t(`landing.booking.steps.${current}`, STEP_LABEL_FALLBACK[current])}
        </span>
      </div>
      <div aria-hidden="true" className="flex gap-1.5">
        {steps.map((s, i) => (
          <span
            key={s}
            className={cn(
              "h-1.5 flex-1 rounded-full transition-colors duration-300",
              i <= index ? "bg-[#15803d]" : "bg-gray-200",
            )}
          />
        ))}
      </div>
    </div>
  );
}

export function BookingModal({ isOpen, onClose, preset }: BookingModalProps) {
  const uid = useId();
  const fieldId = (name: string) => `${uid}-${name}`;
  const titleId = fieldId("title");
  const [step, setStep] = useState<Step>("format");
  const [format, setFormat] = useState<ConsultationFormat | null>(null);
  const [branchId, setBranchId] = useState<number | null>(null);
  const [desiredLocal, setDesiredLocal] = useState("");
  const [form, setForm] = useState({
    parent_name: "",
    phone: PHONE_COUNTRY_CODE,
    child_name: "",
    child_age: "",
    message: "",
    website: "", // honeypot — must stay empty
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    data: branchesData,
    isLoading: branchesLoading,
    isError: branchesError,
  } = useBranches(undefined, { isPublic: true, enabled: isOpen });
  const branches = branchesData?.results ?? [];
  const create = useCreateConsultation();

  // Reset state as soon as the modal closes. (A delayed reset used to race
  // with a quick reopen and bring back the previous success screen.)
  useEffect(() => {
    if (isOpen) return;
    setStep("format");
    setFormat(null);
    setBranchId(null);
    setDesiredLocal("");
    setForm({
      parent_name: "",
      phone: PHONE_COUNTRY_CODE,
      child_name: "",
      child_age: "",
      message: "",
      website: "",
    });
    setFieldErrors({});
    setSubmitError(null);
  }, [isOpen]);

  const goNextFromFormat = () => {
    if (!format) return;
    setStep(format === "offline" ? "branch" : "datetime");
  };

  const goNextFromBranch = () => {
    const canSkip =
      branchesError || (!branchesLoading && branches.length === 0);

    if (!branchId && !canSkip) return;
    setStep("datetime");
  };

  const goNextFromDatetime = () => {
    if (!desiredLocal) return;
    if (new Date(desiredLocal) <= new Date()) {
      setFieldErrors({ desired_datetime: "Выберите будущее время" });

      return;
    }
    setFieldErrors({});
    setStep("data");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setFieldErrors({});

    const errs: Record<string, string> = {};

    if (form.parent_name.trim().length < 2) {
      errs.parent_name = "Минимум 2 символа";
    }
    if (!isValidPhone(form.phone)) {
      errs.phone = "Введите телефон в формате +996 XXX XXX XXX";
    }
    if (Object.keys(errs).length) {
      setFieldErrors(errs);

      return;
    }

    if (!format) return;

    const message = [preset ? presetLine(preset) : "", form.message.trim()]
      .filter(Boolean)
      .join("\n");

    const payload: CreateConsultationRequest = {
      format,
      full_name: form.parent_name.trim(),
      phone: form.phone.trim(),
      website: form.website,
      ...(branchId ? { branch: branchId } : {}),
      ...(desiredLocal
        ? { desired_datetime: toIsoWithOffset(desiredLocal) }
        : {}),
      ...(form.child_name.trim() ? { child_name: form.child_name.trim() } : {}),
      ...(form.child_age ? { child_age: Number(form.child_age) } : {}),
      ...(message ? { message } : {}),
    };

    create.mutate(payload, {
      onSuccess: () => setStep("success"),
      onError: (error: any) => {
        const status = error?.response?.status;
        const data = error?.response?.data;

        if (status === 429) {
          setSubmitError(
            "Слишком много заявок с этого устройства. Попробуйте позже.",
          );

          return;
        }
        if (status === 400 && data && typeof data === "object") {
          // Fields shown next to an input on this step; anything else
          // (branch, desired_datetime, format, …) goes into the common
          // error block so the visitor isn't stuck without an explanation.
          const inline = new Set(["parent_name", "phone"]);
          const next: Record<string, string> = {};
          const general: string[] = [];

          for (const [key, val] of Object.entries(data)) {
            const text = Array.isArray(val) ? String(val[0]) : String(val);
            const field = key === "full_name" ? "parent_name" : key;

            if (inline.has(field)) next[field] = text;
            else general.push(text);
          }
          setFieldErrors(next);
          if (general.length) setSubmitError(general.join(" "));

          return;
        }
        setSubmitError(
          data?.detail ?? "Не удалось отправить заявку. Попробуйте ещё раз.",
        );
      },
    });
  };

  const handleClose = () => {
    onClose();
  };

  // Online: format → datetime → data; offline adds the branch step.
  const wizardSteps: WizardStep[] =
    format === "offline"
      ? ["format", "branch", "datetime", "data"]
      : ["format", "datetime", "data"];
  const indicator =
    step === "success" ? null : (
      <StepIndicator current={step} steps={wizardSteps} />
    );
  const backBtn = btn("ghost", "md", "px-4 -ml-2");
  const nextBtn = btn("primary", "md", "min-w-36");

  return (
    <LandingModal isOpen={isOpen} labelledBy={titleId} onClose={handleClose}>
      <AnimatePresence initial={false} mode="wait">
        {/* Step 1: Format */}
        {step === "format" && (
          <motion.div
            key="format"
            animate="center"
            exit="exit"
            initial="enter"
            transition={{ duration: 0.25 }}
            variants={slideVariants}
          >
            <ModalHeader
              id={titleId}
              subtitle="Выберите формат"
              title="Запишитесь на консультацию в Logomir"
              top={indicator}
            />

            {preset && (
              <div className="mb-5 flex items-center justify-between gap-3 rounded-2xl bg-[#f0fdf4] px-4 py-3 ring-1 ring-[#15803d]/15">
                <p className="min-w-0 text-sm font-semibold text-ink">
                  {preset.tariffLabel} · {preset.planLabel}
                </p>
                <p className="shrink-0 text-sm font-bold text-[#15803d] tabular-nums">
                  {preset.price}
                </p>
              </div>
            )}

            <div className="mb-8 grid grid-cols-2 gap-3">
              {[
                { v: "online" as const, label: "Онлайн", Icon: Laptop },
                { v: "offline" as const, label: "Оффлайн", Icon: Building2 },
              ].map((opt) => {
                const selected = format === opt.v;

                return (
                  <button
                    key={opt.v}
                    aria-pressed={selected}
                    className={cn(
                      OPTION,
                      "flex flex-col items-center gap-3 px-3 py-5 text-center text-base font-semibold",
                      selected
                        ? cn(OPTION_SELECTED, "text-[#15803d]")
                        : cn(OPTION_IDLE, "text-gray-700"),
                    )}
                    type="button"
                    onClick={() => setFormat(opt.v)}
                  >
                    <span
                      className={cn(
                        "flex h-12 w-12 items-center justify-center rounded-2xl transition-colors",
                        selected
                          ? "bg-[#15803d] text-white"
                          : "bg-gray-100 text-gray-500",
                      )}
                    >
                      <opt.Icon aria-hidden="true" size={22} />
                    </span>
                    {opt.label}
                    {selected && (
                      <Check
                        aria-hidden="true"
                        className="absolute right-3 top-3 text-[#15803d]"
                        size={18}
                        strokeWidth={2.5}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex justify-end">
              <button
                className={nextBtn}
                disabled={!format}
                type="button"
                onClick={goNextFromFormat}
              >
                Далее 🐻
              </button>
            </div>
          </motion.div>
        )}

        {/* Step 2: Branch (only if offline) */}
        {step === "branch" && (
          <motion.div
            key="branch"
            animate="center"
            exit="exit"
            initial="enter"
            transition={{ duration: 0.25 }}
            variants={slideVariants}
          >
            <ModalHeader
              id={titleId}
              subtitle="Выберите филиал"
              title="Запишитесь на консультацию в Logomir"
              top={indicator}
            />

            <div className="-mx-1 mb-8 grid max-h-[300px] grid-cols-1 gap-2 overflow-auto px-1 py-1">
              {branchesLoading ? (
                <div className="space-y-2" role="status">
                  <span className="sr-only">Загружаем список филиалов…</span>
                  {[0, 1, 2].map((i) => (
                    <div
                      key={i}
                      aria-hidden="true"
                      className="h-[72px] rounded-2xl bg-gray-100 motion-safe:animate-pulse"
                    />
                  ))}
                </div>
              ) : branchesError || branches.length === 0 ? (
                <div className="rounded-2xl bg-amber-50 p-4 text-sm leading-relaxed text-amber-800 ring-1 ring-amber-200/60">
                  Не удалось загрузить филиалы. Продолжите без выбора — мы
                  подберём удобный филиал вместе с вами по телефону.
                </div>
              ) : (
                branches.map((b) => {
                  const selected = branchId === b.id;

                  return (
                    <button
                      key={b.id}
                      aria-pressed={selected}
                      className={cn(
                        OPTION,
                        "flex items-start gap-3 p-4",
                        selected ? OPTION_SELECTED : OPTION_IDLE,
                      )}
                      type="button"
                      onClick={() => setBranchId(b.id)}
                    >
                      <span
                        className={cn(
                          "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors",
                          selected
                            ? "bg-[#15803d] text-white"
                            : "bg-gray-100 text-gray-500",
                        )}
                      >
                        {selected ? (
                          <Check
                            aria-hidden="true"
                            size={18}
                            strokeWidth={2.5}
                          />
                        ) : (
                          <MapPin aria-hidden="true" size={18} />
                        )}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[15px] font-semibold text-ink">
                          {b.name ?? `Филиал #${b.id}`}
                        </span>
                        {b.city && (
                          <span className="block text-sm text-gray-500">
                            {b.city}
                          </span>
                        )}
                        {b.address && (
                          <span className="mt-0.5 block text-sm text-gray-500">
                            {b.address}
                          </span>
                        )}
                      </span>
                    </button>
                  );
                })
              )}
            </div>

            <div className="flex items-center justify-between gap-3">
              <button
                className={backBtn}
                type="button"
                onClick={() => setStep("format")}
              >
                <ArrowLeft aria-hidden="true" size={18} />
                Назад
              </button>
              <button
                className={nextBtn}
                disabled={
                  !branchId &&
                  !(
                    branchesError ||
                    (!branchesLoading && branches.length === 0)
                  )
                }
                type="button"
                onClick={goNextFromBranch}
              >
                Далее 🐻
              </button>
            </div>
          </motion.div>
        )}

        {/* Step 3: Datetime */}
        {step === "datetime" && (
          <motion.div
            key="datetime"
            animate="center"
            exit="exit"
            initial="enter"
            transition={{ duration: 0.25 }}
            variants={slideVariants}
          >
            <ModalHeader
              id={titleId}
              subtitle="Выберите желаемую дату и время. Точное время мы подтвердим звонком."
              title="Когда вам удобно?"
              top={indicator}
            />

            <input
              aria-describedby={
                fieldErrors.desired_datetime
                  ? fieldId("desired_datetime-error")
                  : undefined
              }
              aria-invalid={Boolean(fieldErrors.desired_datetime)}
              aria-labelledby={titleId}
              className={cn(
                INPUT,
                fieldErrors.desired_datetime && INPUT_INVALID,
              )}
              min={nowLocalInputValue()}
              type="datetime-local"
              value={desiredLocal}
              onChange={(e) => setDesiredLocal(e.target.value)}
            />
            {fieldErrors.desired_datetime && (
              <p className={FIELD_ERROR} id={fieldId("desired_datetime-error")}>
                {fieldErrors.desired_datetime}
              </p>
            )}

            <div className="mt-8 flex items-center justify-between gap-3">
              <button
                className={backBtn}
                type="button"
                onClick={() =>
                  setStep(format === "offline" ? "branch" : "format")
                }
              >
                <ArrowLeft aria-hidden="true" size={18} />
                Назад
              </button>
              <button
                className={nextBtn}
                disabled={!desiredLocal}
                type="button"
                onClick={goNextFromDatetime}
              >
                Далее 🐻
              </button>
            </div>
          </motion.div>
        )}

        {/* Step 4: Data */}
        {step === "data" && (
          <motion.div
            key="data"
            animate="center"
            exit="exit"
            initial="enter"
            transition={{ duration: 0.25 }}
            variants={slideVariants}
          >
            <ModalHeader
              id={titleId}
              subtitle="Мы перезвоним и подтвердим запись"
              title="Расскажите о себе"
              top={indicator}
            />

            <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    className={FIELD_LABEL}
                    htmlFor={fieldId("parent_name")}
                  >
                    Имя родителя <span className="text-rose-600">*</span>
                  </label>
                  <input
                    required
                    aria-describedby={
                      fieldErrors.parent_name
                        ? fieldId("parent_name-error")
                        : undefined
                    }
                    aria-invalid={Boolean(fieldErrors.parent_name)}
                    autoComplete="name"
                    className={cn(
                      INPUT,
                      fieldErrors.parent_name && INPUT_INVALID,
                    )}
                    id={fieldId("parent_name")}
                    placeholder="Имя родителя"
                    type="text"
                    value={form.parent_name}
                    onChange={(e) =>
                      setForm({ ...form, parent_name: e.target.value })
                    }
                  />
                  {fieldErrors.parent_name && (
                    <p
                      className={FIELD_ERROR}
                      id={fieldId("parent_name-error")}
                    >
                      {fieldErrors.parent_name}
                    </p>
                  )}
                </div>
                <div>
                  <label className={FIELD_LABEL} htmlFor={fieldId("phone")}>
                    Телефон <span className="text-rose-600">*</span>
                  </label>
                  <input
                    required
                    aria-describedby={
                      fieldErrors.phone ? fieldId("phone-error") : undefined
                    }
                    aria-invalid={Boolean(fieldErrors.phone)}
                    autoComplete="tel"
                    className={cn(INPUT, fieldErrors.phone && INPUT_INVALID)}
                    id={fieldId("phone")}
                    inputMode="tel"
                    placeholder="+996 700 000 000"
                    type="tel"
                    value={form.phone}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        phone: normalizePhone(e.target.value),
                      })
                    }
                    onFocus={(e) => {
                      if (!form.phone) {
                        setForm({ ...form, phone: PHONE_COUNTRY_CODE });
                      }
                      // put cursor at end
                      const v = e.currentTarget.value;

                      e.currentTarget.setSelectionRange(v.length, v.length);
                    }}
                  />
                  {fieldErrors.phone && (
                    <p className={FIELD_ERROR} id={fieldId("phone-error")}>
                      {fieldErrors.phone}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    className={FIELD_LABEL}
                    htmlFor={fieldId("child_name")}
                  >
                    Имя ребёнка
                  </label>
                  <input
                    className={INPUT}
                    id={fieldId("child_name")}
                    placeholder="Имя ребёнка"
                    type="text"
                    value={form.child_name}
                    onChange={(e) =>
                      setForm({ ...form, child_name: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className={FIELD_LABEL} htmlFor={fieldId("child_age")}>
                    Возраст
                  </label>
                  <input
                    className={INPUT}
                    id={fieldId("child_age")}
                    inputMode="numeric"
                    min={0}
                    placeholder="Возраст"
                    type="number"
                    value={form.child_age}
                    onChange={(e) =>
                      setForm({ ...form, child_age: e.target.value })
                    }
                  />
                </div>
              </div>

              <div>
                <label className={FIELD_LABEL} htmlFor={fieldId("message")}>
                  Комментарий
                </label>
                <textarea
                  className={cn(INPUT, "h-auto min-h-[88px] resize-none py-3")}
                  id={fieldId("message")}
                  placeholder="Например, «Хотим по звуку Р»"
                  rows={2}
                  value={form.message}
                  onChange={(e) =>
                    setForm({ ...form, message: e.target.value })
                  }
                />
              </div>

              {/* Honeypot — invisible to humans, bots fill it.
                  NOT display:none (some bots skip it then). */}
              <div
                aria-hidden="true"
                style={{
                  position: "absolute",
                  left: "-9999px",
                  width: 1,
                  height: 1,
                  overflow: "hidden",
                  opacity: 0,
                }}
              >
                <label htmlFor="website">Website</label>
                <input
                  autoComplete="off"
                  id="website"
                  name="website"
                  tabIndex={-1}
                  type="text"
                  value={form.website}
                  onChange={(e) =>
                    setForm({ ...form, website: e.target.value })
                  }
                />
              </div>

              {submitError && (
                <p
                  className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700 ring-1 ring-rose-200/70"
                  role="alert"
                >
                  {submitError}
                </p>
              )}

              <div className="mt-4 flex items-center justify-between gap-3">
                <button
                  className={backBtn}
                  type="button"
                  onClick={() => setStep("datetime")}
                >
                  <ArrowLeft aria-hidden="true" size={18} />
                  Назад
                </button>
                <button
                  className={nextBtn}
                  disabled={create.isPending}
                  type="submit"
                >
                  {create.isPending ? "Отправляем…" : "Записаться 🐻"}
                </button>
              </div>
            </form>
          </motion.div>
        )}

        {/* Step 5: Success */}
        {step === "success" && (
          <motion.div
            key="success"
            animate="center"
            className="pt-2 text-center"
            exit="exit"
            initial="enter"
            transition={{ duration: 0.25 }}
            variants={slideVariants}
          >
            <div className="mb-6 rounded-3xl bg-gradient-to-b from-[#CFF2E8] to-[#f0fdf4] px-6 py-8 ring-1 ring-[#15803d]/10">
              <span className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#15803d] text-white shadow-[0_10px_24px_-8px_rgba(21,128,61,0.6)]">
                <PartyPopper aria-hidden="true" size={28} />
              </span>
              <h2
                className="text-2xl font-bold leading-tight tracking-tight text-ink text-balance"
                id={titleId}
              >
                Спасибо!
                <br />
                Мы свяжемся с вами для подтверждения
              </h2>
              <p className="mx-auto mt-3 max-w-xs text-sm leading-relaxed text-gray-600">
                Сохраните наш номер, мы перезвоним в ближайшее время
              </p>
            </div>

            <button
              className={btn("primary", "md", "w-full sm:w-auto sm:min-w-40")}
              type="button"
              onClick={handleClose}
            >
              Закрыть
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </LandingModal>
  );
}
