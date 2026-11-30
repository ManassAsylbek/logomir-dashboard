import { AxiosResponse } from "axios";

import { requester } from "../axios";

import { PaymentListResponse, PaymentStatus } from "./types";

export interface PaymentsListParams {
  page?: number;
  /** Requires a `status` filter on the backend; harmless if it's ignored. */
  status?: PaymentStatus;
  /** Comma-separated, e.g. "pending,pay_pending" (updated backend). */
  status__in?: string;
  search?: string;
  ordering?: string;
}

export const getPayments = (
  params: PaymentsListParams = {},
): Promise<AxiosResponse<PaymentListResponse>> => {
  const { page = 1, ...rest } = params;

  return requester.get<PaymentListResponse>(`/mobile/payments/`, {
    params: { page, ...rest },
  });
};
