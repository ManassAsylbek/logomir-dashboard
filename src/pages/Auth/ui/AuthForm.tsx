import { Input } from "@heroui/input";
import {
  ArrowRight,
  CalendarCheck,
  Eye,
  EyeOff,
  Users,
  Wallet,
} from "lucide-react";
import { useState } from "react";
import { Controller, SubmitHandler, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { useAuth } from "@/shared/services/auth/useAuth";
import { AccentIcon, Btn, SURFACE } from "@/shared/ui/kit";

export interface IAuthForm {
  username: string;
  password: string;
}

const FIELD_CLASSES = {
  label: "text-sm font-medium text-gray-700",
  inputWrapper:
    "bg-white border-black/10 data-[hover=true]:border-black/20 group-data-[focus=true]:border-brand-500",
};

const BrandLogo = ({ className = "" }: { className?: string }) => (
  <span
    className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-mint-light ${className}`}
  >
    <img
      alt="Логомир"
      className="h-10 w-10 object-contain"
      height={40}
      src="/logo-dolphin.png"
      width={40}
    />
  </span>
);

const AuthForm = () => {
  const { t } = useTranslation();
  const [isVisible, setIsVisible] = useState(false);
  const toggleVisibility = () => setIsVisible(!isVisible);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<IAuthForm>();

  const { mutate, isPending } = useAuth();

  const onSubmit: SubmitHandler<IAuthForm> = (data) => {
    mutate(data);
  };

  const features = [
    { icon: <CalendarCheck size={18} />, text: t("auth.featureSchedule") },
    { icon: <Users size={18} />, text: t("auth.featureClients") },
    { icon: <Wallet size={18} />, text: t("auth.featurePayments") },
  ];

  return (
    <div className="flex min-h-screen bg-canvas">
      {/* Brand side — desktop only */}
      <aside className="relative hidden w-[44%] max-w-[620px] flex-col justify-between overflow-hidden bg-ink p-10 text-white lg:flex xl:p-14">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-brand-500/25 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-brand-400/10 blur-3xl"
        />

        <div className="relative flex items-center gap-3">
          <BrandLogo />
          <div>
            <div className="text-lg font-semibold leading-tight">Логомир</div>
            <div className="text-sm text-white/50">{t("nav.adminPanel")}</div>
          </div>
        </div>

        <div className="relative flex flex-col gap-8">
          <div className="flex flex-col gap-3">
            <h2 className="text-[34px] font-bold leading-tight tracking-tight">
              {t("auth.brandTitle")}
            </h2>
            <p className="max-w-sm text-[15px] text-white/60">
              {t("auth.brandText")}
            </p>
          </div>
          <ul className="flex flex-col gap-3">
            {features.map((f) => (
              <li key={f.text} className="flex items-center gap-3 text-sm">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.08] text-brand-300">
                  {f.icon}
                </span>
                <span className="text-white/80">{f.text}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative text-xs text-white/40">
          © {new Date().getFullYear()} Логомир
        </div>
      </aside>

      {/* Form side */}
      <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-8">
        <div
          className={`${SURFACE} w-full max-w-[420px] animate-fade-up p-6 sm:p-9`}
        >
          <div className="mb-8 flex flex-col gap-5">
            <BrandLogo className="lg:hidden" />
            <div>
              <h1 className="text-[26px] font-bold leading-tight tracking-tight text-ink sm:text-[30px]">
                {t("auth.welcome")}
              </h1>
              <p className="mt-1.5 text-sm text-gray-500">
                {t("auth.subtitle")}
              </p>
            </div>
          </div>

          <form
            noValidate
            className="flex flex-col gap-5"
            onSubmit={handleSubmit(onSubmit)}
          >
            <Controller
              control={control}
              name="username"
              render={({ field }) => (
                <Input
                  label={t("auth.loginLabel")}
                  labelPlacement="outside"
                  {...field}
                  isRequired
                  autoComplete="username"
                  classNames={FIELD_CLASSES}
                  errorMessage={errors.username?.message}
                  isInvalid={!!errors.username?.message}
                  placeholder={t("auth.enterEmail")}
                  radius="lg"
                  size="lg"
                  variant="bordered"
                />
              )}
              rules={{
                required: t("auth.required"),
              }}
            />

            <Controller
              control={control}
              name="password"
              render={({ field }) => (
                <Input
                  label={t("auth.password")}
                  labelPlacement="outside"
                  {...field}
                  isRequired
                  autoComplete="current-password"
                  classNames={FIELD_CLASSES}
                  endContent={
                    <button
                      aria-label={
                        isVisible
                          ? t("auth.hidePassword")
                          : t("auth.showPassword")
                      }
                      aria-pressed={isVisible}
                      className="-mr-1 rounded-full p-1 text-gray-400 transition-colors hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                      type="button"
                      onClick={toggleVisibility}
                    >
                      {isVisible ? <Eye size={18} /> : <EyeOff size={18} />}
                    </button>
                  }
                  errorMessage={errors.password?.message}
                  isInvalid={!!errors.password?.message}
                  placeholder={t("auth.enterPassword")}
                  radius="lg"
                  size="lg"
                  type={isVisible ? "text" : "password"}
                  variant="bordered"
                />
              )}
              rules={{ required: t("auth.required") }}
            />

            <Btn
              fullWidth
              className="mt-2 h-12 text-[15px]"
              endContent={
                !isPending && (
                  <AccentIcon>
                    <ArrowRight size={16} />
                  </AccentIcon>
                )
              }
              isLoading={isPending}
              size="lg"
              tone="dark"
              type="submit"
            >
              {t("auth.login")}
            </Btn>
          </form>
        </div>
      </main>
    </div>
  );
};

export default AuthForm;
