import { cn } from "@heroui/theme";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, Eye, EyeOff, Info } from "lucide-react";
import React, { useEffect, useId, useRef, useState } from "react";
import { toast } from "react-hot-toast";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

import {
  readSocialError,
  SocialField,
  socialMessage,
} from "../../lib/socialErrors";

import { GoogleSignInButton } from "./GoogleSignInButton";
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

import {
  checkSmsCode,
  completeSocialSignup,
  sendLinkCode,
  sendSignupCode,
  signInWithGoogle,
} from "@/shared/api/auth/social";
import {
  PHONE_COUNTRY_CODE,
  displayPhone,
  isValidPhone,
  normalizePhone,
} from "@/shared/lib/phone";
import { getRouteLessons, getRouteMain } from "@/shared/const/router";
import { useAuth } from "@/shared/services/auth/useAuth";
import { completeLogin } from "@/shared/services/auth/completeLogin";

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

/**
 * login   — login/password form + "Sign in with Google"
 * profile — new Google user: parent's phone and child's details
 * otp     — SMS code: "verify" for an unconfirmed number, "link" to prove an
 *           existing client's number before linking Google to it
 * link    — the number belongs to a client with a password: password or SMS
 */
type Step =
  | { name: "login" }
  | { name: "profile" }
  | { name: "otp"; purpose: "verify" | "link" }
  | { name: "link" };

type Gender = "male" | "female";

const EMPTY_PROFILE = {
  phone: PHONE_COUNTRY_CODE,
  childName: "",
  age: "",
  gender: "" as Gender | "",
};

const RESEND_SECONDS = 60;

function ErrorNote({ children }: { children: React.ReactNode }) {
  return (
    <p
      className="flex items-start gap-2 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700"
      role="alert"
    >
      <Info aria-hidden="true" className="mt-0.5 shrink-0" size={16} />
      <span>{children}</span>
    </p>
  );
}

function Divider({ children }: { children: React.ReactNode }) {
  return (
    <div className="my-5 flex items-center gap-3 text-xs font-medium uppercase tracking-wide text-gray-400">
      <span aria-hidden="true" className="h-px flex-1 bg-gray-200" />
      {children}
      <span aria-hidden="true" className="h-px flex-1 bg-gray-200" />
    </div>
  );
}

export function LoginModal({ isOpen, onClose }: LoginModalProps) {
  const { t } = useTranslation();
  const uid = useId();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { mutate: login, isPending } = useAuth({ noRedirect: true });

  const [form, setForm] = useState({ username: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);

  // Google flow
  const [step, setStep] = useState<Step>({ name: "login" });
  const [signup, setSignup] = useState<{
    token: string;
    email?: string | null;
    name?: string | null;
  } | null>(null);
  const [profile, setProfile] = useState(EMPTY_PROFILE);
  const [errors, setErrors] = useState<Partial<Record<SocialField, string>>>(
    {},
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState<string | null>(null);
  const [linkPassword, setLinkPassword] = useState("");
  const [resendIn, setResendIn] = useState(0);
  // Answers that arrive after the modal was closed or reopened are dropped.
  const session = useRef(0);

  useEffect(() => {
    if (!isOpen) return;
    session.current += 1;
    setForm({ username: "", password: "" });
    setShowPassword(false);
    setStep({ name: "login" });
    setSignup(null);
    setProfile(EMPTY_PROFILE);
    setErrors({});
    setFormError(null);
    setBusy(false);
    setCode("");
    setCodeError(null);
    setLinkPassword("");
    setResendIn(0);
  }, [isOpen]);

  useEffect(() => {
    if (resendIn <= 0) return;
    const timer = window.setTimeout(() => setResendIn((s) => s - 1), 1000);

    return () => window.clearTimeout(timer);
  }, [resendIn]);

  const fieldId = (name: string) => `${uid}-${name}`;
  const tr = (key: string, fallback: string) => t(key, fallback);

  /* ─── Password login ──────────────────────────────────────────────── */

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login(
      { username: form.username, password: form.password },
      {
        onSuccess: () => {
          onClose();
          const role = localStorage.getItem("user_role");

          navigate(role === "student" ? getRouteLessons() : getRouteMain());
        },
      },
    );
  };

  /* ─── Google ──────────────────────────────────────────────────────── */

  const finish = async (access: string, refresh: string) => {
    const { home } = await completeLogin(queryClient, access, refresh);

    toast.success(t("auth.success"));
    onClose();
    navigate(home);
  };

  /** Runs a request for the current modal session; drops stale answers. */
  const run = async <T,>(request: () => Promise<T>): Promise<T | null> => {
    const id = session.current;

    setBusy(true);
    setFormError(null);
    try {
      const result = await request();

      return id === session.current ? result : null;
    } finally {
      if (id === session.current) setBusy(false);
    }
  };

  const handleCredential = async (credential: string) => {
    try {
      const res = await run(() => signInWithGoogle(credential));

      if (!res) return;
      if (res.data.status === "authenticated") {
        await finish(res.data.access, res.data.refresh);

        return;
      }
      setSignup({
        token: res.data.signup_token,
        email: res.data.prefill?.email,
        name: res.data.prefill?.name,
      });
      setProfile(EMPTY_PROFILE);
      setErrors({});
      setStep({ name: "profile" });
    } catch (error) {
      setFormError(socialMessage(readSocialError(error, tr), tr));
    }
  };

  const validateProfile = () => {
    const next: typeof errors = {};
    const age = Number(profile.age);

    if (!isValidPhone(profile.phone))
      next.username = t(
        "landing.google.phoneInvalid",
        "Введите телефон в формате +996 XXX XXX XXX",
      );
    if (!profile.childName.trim())
      next.full_name = t("landing.google.nameRequired", "Укажите имя ребёнка");
    if (profile.age === "" || !Number.isInteger(age) || age < 0 || age > 100)
      next.age = t("landing.google.ageInvalid", "Возраст — от 0 до 100");
    if (!profile.gender)
      next.gender = t("landing.google.genderRequired", "Выберите пол ребёнка");
    setErrors(next);

    return Object.keys(next).length === 0;
  };

  /** POST social/complete; `password` links Google to an existing client. */
  const submitProfile = async (password?: string) => {
    if (!signup) return;
    try {
      const res = await run(() =>
        completeSocialSignup({
          signup_token: signup.token,
          username: profile.phone,
          full_name: profile.childName.trim(),
          age: Number(profile.age),
          gender: profile.gender as Gender,
          ...(password ? { password } : {}),
        }),
      );

      if (res) await finish(res.data.access, res.data.refresh);
    } catch (error) {
      const outcome = readSocialError(error, tr);

      switch (outcome.kind) {
        case "otp_required":
          await sendCode("verify");
          break;
        case "can_link":
          setLinkPassword("");
          setStep({ name: "link" });
          break;
        case "restart":
          setSignup(null);
          setStep({ name: "login" });
          setFormError(outcome.message);
          break;
        case "fields":
          setErrors(outcome.errors);
          // A field error from the link or code step belongs to the form.
          if (!outcome.errors.password && step.name !== "profile") {
            setStep({ name: "profile" });
          }
          break;
        default:
          setFormError(outcome.message);
      }
    }
  };

  const sendCode = async (purpose: "verify" | "link") => {
    try {
      const res = await run(() =>
        purpose === "verify"
          ? sendSignupCode(profile.phone)
          : sendLinkCode(profile.phone),
      );

      if (!res) return;
      setCode("");
      setCodeError(null);
      setResendIn(RESEND_SECONDS);
      setStep({ name: "otp", purpose });
    } catch (error) {
      setFormError(socialMessage(readSocialError(error, tr), tr));
    }
  };

  const confirmCode = async () => {
    const value = code.trim();

    if (!/^\d{4,6}$/.test(value)) {
      setCodeError(t("landing.google.codeInvalid", "Введите код из SMS"));

      return;
    }
    try {
      const res = await run(() => checkSmsCode(profile.phone, value));

      if (!res) return;
    } catch (error) {
      const status = (error as { response?: { status?: number } })?.response
        ?.status;

      setCodeError(
        status === 400
          ? t("landing.google.codeWrong", "Неверный или устаревший код")
          : socialMessage(readSocialError(error, tr), tr),
      );

      return;
    }
    // Confirmed: repeat the same complete (valid for 5 minutes).
    await submitProfile();
  };

  /* ─── Render ──────────────────────────────────────────────────────── */

  const setProfileField = <K extends keyof typeof EMPTY_PROFILE>(
    key: K,
    value: (typeof EMPTY_PROFILE)[K],
    errorKey: SocialField,
  ) => {
    setProfile((p) => ({ ...p, [key]: value }));
    if (errors[errorKey]) setErrors((e) => ({ ...e, [errorKey]: undefined }));
  };

  const backButton = (to: Step) => (
    <button
      className={btn("ghost", "md", "px-4")}
      disabled={busy}
      type="button"
      onClick={() => {
        setFormError(null);
        setCodeError(null);
        if (to.name === "login") setSignup(null);
        setStep(to);
      }}
    >
      <ArrowLeft aria-hidden="true" size={18} />
      {t("landing.google.back", "Назад")}
    </button>
  );

  const renderLogin = () => (
    <>
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-[22px] bg-pastel-cyan">
        <img
          alt=""
          aria-hidden="true"
          className="h-12 w-12"
          src="/logo-dolphin.png"
        />
      </div>
      <ModalHeader
        id={`${uid}-title`}
        subtitle={t("landing.login.subtitle", "Введите ваши данные для входа")}
        title={t("landing.login.title", "Войдите в Logomir")}
      />
      <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        <div>
          <label className={FIELD_LABEL} htmlFor={fieldId("username")}>
            {t("landing.login.username", "Логин")}
          </label>
          <input
            required
            autoCapitalize="none"
            autoComplete="username"
            className={INPUT}
            id={fieldId("username")}
            placeholder={t(
              "landing.login.usernamePlaceholder",
              "Введите логин",
            )}
            spellCheck={false}
            type="text"
            value={form.username}
            onChange={(e) => setForm({ ...form, username: e.target.value })}
          />
        </div>
        <div>
          <label className={FIELD_LABEL} htmlFor={fieldId("password")}>
            {t("landing.login.password", "Пароль")}
          </label>
          <div className="relative">
            <input
              required
              autoComplete="current-password"
              className={`${INPUT} pr-12`}
              id={fieldId("password")}
              placeholder={t(
                "landing.login.passwordPlaceholder",
                "Введите пароль",
              )}
              type={showPassword ? "text" : "password"}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
            <button
              aria-label={
                showPassword
                  ? t("landing.login.hidePassword", "Скрыть пароль")
                  : t("landing.login.showPassword", "Показать пароль")
              }
              aria-pressed={showPassword}
              className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-xl text-gray-400 transition-colors outline-none hover:bg-gray-100 hover:text-gray-600 focus-visible:ring-2 focus-visible:ring-brand-500"
              type="button"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? (
                <EyeOff aria-hidden="true" size={18} />
              ) : (
                <Eye aria-hidden="true" size={18} />
              )}
            </button>
          </div>
        </div>
        <button
          className={btn("primary", "md", "mt-2 w-full")}
          disabled={isPending || busy}
          type="submit"
        >
          {isPending ? (
            t("landing.login.submitting", "Входим...")
          ) : (
            <>
              {t("landing.login.submit", "Войти")}
              <ArrowRight aria-hidden="true" size={18} />
            </>
          )}
        </button>
      </form>

      <Divider>{t("landing.google.or", "или")}</Divider>

      <div className="flex flex-col gap-3">
        {formError && <ErrorNote>{formError}</ErrorNote>}
        <GoogleSignInButton
          disabled={busy || isPending}
          onCredential={handleCredential}
        />
        <p className="text-center text-xs leading-relaxed text-gray-500">
          {busy
            ? t("landing.google.signingIn", "Входим через Google…")
            : t(
                "landing.google.clientsOnly",
                "Для родителей и учеников. Сотрудники входят по логину и паролю",
              )}
        </p>
      </div>
    </>
  );

  const renderProfile = () => (
    <>
      <ModalHeader
        id={`${uid}-title`}
        subtitle={
          signup?.email
            ? t("landing.google.profileSubtitleEmail", {
                defaultValue:
                  "Аккаунт Google {{email}}. Осталось указать телефон и данные ребёнка",
                email: signup.email,
              })
            : t(
                "landing.google.profileSubtitle",
                "Осталось указать телефон и данные ребёнка",
              )
        }
        title={
          signup?.name
            ? t("landing.google.profileTitleName", {
                defaultValue: "{{name}}, завершите регистрацию",
                name: signup.name,
              })
            : t("landing.google.profileTitle", "Завершите регистрацию")
        }
      />
      <form
        noValidate
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (validateProfile()) submitProfile();
        }}
      >
        <div>
          <label className={FIELD_LABEL} htmlFor={fieldId("phone")}>
            {t("landing.google.phone", "Телефон родителя")}
          </label>
          <input
            aria-describedby={
              errors.username ? fieldId("phone-error") : fieldId("phone-hint")
            }
            aria-invalid={Boolean(errors.username)}
            autoComplete="tel"
            className={cn(INPUT, errors.username && INPUT_INVALID)}
            id={fieldId("phone")}
            inputMode="tel"
            placeholder="+996 700 000 000"
            type="tel"
            value={profile.phone}
            onChange={(e) =>
              setProfileField(
                "phone",
                normalizePhone(e.target.value),
                "username",
              )
            }
          />
          {errors.username ? (
            <p className={FIELD_ERROR} id={fieldId("phone-error")}>
              {errors.username}
            </p>
          ) : (
            <p
              className="mt-1.5 text-xs text-gray-500"
              id={fieldId("phone-hint")}
            >
              {t(
                "landing.google.phoneHint",
                "Номер Кыргызстана. По нему центр свяжется с вами",
              )}
            </p>
          )}
        </div>
        <div>
          <label className={FIELD_LABEL} htmlFor={fieldId("child")}>
            {t("landing.google.childName", "Имя ребёнка")}
          </label>
          <input
            aria-describedby={
              errors.full_name ? fieldId("child-error") : undefined
            }
            aria-invalid={Boolean(errors.full_name)}
            autoComplete="off"
            className={cn(INPUT, errors.full_name && INPUT_INVALID)}
            id={fieldId("child")}
            placeholder={t("landing.google.childNamePlaceholder", "Эмир")}
            value={profile.childName}
            onChange={(e) =>
              setProfileField("childName", e.target.value, "full_name")
            }
          />
          {errors.full_name && (
            <p className={FIELD_ERROR} id={fieldId("child-error")}>
              {errors.full_name}
            </p>
          )}
        </div>
        <div className="grid grid-cols-[minmax(0,7rem)_1fr] gap-3">
          <div>
            <label className={FIELD_LABEL} htmlFor={fieldId("age")}>
              {t("landing.google.age", "Возраст")}
            </label>
            <input
              aria-describedby={errors.age ? fieldId("age-error") : undefined}
              aria-invalid={Boolean(errors.age)}
              className={cn(INPUT, errors.age && INPUT_INVALID)}
              id={fieldId("age")}
              inputMode="numeric"
              max={100}
              min={0}
              placeholder="5"
              type="number"
              value={profile.age}
              onChange={(e) =>
                setProfileField("age", e.target.value.slice(0, 3), "age")
              }
            />
          </div>
          <fieldset>
            <legend className={FIELD_LABEL}>
              {t("landing.google.gender", "Пол ребёнка")}
            </legend>
            <div className="grid grid-cols-2 gap-2">
              {(["male", "female"] as const).map((g) => {
                const selected = profile.gender === g;

                return (
                  <button
                    key={g}
                    aria-pressed={selected}
                    className={cn(
                      OPTION,
                      "h-12 text-center text-sm font-semibold",
                      selected
                        ? cn(OPTION_SELECTED, "text-brand-500")
                        : cn(
                            OPTION_IDLE,
                            "text-gray-700",
                            errors.gender && "border-rose-300",
                          ),
                    )}
                    type="button"
                    onClick={() => setProfileField("gender", g, "gender")}
                  >
                    {g === "male"
                      ? t("landing.google.boy", "Мальчик")
                      : t("landing.google.girl", "Девочка")}
                  </button>
                );
              })}
            </div>
          </fieldset>
        </div>
        {(errors.age || errors.gender) && (
          <p className={cn(FIELD_ERROR, "-mt-2")} id={fieldId("age-error")}>
            {[errors.age, errors.gender].filter(Boolean).join(". ")}
          </p>
        )}

        {formError && <ErrorNote>{formError}</ErrorNote>}

        <div className="mt-2 flex items-center justify-between gap-3">
          {backButton({ name: "login" })}
          <button
            className={btn("primary", "md", "flex-1 sm:flex-none")}
            disabled={busy}
            type="submit"
          >
            {busy
              ? t("landing.google.saving", "Сохраняем…")
              : t("landing.google.continue", "Продолжить")}
            {!busy && <ArrowRight aria-hidden="true" size={18} />}
          </button>
        </div>
      </form>
    </>
  );

  const renderOtp = (purpose: "verify" | "link") => (
    <>
      <ModalHeader
        id={`${uid}-title`}
        subtitle={t("landing.google.codeSent", {
          defaultValue: "Мы отправили код на {{phone}}",
          phone: displayPhone(profile.phone),
        })}
        title={t("landing.google.codeTitle", "Введите код из SMS")}
      />
      <form
        noValidate
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          confirmCode();
        }}
      >
        {purpose === "verify" && (
          <p className="rounded-2xl bg-brand-50 px-4 py-3 text-sm leading-relaxed text-brand-600">
            {t(
              "landing.google.verifyHint",
              "Этот номер уже использовали. Уже регистрировались с ним через Google или Apple? Войдите тем же способом",
            )}
          </p>
        )}
        <div>
          <label className={FIELD_LABEL} htmlFor={fieldId("code")}>
            {t("landing.google.code", "Код")}
          </label>
          <input
            aria-describedby={codeError ? fieldId("code-error") : undefined}
            aria-invalid={Boolean(codeError)}
            autoComplete="one-time-code"
            className={cn(
              INPUT,
              "text-center text-xl font-semibold tracking-[0.4em] tabular-nums",
              codeError && INPUT_INVALID,
            )}
            id={fieldId("code")}
            inputMode="numeric"
            maxLength={6}
            placeholder="••••"
            value={code}
            onChange={(e) => {
              setCode(e.target.value.replace(/\D/g, "").slice(0, 6));
              setCodeError(null);
            }}
          />
          {codeError && (
            <p className={FIELD_ERROR} id={fieldId("code-error")}>
              {codeError}
            </p>
          )}
        </div>
        <button
          className="self-start text-sm font-medium text-brand-500 underline-offset-4 outline-none hover:underline focus-visible:underline disabled:text-gray-400 disabled:no-underline"
          disabled={busy || resendIn > 0}
          type="button"
          onClick={() => sendCode(purpose)}
        >
          {resendIn > 0
            ? t("landing.google.resendIn", {
                defaultValue: "Отправить код ещё раз через {{seconds}} с",
                seconds: resendIn,
              })
            : t("landing.google.resend", "Отправить код ещё раз")}
        </button>

        {formError && <ErrorNote>{formError}</ErrorNote>}

        <div className="mt-2 flex items-center justify-between gap-3">
          {backButton(
            purpose === "link" ? { name: "link" } : { name: "profile" },
          )}
          <button
            className={btn("primary", "md", "flex-1 sm:flex-none")}
            disabled={busy}
            type="submit"
          >
            {busy
              ? t("landing.google.checking", "Проверяем…")
              : t("landing.google.confirm", "Подтвердить")}
          </button>
        </div>
      </form>
    </>
  );

  const renderLink = () => (
    <>
      <ModalHeader
        id={`${uid}-title`}
        subtitle={t("landing.google.linkSubtitle", {
          defaultValue:
            "Номер {{phone}} уже есть в Logomir. Подтвердите, что это ваш аккаунт, и Google привяжется к нему",
          phone: displayPhone(profile.phone),
        })}
        title={t("landing.google.linkTitle", "У вас уже есть аккаунт")}
      />
      <form
        noValidate
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (!linkPassword) {
            setErrors({
              password: t("landing.google.passwordRequired", "Введите пароль"),
            });

            return;
          }
          submitProfile(linkPassword);
        }}
      >
        <div>
          <label className={FIELD_LABEL} htmlFor={fieldId("link-password")}>
            {t("landing.google.linkPassword", "Пароль от аккаунта")}
          </label>
          <input
            aria-describedby={
              errors.password ? fieldId("link-password-error") : undefined
            }
            aria-invalid={Boolean(errors.password)}
            autoComplete="current-password"
            className={cn(INPUT, errors.password && INPUT_INVALID)}
            id={fieldId("link-password")}
            placeholder={t(
              "landing.login.passwordPlaceholder",
              "Введите пароль",
            )}
            type="password"
            value={linkPassword}
            onChange={(e) => {
              setLinkPassword(e.target.value);
              if (errors.password)
                setErrors((x) => ({ ...x, password: undefined }));
            }}
          />
          {errors.password && (
            <p className={FIELD_ERROR} id={fieldId("link-password-error")}>
              {errors.password}
            </p>
          )}
        </div>
        <button
          className={btn("primary", "md", "w-full")}
          disabled={busy}
          type="submit"
        >
          {t("landing.google.linkSubmit", "Войти и привязать Google")}
        </button>
      </form>

      <Divider>{t("landing.google.or", "или")}</Divider>

      <button
        className={btn("secondary", "md", "w-full")}
        disabled={busy}
        type="button"
        onClick={() => sendCode("link")}
      >
        {t("landing.google.linkBySms", "Подтвердить по SMS")}
      </button>

      {formError && (
        <div className="mt-4">
          <ErrorNote>{formError}</ErrorNote>
        </div>
      )}

      <div className="mt-4">{backButton({ name: "profile" })}</div>
    </>
  );

  return (
    <LandingModal
      isOpen={isOpen}
      labelledBy={`${uid}-title`}
      size="sm"
      onClose={onClose}
    >
      {step.name === "login" && renderLogin()}
      {step.name === "profile" && renderProfile()}
      {step.name === "otp" && renderOtp(step.purpose)}
      {step.name === "link" && renderLink()}
    </LandingModal>
  );
}
