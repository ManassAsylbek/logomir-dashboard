import { useQuery } from "@tanstack/react-query";

import { KEYS_SPECIALISTS } from "../keys";

import useUser from "./useUser";

import { getSpecialists } from "@/shared/api/specialists/getSpecialists";
import { getSeesAll } from "@/shared/lib/session";

export interface Access {
  /** Admin / manager: the whole centre and money. */
  seesAll: boolean;
  /** Speech therapist profile of the current user; null — none. */
  specialistId: number | null;
  /** The profile id is still being looked up (old backend only). */
  specialistLoading: boolean;
  meId: number | null;
  /** May open "Поддержка"; the old backend sends nothing = no section. */
  canAnswerSupport: boolean;
}

/**
 * What the current staff member may see and change. A speech therapist
 * (scope "own") sees only their lessons and students and no money; the
 * server enforces it, the UI just doesn't offer what would answer 403.
 */
export const useAccess = (): Access => {
  const { data: me } = useUser();
  const seesAll = getSeesAll(me);
  // The new backend sends specialist_id in /me; the old one doesn't.
  const hasField = Boolean(me && "specialist_id" in me);

  const fallback = useQuery({
    queryKey: [KEYS_SPECIALISTS.specialists, { user: me?.id }],
    queryFn: async () =>
      (await getSpecialists({ user: me!.id, page_size: 1 })).data,
    enabled: Boolean(me?.id) && !hasField && !seesAll,
    staleTime: 1000 * 60 * 10,
  });

  return {
    seesAll,
    specialistId: hasField
      ? (me?.specialist_id ?? null)
      : (fallback.data?.results?.[0]?.id ?? null),
    specialistLoading: !hasField && !seesAll && fallback.isLoading,
    meId: me?.id ?? null,
    canAnswerSupport: me?.can_answer_support === true,
  };
};
