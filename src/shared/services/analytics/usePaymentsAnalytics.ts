import { useQuery } from "@tanstack/react-query";

import { KEYS_ANALYTICS } from "../keys";

import { getPaymentsAnalytics } from "@/shared/api/analytics/getPaymentsAnalytics";
import { AnalyticsParams } from "@/shared/api/analytics/types";

export const usePaymentsAnalytics = (
  params: AnalyticsParams = {},
  options: { enabled?: boolean } = {},
) => {
  return useQuery({
    // A speech therapist gets 403 here: don't even ask.
    enabled: options.enabled ?? true,
    queryKey: [KEYS_ANALYTICS.payments, params],
    queryFn: async () => {
      const response = await getPaymentsAnalytics(params);

      return response.data;
    },
  });
};
