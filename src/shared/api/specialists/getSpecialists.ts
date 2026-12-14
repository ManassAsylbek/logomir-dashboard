import { AxiosResponse } from "axios";

import { requester } from "../axios";

import { SpecialistsListResponse } from "./types";

export interface SpecialistsListParams {
  page?: number;
  page_size?: number;
  branch?: number;
  /** The profile bound to this staff account. */
  user?: number;
}

export const getSpecialists = (
  params: SpecialistsListParams | number = {},
): Promise<AxiosResponse<SpecialistsListResponse>> => {
  const normalized: SpecialistsListParams =
    typeof params === "number" ? { page: params } : params;

  return requester.get<SpecialistsListResponse>(`/accounts/logoped/`, {
    params: normalized,
  });
};
