import type {
  UpdateUserTariffRequest,
  UserTariff,
} from "@/shared/api/userTariffs/types";
import type { Tariff } from "@/shared/api/tariffs/types";

/**
 * PATCH body: only what really changes. The server takes the number of lessons
 * from the new tariff itself, so it is sent only when typed by hand. Null —
 * there is nothing to save.
 */
export const buildTariffChange = (
  current: Pick<UserTariff, "tariff" | "lessons_total">,
  next: Pick<Tariff, "id" | "lesson_count">,
  total: number,
): UpdateUserTariffRequest | null => {
  const isOther = next.id !== current.tariff;
  const expected = isOther ? next.lesson_count : current.lessons_total;
  const data: UpdateUserTariffRequest = {
    ...(isOther ? { tariff: next.id } : {}),
    ...(total !== expected ? { lessons_total: total } : {}),
  };

  return Object.keys(data).length ? data : null;
};
