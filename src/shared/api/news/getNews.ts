import { AxiosResponse } from "axios";

import { publicRequester, requester } from "../axios";

import { NewsListResponse } from "./types";

/** `isPublic` — landing page call, sent without the Bearer token. */
export const getNews = (
  page: number = 1,
  { isPublic = false }: { isPublic?: boolean } = {},
): Promise<AxiosResponse<NewsListResponse>> => {
  const client = isPublic ? publicRequester : requester;

  return client.get<NewsListResponse>(`/mobile/news/`, {
    params: { page },
  });
};
