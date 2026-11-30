import { AxiosResponse } from "axios";

import { requester } from "../axios";

import { getConsultations } from "./getConsultations";

export interface ConsultationStats {
  total?: number;
  new: number;
  contacted?: number;
  scheduled?: number;
  converted?: number;
  rejected?: number;
}

/**
 * Per-status counters (updated backend: GET /web-admin/consultation-requests/stats/).
 * An older backend answers 404 — then fall back to counting "new" requests
 * through the list endpoint, as before.
 */
export const getConsultationStats = async (): Promise<ConsultationStats> => {
  try {
    const res: AxiosResponse<ConsultationStats> = await requester.get(
      `/web-admin/consultation-requests/stats/`,
    );

    return res.data;
  } catch (error: any) {
    if (error?.response?.status !== 404) throw error;
    const list = await getConsultations({ status: "new", page: 1 });

    return { new: list.data.count ?? 0 };
  }
};
