import type { QueryClient } from "@tanstack/react-query";

import { publicRequester } from "@/shared/api/axios";
import type { UserProfile } from "@/shared/api/auth/me";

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
  user: (Pick<UserProfile, "is_child"> & { roles?: string | null; role?: string | null }) | null | undefined,
): UserRole | null => {
  if (!user) return null;
  // Backend enum (/api/schema/ RolesEnum): admin | manager | employee | child.
  const role = user.role ?? user.roles;

  if (role === "child" || role === "student") return "student";
  if (role && ["admin", "manager", "employee", "therapist"].includes(role)) return "therapist";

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

/** "Администратор" / "Логопед" label key for the staff role, if known. */
export const getStaffRoleLabelKey = (
  user: { role?: string | null; roles?: string | null } | null | undefined,
) => {
  const role = user?.role ?? user?.roles;

  if (role === "admin" || role === "manager") return "nav.roleAdmin";
  if (role === "therapist" || role === "employee") return "nav.roleSpecialist";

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
