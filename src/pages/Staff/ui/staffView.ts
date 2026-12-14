import type { StaffDbRole, StaffMember } from "@/shared/api/staff";
import type { Tone } from "@/shared/ui/kit";
import type { TFunction } from "i18next";

import { formatDjangoError } from "@/shared/helpers/formatDjangoError";

export const STAFF_ROLES: StaffDbRole[] = ["employee", "manager", "admin"];

/** "Логопед" only when a specialist profile is bound; otherwise "Сотрудник". */
export const staffRoleLabel = (m: StaffMember, t: TFunction) => {
  if (m.roles === "admin") return t("staff.roles.admin");
  if (m.roles === "manager") return t("staff.roles.manager");
  if (m.role === "admin") return t("staff.roles.admin"); // superuser

  return m.specialist ? t("staff.roles.therapist") : t("staff.roles.employee");
};

export const STAFF_ROLE_TONE: Record<string, Tone> = {
  admin: "violet",
  manager: "sky",
  employee: "brand",
};

export const staffName = (m: StaffMember) => m.full_name?.trim() || m.username;

export type StaffField = "username" | "full_name" | "password" | "roles";

/**
 * Server error → one message, attached to a form field when possible.
 * 409 user_exists = login/phone taken; 403 = own role/blocking or a
 * superuser edited by a non-superuser; 400 = field validation.
 */
export const staffError = (
  error: unknown,
  t: TFunction,
): { field?: StaffField; message: string } => {
  const res = (error as { response?: { status?: number; data?: unknown } })
    ?.response;
  const data = res?.data as Record<string, unknown> | undefined;
  const first = (v: unknown) =>
    Array.isArray(v) ? String(v[0]) : typeof v === "string" ? v : "";

  if (res?.status === 409) {
    return { field: "username", message: t("staff.errors.userExists") };
  }
  if (res?.status === 403) {
    return { message: first(data?.detail) || t("staff.errors.forbidden") };
  }
  if (res?.status === 400 && data && typeof data === "object") {
    for (const field of [
      "username",
      "full_name",
      "password",
      "roles",
    ] as const) {
      if (data[field]) return { field, message: first(data[field]) };
    }

    return { message: first(data.detail) || formatDjangoError(data) };
  }

  return { message: t("staff.errors.generic") };
};
