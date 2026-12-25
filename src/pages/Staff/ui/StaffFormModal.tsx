import type { StaffDbRole, StaffMember } from "@/shared/api/staff";

import { Checkbox } from "@heroui/checkbox";
import { Input } from "@heroui/input";
import { Switch } from "@heroui/switch";
import { cn } from "@heroui/theme";
import { Check, Eye, EyeOff, UserCog, UserPlus } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { useTranslation } from "react-i18next";

import { STAFF_ROLES, StaffField, staffError, staffName } from "./staffView";

import {
  useCreateStaff,
  useUpdateStaff,
} from "@/shared/services/staff/useStaff";
import { AppModal, Btn } from "@/shared/ui/kit";

interface StaffFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Edit this account; omit to create a new one. */
  member?: StaffMember | null;
  /** Current user's id: own role and access can't be changed (server 403). */
  meId?: number;
  /** The backend knows `support_agent`; on an old one it would be ignored. */
  hasSupport?: boolean;
}

const EMPTY = {
  full_name: "",
  username: "",
  password: "",
  roles: "employee" as StaffDbRole,
  is_active: true,
  support_agent: false,
};

export default function StaffFormModal({
  isOpen,
  onClose,
  member,
  meId,
  hasSupport = false,
}: StaffFormModalProps) {
  const { t } = useTranslation();
  const isEdit = Boolean(member);
  const isSelf = Boolean(member && member.id === meId);
  const showSupport = hasSupport || member?.support_agent !== undefined;
  const [form, setForm] = useState(EMPTY);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<StaffField, string>>>({});

  const create = useCreateStaff();
  const update = useUpdateStaff();
  const isPending = create.isPending || update.isPending;

  useEffect(() => {
    if (!isOpen) return;
    setErrors({});
    setShowPassword(false);
    setForm(
      member
        ? {
            full_name: member.full_name ?? "",
            username: member.username,
            password: "",
            roles: (STAFF_ROLES as string[]).includes(member.roles ?? "")
              ? (member.roles as StaffDbRole)
              : "employee",
            is_active: member.is_active,
            support_agent: Boolean(member.support_agent),
          }
        : EMPTY,
    );
  }, [isOpen, member]);

  const set = <K extends keyof typeof EMPTY>(
    key: K,
    value: (typeof EMPTY)[K],
  ) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key as StaffField])
      setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const onError = (error: unknown) => {
    const { field, message } = staffError(error, t);

    if (field) setErrors({ [field]: message });
    else toast.error(message);
  };

  const handleSubmit = () => {
    const next: typeof errors = {};

    if (form.full_name.trim().length < 2)
      next.full_name = t("staff.form.nameRequired");
    if (!form.username.trim()) next.username = t("staff.form.loginRequired");
    if (!isEdit && form.password.length < 6)
      next.password = t("staff.form.passwordShort");
    if (Object.keys(next).length) {
      setErrors(next);

      return;
    }

    if (!member) {
      create.mutate(
        {
          full_name: form.full_name.trim(),
          username: form.username.trim(),
          password: form.password,
          roles: form.roles,
          ...(showSupport ? { support_agent: form.support_agent } : {}),
        },
        {
          onSuccess: () => {
            toast.success(t("staff.toast.created"));
            onClose();
          },
          onError,
        },
      );

      return;
    }

    // Only what changed: the server refuses own role/access changes even
    // when the value is the same.
    const data: Record<string, unknown> = {};

    if (form.full_name.trim() !== (member.full_name ?? ""))
      data.full_name = form.full_name.trim();
    if (form.username.trim() !== member.username)
      data.username = form.username.trim();
    if (!isSelf && form.roles !== member.roles) data.roles = form.roles;
    if (!isSelf && form.is_active !== member.is_active)
      data.is_active = form.is_active;
    if (showSupport && form.support_agent !== Boolean(member.support_agent))
      data.support_agent = form.support_agent;

    if (!Object.keys(data).length) {
      onClose();

      return;
    }
    update.mutate(
      { id: member.id, data },
      {
        onSuccess: () => {
          toast.success(t("staff.toast.saved"));
          onClose();
        },
        onError,
      },
    );
  };

  const field = { labelPlacement: "outside", variant: "bordered" } as const;
  const blocking = Boolean(member?.is_active && !form.is_active);

  return (
    <AppModal
      footer={
        <>
          <Btn tone="ghost" onPress={onClose}>
            {t("common.cancel")}
          </Btn>
          <Btn isLoading={isPending} tone="dark" onPress={handleSubmit}>
            {isEdit ? t("common.save") : t("staff.form.create")}
          </Btn>
        </>
      }
      icon={isEdit ? <UserCog size={20} /> : <UserPlus size={20} />}
      isOpen={isOpen}
      size="2xl"
      subtitle={isEdit ? staffName(member!) : t("staff.form.subtitle")}
      title={isEdit ? t("staff.form.editTitle") : t("staff.form.title")}
      onClose={onClose}
    >
      <div className="flex flex-col gap-5">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <Input
            {...field}
            autoComplete="off"
            errorMessage={errors.full_name}
            isInvalid={Boolean(errors.full_name)}
            label={t("staff.form.fullName")}
            placeholder={t("staff.form.fullNamePlaceholder")}
            value={form.full_name}
            onValueChange={(v) => set("full_name", v)}
          />
          <Input
            {...field}
            autoComplete="off"
            description={t("staff.form.loginHint")}
            errorMessage={errors.username}
            isInvalid={Boolean(errors.username)}
            label={t("staff.form.login")}
            placeholder="0555 123 456"
            value={form.username}
            onValueChange={(v) => set("username", v)}
          />
          {!isEdit && (
            <Input
              {...field}
              autoComplete="new-password"
              className="md:col-span-2"
              description={t("staff.form.passwordHint")}
              endContent={
                <button
                  aria-label={
                    showPassword
                      ? t("staff.form.hidePassword")
                      : t("staff.form.showPassword")
                  }
                  className="text-gray-400 transition-colors hover:text-ink"
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              }
              errorMessage={errors.password}
              isInvalid={Boolean(errors.password)}
              label={t("staff.form.password")}
              placeholder={t("staff.form.passwordPlaceholder")}
              type={showPassword ? "text" : "password"}
              value={form.password}
              onValueChange={(v) => set("password", v)}
            />
          )}
        </div>

        <fieldset disabled={isSelf}>
          <legend className="mb-2 text-sm font-medium text-ink">
            {t("staff.form.role")}
          </legend>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {STAFF_ROLES.map((r) => {
              const selected = form.roles === r;

              return (
                <button
                  key={r}
                  aria-pressed={selected}
                  className={cn(
                    "relative flex flex-col gap-1 rounded-2xl border-2 p-3 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-60",
                    selected
                      ? "border-brand bg-brand-50/60"
                      : "border-gray-200 hover:border-gray-300",
                  )}
                  type="button"
                  onClick={() => set("roles", r)}
                >
                  <span className="text-sm font-semibold text-ink">
                    {t(`staff.roles.${r}`)}
                  </span>
                  <span className="text-xs leading-snug text-gray-500">
                    {t(`staff.roleHints.${r}`)}
                  </span>
                  {selected && (
                    <Check
                      aria-hidden="true"
                      className="absolute right-3 top-3 text-brand-700"
                      size={16}
                      strokeWidth={2.5}
                    />
                  )}
                </button>
              );
            })}
          </div>
          {errors.roles && (
            <p className="mt-1.5 text-xs text-danger">{errors.roles}</p>
          )}
        </fieldset>

        {showSupport && (
          <div className="rounded-2xl bg-gray-50 p-4">
            <Checkbox
              color="primary"
              isSelected={form.support_agent}
              size="sm"
              onValueChange={(v) => set("support_agent", v)}
            >
              <span className="text-sm font-medium text-ink">
                {t("staff.form.support")}
              </span>
            </Checkbox>
            <p className="mt-1.5 text-xs leading-relaxed text-gray-500">
              {form.roles === "employee"
                ? t("staff.form.supportHint")
                : t("staff.form.supportHintAdmin")}
            </p>
          </div>
        )}

        {isEdit && (
          <div className="rounded-2xl bg-gray-50 p-4">
            <Switch
              color="primary"
              isDisabled={isSelf}
              isSelected={form.is_active}
              size="sm"
              onValueChange={(v) => set("is_active", v)}
            >
              <span className="text-sm font-medium text-ink">
                {t("staff.form.access")}
              </span>
            </Switch>
            <p className="mt-1.5 text-xs leading-relaxed text-gray-500">
              {isSelf
                ? t("staff.form.selfLocked")
                : form.is_active
                  ? t("staff.form.accessOn")
                  : t("staff.form.accessOff")}
            </p>
            {blocking && member?.specialist && (
              <p className="mt-2 rounded-xl bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-800">
                {t("staff.form.specialistStaysVisible", {
                  name: member.specialist.full_name ?? "",
                })}
              </p>
            )}
          </div>
        )}
      </div>
    </AppModal>
  );
}
