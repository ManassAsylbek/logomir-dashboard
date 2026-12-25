import { AxiosResponse } from "axios";

import { requester } from "../axios";

import { UpdateUserTariffRequest, UserTariff } from "./types";

/** `id` is the student's tariff (UserTariff.id), not the tariff itself. */
export const updateUserTariff = (
  id: number,
  data: UpdateUserTariffRequest,
): Promise<AxiosResponse<UserTariff>> => {
  return requester.patch<UserTariff>(`/mobile/user-tariffs/${id}/`, data);
};
