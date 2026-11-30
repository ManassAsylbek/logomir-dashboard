import { useQuery } from "@tanstack/react-query";

import { getUserTariffs } from "@/shared/api/userTariffs/getUserTariffs";
import type { UserTariff } from "@/shared/api/userTariffs/types";
import { unwrapList } from "@/shared/helpers/unwrapList";

import { KEYS_USER_TARIFFS } from "../keys";

const NUMERIC_FIELDS = ["lessons_total", "lessons_used", "lessons_left"] as const;

/**
 * The API returns `lessons_left` as a string (see /api/schema/), so sums like
 * `a + b.lessons_left` silently concatenated ("0" + "5" = "05"). Coerce once
 * here so every consumer gets real numbers.
 */
export const normalizeUserTariff = (ut: UserTariff): UserTariff => {
  const out = { ...ut } as Record<string, unknown>;

  for (const key of NUMERIC_FIELDS) {
    if (key in ut && ut[key] != null) out[key] = Number(ut[key]) || 0;
  }

  return out as unknown as UserTariff;
};

export const useUserTariffs = (userId?: number) => {
  return useQuery({
    queryKey: [KEYS_USER_TARIFFS.list, userId],
    enabled: Boolean(userId),
    queryFn: async () => {
      const response = await getUserTariffs(userId as number);

      return (
        unwrapList(response.data)
          // `?user=` isn't a documented filter on /mobile/user-tariffs/ —
          // never show another client's tariffs if the backend ignores it.
          .filter((ut) => ut.user == null || ut.user === userId)
          .map(normalizeUserTariff)
      );
    },
  });
};
