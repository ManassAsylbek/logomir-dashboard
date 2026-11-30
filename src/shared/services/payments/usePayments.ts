import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { KEYS_PAYMENTS } from "../keys";

import {
  getPayments,
  PaymentsListParams,
} from "@/shared/api/payments/getPayments";

export const usePayments = (params: PaymentsListParams = {}) => {
  return useQuery({
    queryKey: [KEYS_PAYMENTS.payments, params],
    placeholderData: keepPreviousData,
    queryFn: () => getPayments(params).then((res) => res.data),
  });
};
