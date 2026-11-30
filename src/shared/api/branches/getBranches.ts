import { AxiosResponse } from "axios";

import { publicRequester, requester } from "../axios";

import { BranchesListResponse } from "./types";

/**
 * `isPublic` — call without the Bearer token. Used on the landing page: a
 * visitor with an expired staff token in localStorage would otherwise get a
 * 401 on a public endpoint and an empty branch list.
 */
export const getBranches = (
  page?: number,
  { isPublic = false }: { isPublic?: boolean } = {},
): Promise<AxiosResponse<BranchesListResponse>> => {
  const client = isPublic ? publicRequester : requester;

  return client.get<BranchesListResponse>(`/activity/branches/`, {
    params: { page },
  });
};
