import { useQuery } from "@tanstack/react-query";

import { KEYS_BRANCHES } from "../keys";

import { getBranches } from "@/shared/api/branches/getBranches";

export const useBranches = (
  page?: number,
  {
    isPublic = false,
    enabled = true,
  }: { isPublic?: boolean; enabled?: boolean } = {},
) => {
  return useQuery({
    queryKey: [KEYS_BRANCHES.branches, page, isPublic ? "public" : "staff"],
    enabled,
    staleTime: 1000 * 60 * 10,
    queryFn: async () => {
      const response = await getBranches(page, { isPublic });

      return response.data;
    },
  });
};
