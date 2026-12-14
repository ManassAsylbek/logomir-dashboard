import type { QueryClient } from "@tanstack/react-query";
import type { UserProfile } from "@/shared/api/auth/me";

import { publicRequester } from "@/shared/api/axios";

export type UserRole = "student" | "therapist";

const ROLE_STORAGE_KEY = "user_role";

/**
 * Single source of truth for the user's role.
 *
 * The backend doesn't return an explicit role yet, so we derive it from
 * `is_child` (a child account = student, everyone else = staff). When the
 * backend starts sending `roles`, it takes priority.
 */
export const getUserRole = (
  user:
    | (Pick<UserProfile, "is_child"> & {
        roles?: string | null;
        role?: string | null;
      })
    | null
    | undefined,
): UserRole | null => {
  if (!user) return null;
  // Backend enum (/api/schema/ RolesEnum): admin | manager | employee | child.
  const role = user.role ?? user.roles;

  if (role === "child" || role === "student") return "student";
  if (role && ["admin", "manager", "employee", "therapist"].includes(role))
    return "therapist";

  return user.is_child ? "student" : "therapist";
};

/** Kept only for legacy readers (LoginModal); guards must use getUserRole(). */
export const rememberRole = (role: UserRole | null) => {
  if (role) localStorage.setItem(ROLE_STORAGE_KEY, role);
  else localStorage.removeItem(ROLE_STORAGE_KEY);
};

export const getRememberedRole = (): UserRole | null => {
  const value = localStorage.getItem(ROLE_STORAGE_KEY);

  return value === "student" || value === "therapist" ? value : null;
};

/** Drops tokens and the cached role. Does not touch the query cache. */
export const clearSession = () => {
  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
  localStorage.removeItem(ROLE_STORAGE_KEY);
};

/**
 * Full logout: tokens, role and every cached query (so the next user on the
 * same browser never sees the previous user's data for a split second).
 */
export const logout = (queryClient: QueryClient) => {
  const refresh = localStorage.getItem("refresh_token");

  // Revoke the refresh token on the server (POST /accounts/logout/ → 205).
  // Fire-and-forget: an older backend without this endpoint answers 404,
  // and the local logout must never wait for or depend on the network.
  if (refresh) {
    publicRequester.post("/accounts/logout/", { refresh }).catch(() => {});
  }
  clearSession();
  queryClient.clear();
};

type RoleFields =
  | { role?: string | null; roles?: string | null }
  | null
  | undefined;

/**
 * Admin or manager (server role "admin"): may manage staff accounts and bind
 * a speech therapist profile to an account. The server treats both the same.
 */
export const isAdminUser = (user: RoleFields) => {
  if (!user) return false;
  // DB role first: a manager who also has a specialist profile gets
  // role "therapist" from the server but keeps admin rights.
  if (user.roles === "admin" || user.roles === "manager") return true;

  // Superusers: role "admin" whatever `roles` says.
  return user.role === "admin";
};

/**
 * Whole centre and money (admin, manager, superuser) or only one's own data
 * (speech therapist). The server's `scope` wins; the old backend has none, so
 * the role decides.
 */
export const getSeesAll = (
  user: (RoleFields & { scope?: string | null }) | null | undefined,
) => (user?.scope ? user.scope === "all" : isAdminUser(user));

/**
 * i18n key of the staff role label. The exact DB role (`roles`) wins, so a
 * manager is "Управляющий", not "Администратор".
 */
export const getStaffRoleLabelKey = (user: RoleFields) => {
  switch (user?.roles) {
    case "admin":
      return "nav.roleAdmin";
    case "manager":
      return "nav.roleManager";
    case "employee":
      return "nav.roleSpecialist";
  }
  if (user?.role === "admin") return "nav.roleAdmin";
  if (user?.role === "therapist") return "nav.roleSpecialist";

  return "nav.roleTherapist";
};

export const getInitials = (name?: string | null) => {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);

  if (!parts.length) return "?";

  return parts
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
};
