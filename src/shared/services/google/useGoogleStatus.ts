import { useQuery } from "@tanstack/react-query";

import { getGoogleStatus } from "@/shared/api/google/startOauth";

export const GOOGLE_STATUS_KEY = ["GOOGLE_STATUS"] as const;

export const useGoogleStatus = () =>
  useQuery({
    queryKey: GOOGLE_STATUS_KEY,
    retry: false,
    staleTime: 5 * 60_000,
    queryFn: async () => {
      try {
        return (await getGoogleStatus()).data;
      } catch (error: any) {
        // Old backend: no status endpoint → unknown, show the connect button.
        if (error?.response?.status === 404) return null;
        throw error;
      }
    },
  });
