import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { KEYS_NEWS } from "../keys";

import { getNews } from "@/shared/api/news/getNews";
import { normalizeNews } from "@/shared/api/news/types";

export const useNews = (
  page: number = 1,
  { isPublic = false }: { isPublic?: boolean } = {},
) => {
  return useQuery({
    queryKey: [KEYS_NEWS.news, page, isPublic ? "public" : "staff"],
    placeholderData: keepPreviousData,
    queryFn: async () => {
      const response = await getNews(page, { isPublic });

      return {
        ...response.data,
        results: (response.data.results ?? []).map(normalizeNews),
      };
    },
  });
};
