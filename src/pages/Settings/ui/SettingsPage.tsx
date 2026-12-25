import type { ReactNode } from "react";
import type { Tone } from "@/shared/ui/kit";

import { Input } from "@heroui/input";
import { Spinner } from "@heroui/spinner";
import { CalendarCheck, Check, Globe, UserRound } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "react-hot-toast";
import { useTranslation } from "react-i18next";

import { getStaffRoleLabelKey } from "@/shared/lib/session";
import { useUser } from "@/shared/services/user/useUser";
import { useUpdateProfile } from "@/shared/services/user/useUpdateProfile";
import { useStartGoogleOauth } from "@/shared/services/google/useStartGoogleOauth";
import { useGoogleStatus } from "@/shared/services/google/useGoogleStatus";
import { useGoogleLinkResult } from "@/shared/services/google/useGoogleLinkResult";
import {
  PHONE_COUNTRY_CODE,
  displayPhone,
  isValidPhone,
  normalizePhone,
} from "@/shared/lib/phone";
import { PageHeader } from "@/shared/ui/PageHeader";
import { UserAvatar } from "@/shared/ui/UserAvatar";
import {
  AccentIcon,
  Btn,
  IconTile,
  Segmented,
  SURFACE,
  StatusBadge,
} from "@/shared/ui/kit";

const LANGUAGES = [
  { key: "ru", label: "Русский" },
  { key: "kg", label: "Кыргызча" },
] as const;

type LangKey = (typeof LANGUAGES)[number]["key"];

const FIELD_CLASSES = {
  label: "text-sm font-medium text-gray-700",
  inputWrapper:
    "bg-white border-black/10 data-[hover=true]:border-black/20 group-data-[focus=true]:border-brand-500",
};

/**
 * Settings row: title + description on the left (wraps freely, unlike the
 * Panel header which truncates), controls on the right; stacks on phones.
 */
function Section({
  icon,
  tone = "gray",
  title,
  description,
  highlight = false,
  onHighlightEnd,
  children,
}: {
  icon: ReactNode;
  tone?: Tone;
  title: string;
  description?: string;
  /** Scroll here and glow for a moment (e.g. right after Google returns). */
  highlight?: boolean;
  onHighlightEnd?: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!highlight) return;
    ref.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    const timer = window.setTimeout(() => onHighlightEnd?.(), 2000);

    return () => window.clearTimeout(timer);
  }, [highlight, onHighlightEnd]);

  return (
    <section
      ref={ref}
      className={`${SURFACE} grid scroll-mt-6 gap-5 p-5 transition-shadow duration-700 md:grid-cols-[260px_1fr] md:gap-8 md:p-6 ${
        highlight ? "ring-2 ring-violet-300 ring-offset-2" : ""
      }`}
    >
      <div className="flex items-start gap-3">
        <IconTile size="sm" tone={tone}>
          {icon}
        </IconTile>
        <div className="min-w-0">
          <h2 className="text-[15px] font-semibold text-ink">{title}</h2>
          {description && (
            <p className="mt-1 text-[13px] leading-relaxed text-gray-500">
              {description}
            </p>
          )}
        </div>
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

const SettingsPage = () => {
  const { t, i18n } = useTranslation();
  const { data: user, isLoading } = useUser();
  const { mutate: updateProfile, isPending } = useUpdateProfile();
  const { mutate: startGoogle, isPending: isGooglePending } =
    useStartGoogleOauth();
  const { data: googleStatus } = useGoogleStatus();
  // Back from Google: toast the outcome, then scroll to and flash the block.
  const { highlight: googleHighlight, clearHighlight } = useGoogleLinkResult();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState(PHONE_COUNTRY_CODE);
  const [phoneError, setPhoneError] = useState<string | null>(null);

  // Keep the form in sync with the loaded profile (the old version captured
  // `user` once on first render and could save stale/empty values).
  useEffect(() => {
    if (!user) return;
    setFullName(user.full_name ?? "");
    setPhone(normalizePhone(user.phone_number ?? ""));
  }, [user]);

  const isDirty =
    !!user &&
    (fullName.trim() !== (user.full_name ?? "") ||
      phone !== normalizePhone(user.phone_number ?? ""));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      toast.error(t("settings.nameTooShort"));

      return;
    }
    if (!isValidPhone(phone)) {
      setPhoneError(t("settings.phoneInvalid"));

      return;
    }
    setPhoneError(null);
    updateProfile({ full_name: fullName.trim(), phone_number: phone });
  };

  if (isLoading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Spinner color="primary" size="lg" />
      </div>
    );
  }

  const displayName = user?.full_name || user?.username || "";

  return (
    <div className="flex max-w-4xl flex-col gap-6">
      <PageHeader
        subtitle={t("settings.subtitle")}
        title={t("settings.title")}
      />

      {/* Profile summary */}
      <section
        className={`${SURFACE} relative flex items-center gap-4 overflow-hidden p-5 md:p-6`}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-0 w-1/2 bg-gradient-to-l from-pastel-sky/40 to-transparent"
        />
        <UserAvatar
          className="relative ring-4 ring-brand-50"
          name={displayName}
          size="lg"
          src={user?.avatar}
        />
        <div className="relative min-w-0 flex-1">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
            {t("settings.profile")}
          </p>
          <div className="truncate text-lg font-semibold text-ink md:text-xl">
            {displayName}
          </div>
          <div className="truncate text-sm text-gray-500 tabular-nums">
            {displayPhone(user?.username)}
          </div>
        </div>
        <StatusBadge className="relative hidden sm:inline-flex" tone="brand">
          {t(getStaffRoleLabelKey(user))}
        </StatusBadge>
      </section>

      <Section
        description={t("settings.personalInfoHint")}
        icon={<UserRound size={16} />}
        title={t("settings.personalInfo")}
        tone="brand"
      >
        <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
          <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
            <Input
              isRequired
              classNames={FIELD_CLASSES}
              label={t("settings.fullName")}
              labelPlacement="outside"
              placeholder=" "
              value={fullName}
              variant="bordered"
              onValueChange={setFullName}
            />
            <Input
              classNames={FIELD_CLASSES}
              errorMessage={phoneError}
              inputMode="tel"
              isInvalid={!!phoneError}
              label={t("settings.phone")}
              labelPlacement="outside"
              placeholder="+996 700 000 000"
              type="tel"
              value={phone}
              variant="bordered"
              onValueChange={(v) => {
                setPhone(normalizePhone(v));
                setPhoneError(null);
              }}
            />
            <Input
              isReadOnly
              classNames={{
                ...FIELD_CLASSES,
                inputWrapper: "bg-canvas border-transparent",
                input: "text-gray-500",
              }}
              description={t("settings.loginHint")}
              label={t("settings.login")}
              labelPlacement="outside"
              value={user?.username ?? ""}
              variant="bordered"
            />
          </div>
          <div className="flex justify-end border-t border-black/[0.06] pt-4">
            <Btn
              className="w-full sm:w-auto"
              endContent={
                !isPending && (
                  <AccentIcon>
                    <Check size={14} />
                  </AccentIcon>
                )
              }
              isDisabled={!isDirty}
              isLoading={isPending}
              tone="dark"
              type="submit"
            >
              {t("settings.save")}
            </Btn>
          </div>
        </form>
      </Section>

      <Section
        description={t("settings.languageHint")}
        icon={<Globe size={16} />}
        title={t("settings.language")}
        tone="sky"
      >
        <Segmented<LangKey>
          options={LANGUAGES.map((l) => ({ key: l.key, label: l.label }))}
          value={i18n.language as LangKey}
          onChange={(key) => i18n.changeLanguage(key)}
        />
      </Section>

      <Section
        description={t("settings.googleDescription")}
        highlight={googleHighlight}
        icon={<CalendarCheck size={16} />}
        title={t("settings.googleTitle")}
        tone="violet"
        onHighlightEnd={clearHighlight}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          {googleStatus?.connected && (
            <StatusBadge tone="green">
              {googleStatus.email
                ? t("settings.googleConnectedAs", { email: googleStatus.email })
                : t("settings.googleConnected")}
            </StatusBadge>
          )}
          <Btn
            className="w-full sm:w-auto"
            isLoading={isGooglePending}
            startContent={!isGooglePending && <CalendarCheck size={16} />}
            tone={googleStatus?.connected ? "ghost" : "outline"}
            onPress={() => startGoogle()}
          >
            {googleStatus?.connected
              ? t("settings.googleReconnect")
              : t("settings.googleConnect")}
          </Btn>
        </div>
      </Section>
    </div>
  );
};

export default SettingsPage;
