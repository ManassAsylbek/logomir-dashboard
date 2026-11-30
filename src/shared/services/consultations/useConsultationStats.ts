import { useQuery } from "@tanstack/react-query";

import { getConsultationStats } from "@/shared/api/consultations/getConsultationStats";

import { KEYS_CONSULTATIONS } from "../keys";

export const useConsultationStats = () =>
  useQuery({
    // Lives under the list key, so every list invalidation refreshes it too.
    queryKey: [KEYS_CONSULTATIONS.list, "stats"],
    queryFn: getConsultationStats,
    staleTime: 60_000,
    refetchInterval: 120_000,
  });
