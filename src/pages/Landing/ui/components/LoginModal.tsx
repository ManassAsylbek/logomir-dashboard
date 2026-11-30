import React, { useId, useState } from "react";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

import {
  FIELD_LABEL,
  INPUT,
  LandingModal,
  ModalHeader,
  btn,
} from "./landingUi";

import { useAuth } from "@/shared/services/auth/useAuth";
import { getRouteMain, getRouteLessons } from "@/shared/const/router";

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function LoginModal({ isOpen, onClose }: LoginModalProps) {
  const { t } = useTranslation();
  const uid = useId();
  const [form, setForm] = useState({ username: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const { mutate: login, isPending } = useAuth({ noRedirect: true });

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

  return (
    <LandingModal
      isOpen={isOpen}
      labelledBy={`${uid}-title`}
      size="sm"
      onClose={onClose}
    >
      <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#CFF2E8] ring-1 ring-black/5">
        <img alt="" aria-hidden="true" className="h-12 w-12" src="/logo.png" />
      </div>
      <ModalHeader
        id={`${uid}-title`}
        subtitle="Введите ваши данные для входа"
        title="Войдите в Logomir"
      />
      <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        <div>
          <label className={FIELD_LABEL} htmlFor={`${uid}-username`}>
            Логин
          </label>
          <input
            required
            autoCapitalize="none"
            autoComplete="username"
            className={INPUT}
            id={`${uid}-username`}
            placeholder="Введите логин"
            spellCheck={false}
            type="text"
            value={form.username}
            onChange={(e) => setForm({ ...form, username: e.target.value })}
          />
        </div>
        <div>
          <label className={FIELD_LABEL} htmlFor={`${uid}-password`}>
            Пароль
          </label>
          <div className="relative">
            <input
              required
              autoComplete="current-password"
              className={`${INPUT} pr-12`}
              id={`${uid}-password`}
              placeholder="Введите пароль"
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
              className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-xl text-gray-400 transition-colors outline-none hover:bg-gray-100 hover:text-gray-600 focus-visible:ring-2 focus-visible:ring-[#15803d]"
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
          disabled={isPending}
          type="submit"
        >
          {isPending ? (
            "Входим..."
          ) : (
            <>
              Войти
              <ArrowRight aria-hidden="true" size={18} />
            </>
          )}
        </button>
      </form>
    </LandingModal>
  );
}
