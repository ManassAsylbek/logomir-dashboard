import type { QueryClient } from "@tanstack/react-query";

import { KEYS_USER } from "../keys";

import { getMe } from "@/shared/api/auth/me";
import { setAccessToken, setRefreshToken } from "@/shared/api/axios";
import { getRouteLessons, getRouteMain } from "@/shared/const/router";
import { getUserRole, rememberRole, UserRole } from "@/shared/lib/session";

/**
 * Stores the tokens, loads /me into the user cache (so RequireAuth doesn't
 * fetch it again) and remembers the role. Shared by the password login and
 * Google sign-in. Returns the page to open next.
 */
export const completeLogin = async (
  queryClient: QueryClient,
  access: string,
  refresh: string,
): Promise<{ role: UserRole | null; home: string }> => {
  setAccessToken(access);
  setRefreshToken(refresh);

  try {
    const me = await getMe();
    const role = getUserRole(me.data);

    queryClient.setQueryData([KEYS_USER.user], me.data);
    rememberRole(role);

    return {
      role,
      home: role === "student" ? getRouteLessons() : getRouteMain(),
    };
  } catch {
    return { role: null, home: getRouteMain() };
  }
};
