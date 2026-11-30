import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";

import { KEYS_PAYMENTS } from "../keys";

import { updatePayment } from "@/shared/api/payments/updatePayment";
import { UpdatePaymentRequest } from "@/shared/api/payments/types";
import i18n from "@/shared/config/i18n";
import { getApiErrorMessage } from "@/shared/helpers/formatDjangoError";

export const useUpdatePayment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdatePaymentRequest }) => {
      return updatePayment(id, data).then((response) => {
        return response.data;
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [KEYS_PAYMENTS.payments] });
      toast.success(i18n.t("payments.updated"));
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, i18n.t("payments.updateError")));
    },
  });
};
