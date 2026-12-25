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
import { SeaScene } from "@/shared/ui/brand";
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
  <img
    alt="Логомир"
    className={`h-16 w-16 shrink-0 object-contain ${className}`}
    height={64}
    src="/logo-dolphin.png"
    width={64}
  />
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
      <aside className="relative hidden w-[46%] max-w-[680px] flex-col overflow-hidden p-10 lg:flex xl:p-14">
        <SeaScene
          cloudClassName="right-[5%] top-[5%]"
          dolphinClassName="bottom-[9%] left-[24%] w-[min(46%,20rem)]"
          smallCloudClassName="left-[-3%] top-[62%]"
          sunClassName="right-[34%] top-[4%]"
        />

        <div className="relative flex w-fit items-center gap-3 rounded-[28px] bg-white py-2 pl-3 pr-6">
          <BrandLogo />
          <div>
            <div className="text-lg font-extrabold leading-tight text-ink">
              Логомир
            </div>
            <div className="text-sm text-gray-500">{t("nav.adminPanel")}</div>
          </div>
        </div>

        <div className="relative mt-10 flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <h2 className="max-w-md text-[36px] font-extrabold leading-tight tracking-tight text-ink">
              {t("auth.brandTitle")}
            </h2>
            <p className="max-w-sm text-[15px] font-medium text-deep-sky">
              {t("auth.brandText")}
            </p>
          </div>
          <ul className="flex flex-wrap gap-2">
            {features.map((f) => (
              <li
                key={f.text}
                className="flex items-center gap-2 rounded-full bg-white/80 py-1.5 pl-2 pr-4 text-sm font-semibold text-deep-sky"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-pastel-sky">
                  {f.icon}
                </span>
                {f.text}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mt-auto text-xs font-medium text-white">
          © {new Date().getFullYear()} Логомир
        </div>
      </aside>

      {/* Form side */}
      <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-8">
        <div
          className={`${SURFACE} w-full max-w-[420px] animate-fade-up p-6 sm:p-9`}
        >
          <div className="mb-8 flex flex-col gap-4">
            <BrandLogo className="lg:hidden" />
            <div>
              <h1 className="text-[28px] font-extrabold leading-tight tracking-tight text-ink sm:text-[34px]">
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
              className="mt-2 h-[52px] text-base font-bold"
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
